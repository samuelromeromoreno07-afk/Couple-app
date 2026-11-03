import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { CoupleEvent, StoredEvent } from '@/game/types';

import { TransportError, type Transport } from './transport';

type EventRow = {
  seq: number;
  id: string;
  couple_id: string;
  author: string | null;
  type: string;
  day: string;
  payload: Record<string, unknown>;
  created_at: string;
};

function rowToEvent(r: EventRow): StoredEvent {
  return {
    ...(r.payload as object),
    seq: r.seq,
    id: r.id,
    by: r.author ?? 'system',
    at: r.created_at,
    day: r.day,
    type: r.type,
  } as StoredEvent;
}

function mapError(e: { message?: string } | null): TransportError {
  const m = e?.message ?? '';
  if (m.includes('invalid_code')) return new TransportError('invalid_code');
  if (m.includes('already_in_couple')) return new TransportError('already_in_couple');
  if (m.toLowerCase().includes('fetch')) return new TransportError('network', m);
  return new TransportError('unknown', m);
}

export function createSupabaseTransport(url: string, anonKey: string): Transport {
  const sb: SupabaseClient = createClient(url, anonKey, {
    auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });

  return {
    mode: 'live',

    async ensureUser() {
      const { data } = await sb.auth.getSession();
      if (data.session) return data.session.user.id;
      // Primera versión: cuenta anónima ligada al móvil. Más adelante: Apple / Google / email.
      const { data: signed, error } = await sb.auth.signInAnonymously();
      if (error || !signed.user) throw mapError(error);
      return signed.user.id;
    },

    async createCouple() {
      const { data, error } = await sb.rpc('create_couple');
      if (error) throw mapError(error);
      return { coupleId: data.id, code: data.code };
    },

    async joinCouple(code) {
      const { data, error } = await sb.rpc('join_couple', { join_code: code });
      if (error) throw mapError(error);
      return { coupleId: data.id, code: data.code };
    },

    async fetchEvents(coupleId, afterSeq) {
      const out: StoredEvent[] = [];
      let cursor = afterSeq;
      // Paginamos de 1000 en 1000 para no chocar con el límite de PostgREST.
      for (;;) {
        const { data, error } = await sb
          .from('couple_events')
          .select('*')
          .eq('couple_id', coupleId)
          .gt('seq', cursor)
          .order('seq', { ascending: true })
          .limit(1000);
        if (error) throw mapError(error);
        const rows = (data ?? []) as EventRow[];
        out.push(...rows.map(rowToEvent));
        if (rows.length < 1000) break;
        cursor = rows[rows.length - 1].seq;
      }
      return out;
    },

    subscribe(coupleId, onEvents) {
      const channel = sb
        .channel(`couple:${coupleId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'couple_events', filter: `couple_id=eq.${coupleId}` },
          (payload) => onEvents([rowToEvent(payload.new as EventRow)]),
        )
        .subscribe();
      return () => {
        sb.removeChannel(channel);
      };
    },

    async publish(coupleId, event: CoupleEvent) {
      const { id, by, at: _at, day, type, ...payload } = event;
      const { error } = await sb
        .from('couple_events')
        .insert({ id, couple_id: coupleId, author: by, type, day, payload });
      // Si ya existe (reintento), no es un error.
      if (error && !error.message.includes('duplicate')) throw mapError(error);
    },

    async shareLocation(lat, lng) {
      const { error } = await sb.rpc('share_location', { lat, lng });
      if (error) throw mapError(error);
    },

    async isPremium(coupleId) {
      const { data } = await sb.from('couples').select('premium_until').eq('id', coupleId).maybeSingle();
      return !!data?.premium_until && new Date(data.premium_until) > new Date();
    },

    async currentCoupleId() {
      const { data, error } = await sb.rpc('my_couple_id');
      if (error) throw mapError(error);
      return (data as string | null) ?? null;
    },

    async unpair() {
      const { error } = await sb.rpc('unpair');
      if (error) throw mapError(error);
    },
  };
}
