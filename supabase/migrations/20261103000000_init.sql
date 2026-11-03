-- Nido · esquema inicial
--
-- Modelo: cada pareja tiene una lista ordenada de eventos (couple_events).
-- Los dos móviles se suscriben en tiempo real y reducen los mismos eventos con
-- la misma lógica (mobile/src/game/reducer.ts), así que no hay estado de juego
-- duplicado en el servidor. El servidor solo garantiza: quién puede leer y
-- escribir, el orden (seq) y los eventos que solo él puede crear (distancia).

create extension if not exists pgcrypto;

-- ───────────────────────── Parejas ─────────────────────────
create table public.couples (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_a uuid not null references auth.users (id) on delete cascade,
  user_b uuid references auth.users (id) on delete set null,
  premium_until timestamptz,
  created_at timestamptz not null default now(),
  constraint different_users check (user_a is distinct from user_b)
);

-- Una persona solo puede estar en una pareja a la vez.
create unique index couples_user_a_key on public.couples (user_a);
create unique index couples_user_b_key on public.couples (user_b) where user_b is not null;

create or replace function public.my_couple_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.couples where auth.uid() in (user_a, user_b) limit 1
$$;

create or replace function public.partner_of(c public.couples, me uuid) returns uuid
language sql immutable as $$ select case when c.user_a = me then c.user_b else c.user_a end $$;

-- ───────────────────────── Eventos ─────────────────────────
create table public.couple_events (
  seq bigserial primary key,
  id uuid not null unique,
  couple_id uuid not null references public.couples (id) on delete cascade,
  author uuid references auth.users (id) on delete set null, -- null = sistema
  type text not null,
  day date not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint payload_size check (octet_length(payload::text) < 8000)
);
create index couple_events_couple_seq on public.couple_events (couple_id, seq);

-- ───────────────────── Ubicación aproximada ─────────────────────
-- Esquema privado: ningún cliente puede leerlo. Se guarda solo la última posición
-- degradada (~1 km) de cada persona para poder calcular la distancia, y se borra
-- en cuanto alguien desactiva la función o se desempareja.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.coarse_locations (
  user_id uuid primary key references auth.users (id) on delete cascade,
  couple_id uuid not null references public.couples (id) on delete cascade,
  lat numeric(5, 2) not null,
  lng numeric(5, 2) not null,
  updated_at timestamptz not null default now()
);

-- ───────────────────────── RLS ─────────────────────────
alter table public.couples enable row level security;
alter table public.couple_events enable row level security;

create policy "ver mi pareja" on public.couples
  for select using (auth.uid() in (user_a, user_b));

create policy "leer eventos de mi pareja" on public.couple_events
  for select using (couple_id = public.my_couple_id());

-- Los clientes solo pueden escribir eventos propios de su pareja, y nunca
-- los tipos reservados al servidor.
create policy "escribir eventos propios" on public.couple_events
  for insert with check (
    couple_id = public.my_couple_id()
    and author = auth.uid()
    and type not in ('distance')
  );
-- Sin update ni delete: el historial es inmutable (se borra entero al desemparejar).

-- ───────────────────────── Funciones ─────────────────────────

-- Crea una pareja con un código de 6 caracteres sin letras confusas (0/O, 1/I).
create or replace function public.create_couple() returns public.couples
language plpgsql security definer set search_path = public as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  new_code text;
  result public.couples;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if public.my_couple_id() is not null then raise exception 'already_in_couple'; end if;
  loop
    new_code := '';
    for i in 1..6 loop
      new_code := new_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.couples where code = new_code);
  end loop;
  insert into public.couples (code, user_a) values (new_code, auth.uid()) returning * into result;
  return result;
end $$;

create or replace function public.join_couple(join_code text) returns public.couples
language plpgsql security definer set search_path = public as $$
declare
  result public.couples;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if public.my_couple_id() is not null then raise exception 'already_in_couple'; end if;
  update public.couples
     set user_b = auth.uid()
   where code = upper(trim(join_code)) and user_b is null and user_a <> auth.uid()
  returning * into result;
  if result.id is null then raise exception 'invalid_code'; end if;
  return result;
end $$;

-- Desemparejar: borra la pareja y todo su historial al instante para los dos.
-- La app ofrece descargar los recuerdos antes de llamar aquí.
create or replace function public.unpair() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.couples where id = public.my_couple_id();
end $$;

-- Recibe la posición ya degradada en el móvil, la vuelve a degradar por si acaso,
-- y si los dos tienen la distancia activada y sin pausa publica solo los km.
create or replace function public.share_location(lat double precision, lng double precision) returns void
language plpgsql security definer set search_path = public, private as $$
declare
  c public.couples;
  me uuid := auth.uid();
  partner uuid;
  other private.coarse_locations;
  km double precision;
  consents int;
  pauses int;
  my_lat numeric := round(lat::numeric, 2);
  my_lng numeric := round(lng::numeric, 2);
begin
  select * into c from public.couples where id = public.my_couple_id();
  if c.id is null or c.user_b is null then raise exception 'no_couple'; end if;
  partner := public.partner_of(c, me);

  -- Estado actual de consentimiento y pausa según el último evento de cada uno.
  select count(*) into consents from (
    select distinct on (author) author, (payload ->> 'enabled')::boolean as enabled
      from public.couple_events
     where couple_id = c.id and type = 'distance_consent'
     order by author, seq desc
  ) t where enabled;
  select count(*) into pauses from (
    select distinct on (author) author, (payload ->> 'paused')::boolean as paused
      from public.couple_events
     where couple_id = c.id and type = 'distance_pause'
     order by author, seq desc
  ) t where paused;

  if consents < 2 then
    delete from private.coarse_locations where couple_id = c.id;
    return;
  end if;

  insert into private.coarse_locations (user_id, couple_id, lat, lng, updated_at)
  values (me, c.id, my_lat, my_lng, now())
  on conflict (user_id) do update
    set lat = excluded.lat, lng = excluded.lng, couple_id = excluded.couple_id, updated_at = now();

  if pauses > 0 then return; end if;

  select * into other from private.coarse_locations
   where user_id = partner and couple_id = c.id and updated_at > now() - interval '3 days';
  if other.user_id is null then return; end if;

  km := 2 * 6371 * asin(sqrt(
          power(sin(radians((other.lat - my_lat)::double precision) / 2), 2) +
          cos(radians(my_lat::double precision)) * cos(radians(other.lat::double precision)) *
          power(sin(radians((other.lng - my_lng)::double precision) / 2), 2)));

  insert into public.couple_events (id, couple_id, author, type, day, payload)
  values (gen_random_uuid(), c.id, null, 'distance', current_date, jsonb_build_object('km', round(km::numeric, 1)));
end $$;

-- Al desactivar la distancia se borran las posiciones guardadas.
create or replace function public.on_distance_consent() returns trigger
language plpgsql security definer set search_path = public, private as $$
begin
  if new.type = 'distance_consent' and coalesce((new.payload ->> 'enabled')::boolean, false) = false then
    delete from private.coarse_locations where couple_id = new.couple_id;
  end if;
  return new;
end $$;

create trigger couple_events_distance_consent
  after insert on public.couple_events
  for each row when (new.type = 'distance_consent')
  execute function public.on_distance_consent();

-- Borrar mi cuenta y todos mis datos (RGPD).
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  perform public.unpair();
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.create_couple, public.join_couple, public.unpair,
  public.share_location, public.delete_my_account from public, anon;
grant execute on function public.create_couple, public.join_couple, public.unpair,
  public.share_location, public.delete_my_account to authenticated;

-- ───────────────────────── Tiempo real ─────────────────────────
alter publication supabase_realtime add table public.couple_events;
alter publication supabase_realtime add table public.couples;
