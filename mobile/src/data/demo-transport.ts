import { randomUUID } from 'expo-crypto';

import { toDayKey } from '@/game/dates';
import type { CoupleEvent, EventPayload, StoredEvent } from '@/game/types';

import type { Transport } from './transport';

/**
 * Modo demo: no hay servidor. Los eventos se guardan en el móvil (el store los
 * persiste) y una pareja simulada, "Alex", reacciona a lo que haces para poder
 * probar el flujo completo con un solo móvil.
 */
export const DEMO_PARTNER_ID = 'demo-partner';
const PARTNER_NAME = 'Alex';

const ANSWERS = [
  'Me encanta esta pregunta. Creo que lo hablamos esta noche 😊',
  '¡Uf! Te lo digo en persona, que por escrito me da vergüenza.',
  'Sin duda, contigo cualquier plan es mejor.',
  'Esa la tengo clarísima: tú.',
];
const NOTES = ['¡Y yo a ti! 💛', 'Me has alegrado el día', 'Qué ganas de verte', 'Jajaja te quiero, tonto/a'];
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];

let lastSeq = 0;
const nextSeq = () => (lastSeq = Math.max(lastSeq + 1, Date.now()));

type Listener = (events: StoredEvent[]) => void;

export function createDemoTransport(): Transport & { simulatePartnerJoin(coupleId: string): void } {
  const listeners = new Set<Listener>();
  // Si todavía no hay nadie suscrito (justo al crear o unirse), guardamos los
  // eventos y se entregan en cuanto alguien se suscribe.
  let buffer: StoredEvent[] = [];

  const emit = (event: CoupleEvent) => {
    const stored = { ...event, seq: nextSeq() } as StoredEvent;
    if (listeners.size === 0) buffer.push(stored);
    else listeners.forEach((l) => l([stored]));
  };

  const partner = (payload: EventPayload, delayMs = 0) => {
    setTimeout(() => {
      const now = new Date();
      emit({ id: randomUUID(), by: DEMO_PARTNER_ID, at: now.toISOString(), day: toDayKey(now), ...payload } as CoupleEvent);
    }, delayMs);
  };

  const system = (payload: EventPayload, delayMs = 0) => {
    setTimeout(() => {
      const now = new Date();
      emit({ id: randomUUID(), by: 'system', at: now.toISOString(), day: toDayKey(now), ...payload } as CoupleEvent);
    }, delayMs);
  };

  let giftedBack = false;
  const react = (event: CoupleEvent) => {
    switch (event.type) {
      case 'gift_send':
        partner({ type: 'gift_open', giftId: event.giftId }, 3000);
        partner({ type: 'note', text: '¡¿Me has hecho un regalo?! Me ha encantado 🥹' }, 4500);
        if (!giftedBack) {
          giftedBack = true;
          partner(
            {
              type: 'gift_send',
              giftId: randomUUID(),
              data: { template: 'vales', title: 'Vales de Alex', coupons: ['Un masaje de 20 minutos', 'Elijo yo la peli… o no: eliges tú', 'Desayuno en la cama', 'Un abrazo largo sin prisas'] },
            },
            7000,
          );
        }
        break;
      case 'photo':
        partner({ type: 'note', text: pick(['¡Qué foto tan bonita!', 'La pongo de fondo', 'Te echo de menos al verla']) }, 3500);
        break;
      case 'extra_answer':
        partner({ type: 'extra_answer', questionId: event.questionId, text: pick(ANSWERS) }, 3000);
        break;
      case 'answer':
        partner({ type: 'answer', questionId: event.questionId, text: pick(ANSWERS) }, 4000);
        partner({ type: 'answer_react', answerDay: event.day, emoji: pick(['😍', '😂', '🥹', '❤️']) }, 6000);
        break;
      case 'touch':
        if (Math.random() < 0.6) partner({ type: 'touch', kind: event.kind }, 3000);
        break;
      case 'doodle':
        partner({ type: 'note', text: pick(['¡Qué arte! 😂', 'Lo pongo de fondo de pantalla', 'Te quiero, Picasso']) }, 4000);
        break;
      case 'pet_care':
        if (Math.random() < 0.5) partner({ type: 'pet_care', action: event.action }, 3500);
        break;
      case 'game_answer': {
        // En "¿Quién es más probable?" se elige a una persona: a ti o a Alex.
        const choice =
          event.gameId === 'probable'
            ? pick([event.by, DEMO_PARTNER_ID])
            : event.gameId === 'nunca'
              ? pick(['si', 'no'])
              : Math.random() < 0.6
                ? event.choice
                : event.choice === 'a'
                  ? 'b'
                  : 'a';
        partner({ type: 'game_answer', gameId: event.gameId, roundId: event.roundId, choice }, 1500);
        break;
      }
      case 'note':
        partner({ type: 'note', text: pick(NOTES) }, 5000);
        break;
      case 'mood':
        partner({ type: 'mood', mood: pick(['feliz', 'enamorado', 'tranquilo', 'cansado'] as const) }, 2500);
        break;
      case 'distance_consent':
        if (event.enabled) {
          partner({ type: 'distance_consent', enabled: true }, 1500);
          system({ type: 'distance', km: 4.3 }, 2500);
        }
        break;
    }
  };

  return {
    mode: 'demo',
    async ensureUser() {
      return randomUUID();
    },
    async createCouple() {
      return { coupleId: randomUUID(), code: randomCode() };
    },
    async joinCouple(code) {
      // En demo, "Alex" es quien creó la pareja: generamos sus eventos iniciales.
      const now = new Date();
      const day = toDayKey(now);
      const started = new Date(now);
      started.setMonth(started.getMonth() - 8);
      emit({ id: randomUUID(), by: DEMO_PARTNER_ID, at: now.toISOString(), day, type: 'couple_created', startedOn: toDayKey(started), species: 'zorro' });
      emit({ id: randomUUID(), by: DEMO_PARTNER_ID, at: now.toISOString(), day, type: 'profile', name: PARTNER_NAME, birthday: '1998-03-21' });
      return { coupleId: randomUUID(), code: code.toUpperCase() };
    },
    async fetchEvents() {
      return []; // el store ya tiene todo guardado
    },
    subscribe(_coupleId, onEvents) {
      listeners.add(onEvents);
      if (buffer.length) {
        const queued = buffer;
        buffer = [];
        onEvents(queued);
      }
      return () => listeners.delete(onEvents);
    },
    async publish(_coupleId, event) {
      emit(event);
      if (event.by !== DEMO_PARTNER_ID) react(event);
    },
    async shareLocation() {
      system({ type: 'distance', km: 3 + Math.random() * 3 }, 500);
    },
    async isPremium() {
      return false;
    },
    async currentCoupleId() {
      return 'demo';
    },
    async unpair() {},
    simulatePartnerJoin() {
      partner({ type: 'joined' }, 300);
      partner({ type: 'profile', name: PARTNER_NAME, birthday: '1998-03-21' }, 400);
    },
  };
}

function randomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}
