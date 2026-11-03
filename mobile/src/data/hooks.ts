import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { toDayKey, type DayKey } from '@/game/dates';
import { decayPet, reduceAll, streakView } from '@/game/reducer';
import type { CoupleState } from '@/game/types';

import { transport, useApp } from './store';

/** Día local de hoy; se actualiza al volver a la app y cada minuto. */
export function useToday(): DayKey {
  const [today, setToday] = useState(() => toDayKey(new Date()));
  useEffect(() => {
    const tick = () => setToday(toDayKey(new Date()));
    const id = setInterval(tick, 60_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  return today;
}

export type CoupleView = {
  state: CoupleState;
  me: string;
  partner: string | null;
  myName: string;
  partnerName: string;
  today: DayKey;
  paired: boolean;
  streak: ReturnType<typeof streakView>;
};

/** Estado de la pareja = reducir todos los eventos (confirmados + pendientes). */
export function useCouple(): CoupleView {
  const events = useApp((s) => s.events);
  const pending = useApp((s) => s.pending);
  const premium = useApp((s) => s.premium);
  const me = useApp((s) => s.userId) ?? '';
  const today = useToday();

  return useMemo(() => {
    const ctx = { premium };
    const reduced = reduceAll([...events, ...pending], ctx);
    const state: CoupleState = reduced.pet ? { ...reduced, pet: decayPet(reduced.pet, today) } : reduced;
    const partner = state.members.find((m) => m !== me) ?? null;
    return {
      state,
      me,
      partner,
      myName: state.profiles[me]?.name ?? '',
      partnerName: (partner && state.profiles[partner]?.name) || '',
      today,
      paired: state.members.length === 2,
      streak: streakView(state.streak, today, ctx),
    };
  }, [events, pending, premium, me, today]);
}

/**
 * Mantiene la pareja sincronizada: descarga lo que falte, se suscribe a nuevos
 * eventos, reintenta los pendientes y detecta si el otro se ha desemparejado.
 */
export function useSync() {
  const coupleId = useApp((s) => s.coupleId);
  const hydrated = useApp((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated || !coupleId) return;
    let cancelled = false;

    const catchUp = async () => {
      try {
        if (transport.mode === 'live') {
          const current = await transport.currentCoupleId();
          if (!cancelled && current !== coupleId) {
            useApp.getState().resetLocal();
            return;
          }
        }
        const { events, pending } = useApp.getState();
        const lastSeq = events.length ? events[events.length - 1].seq : 0;
        const fresh = await transport.fetchEvents(coupleId, lastSeq);
        if (cancelled) return;
        useApp.getState().receive(fresh);
        // Reintentar lo que no llegó a enviarse
        const confirmed = new Set(useApp.getState().events.map((e) => e.id));
        for (const p of pending) if (!confirmed.has(p.id)) await transport.publish(coupleId, p).catch(() => {});
        useApp.getState().setPremium(await transport.isPremium(coupleId) || useApp.getState().premium);
      } catch (e) {
        console.warn('sync failed', e);
      }
    };

    const unsub = transport.subscribe(coupleId, (evs) => useApp.getState().receive(evs));
    catchUp();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && catchUp());
    return () => {
      cancelled = true;
      unsub();
      sub.remove();
    };
  }, [coupleId, hydrated]);
}
