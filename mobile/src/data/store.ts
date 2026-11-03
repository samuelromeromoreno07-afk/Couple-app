import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { toDayKey, type DayKey } from '@/game/dates';
import type { CoupleEvent, EventPayload, PetSpecies, StoredEvent } from '@/game/types';
import type { Locale } from '@/i18n';

import { createDemoTransport } from './demo-transport';
import { createSupabaseTransport } from './supabase-transport';
import type { Transport } from './transport';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const demo = createDemoTransport();
export const transport: Transport =
  SUPABASE_URL && SUPABASE_KEY ? createSupabaseTransport(SUPABASE_URL, SUPABASE_KEY) : demo;
export const simulatePartnerJoin = (coupleId: string) => demo.simulatePartnerJoin(coupleId);

export type Draft = {
  name: string;
  birthday: DayKey | null;
  startedOn: DayKey | null;
  species: PetSpecies;
};

type AppState = {
  hydrated: boolean;
  userId: string | null;
  coupleId: string | null;
  code: string | null;
  role: 'creator' | 'joiner' | null;
  /** Eventos confirmados por el servidor, en orden de `seq`. */
  events: StoredEvent[];
  /** Eventos enviados que todavía no han vuelto del servidor (envío optimista). */
  pending: CoupleEvent[];
  premium: boolean;
  locale: Locale | null;
  themePref: 'system' | 'light' | 'dark';
  draft: Draft;
  hatchSeen: boolean;
  remindersOn: boolean;
  /** Último seq que ya se ha mostrado como aviso dentro de la app. */
  seenSeq: number;

  setDraft(d: Partial<Draft>): void;
  setLocale(l: Locale | null): void;
  setTheme(t: AppState['themePref']): void;
  setPremium(p: boolean): void;
  markHatchSeen(): void;
  setReminders(on: boolean): void;
  markSeen(seq: number): void;
  createCouple(): Promise<void>;
  joinCouple(code: string): Promise<void>;
  publish(payload: EventPayload): Promise<void>;
  receive(events: StoredEvent[]): void;
  /** Borra todo lo local (al desemparejar o reiniciar la demo). */
  resetLocal(): void;
};

const emptyDraft: Draft = { name: '', birthday: null, startedOn: null, species: 'gato' };

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      const ensureUser = async () => {
        let id = get().userId;
        if (!id) {
          id = await transport.ensureUser();
          set({ userId: id });
        }
        return id;
      };

      const makeEvent = (by: string, payload: EventPayload): CoupleEvent => {
        const now = new Date();
        return { id: randomUUID(), by, at: now.toISOString(), day: toDayKey(now), ...payload } as CoupleEvent;
      };

      return {
        hydrated: false,
        userId: null,
        coupleId: null,
        code: null,
        role: null,
        events: [],
        pending: [],
        premium: false,
        locale: null,
        themePref: 'system',
        draft: emptyDraft,
        hatchSeen: false,
        remindersOn: false,
        seenSeq: 0,

        setDraft: (d) => set({ draft: { ...get().draft, ...d } }),
        setLocale: (locale) => set({ locale }),
        setTheme: (themePref) => set({ themePref }),
        setPremium: (premium) => set({ premium }),
        markHatchSeen: () => set({ hatchSeen: true }),
        setReminders: (remindersOn) => set({ remindersOn }),
        markSeen: (seq) => set({ seenSeq: Math.max(get().seenSeq, seq) }),

        async createCouple() {
          await ensureUser();
          const { coupleId, code } = await transport.createCouple();
          set({ coupleId, code, role: 'creator', events: [], pending: [] });
          const { draft } = get();
          await get().publish({ type: 'couple_created', startedOn: draft.startedOn!, species: draft.species });
          await get().publish({ type: 'profile', name: draft.name, birthday: draft.birthday! });
        },

        async joinCouple(code) {
          await ensureUser();
          const { coupleId, code: c } = await transport.joinCouple(code);
          set({ coupleId, code: c, role: 'joiner', events: [], pending: [] });
          const { draft } = get();
          await get().publish({ type: 'joined' });
          await get().publish({ type: 'profile', name: draft.name, birthday: draft.birthday! });
        },

        async publish(payload) {
          const { userId, coupleId } = get();
          if (!userId || !coupleId) return;
          const ev = makeEvent(userId, payload);
          set({ pending: [...get().pending, ev] });
          try {
            await transport.publish(coupleId, ev);
          } catch (e) {
            // Se queda en pendientes; SyncManager lo reintenta al recuperar conexión.
            console.warn('publish failed', e);
          }
        },

        receive(incoming) {
          if (!incoming.length) return;
          const { events, pending } = get();
          const known = new Set(events.map((e) => e.id));
          const fresh = incoming.filter((e) => !known.has(e.id));
          if (!fresh.length) return;
          const merged = [...events, ...fresh].sort((a, b) => a.seq - b.seq);
          const ids = new Set(fresh.map((e) => e.id));
          set({ events: merged, pending: pending.filter((p) => !ids.has(p.id)) });
        },

        resetLocal() {
          set({
            coupleId: null,
            code: null,
            role: null,
            events: [],
            pending: [],
            premium: false,
            draft: emptyDraft,
            hatchSeen: false,
            seenSeq: 0,
            userId: transport.mode === 'demo' ? null : get().userId,
          });
        },
      };
    },
    {
      name: 'nido-app',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...rest }) => rest,
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    },
  ),
);
