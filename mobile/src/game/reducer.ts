import { itemById, ZONES, type ZoneId } from './catalog';
import { addDays, daysBetween, monthKey, weekStart, type DayKey } from './dates';
import {
  BOTH_ANSWERED_BONUS,
  CARE_BARS,
  coupleLevel,
  DAILY_DECAY,
  dailyGiftAmount,
  REWARDS,
  STREAK_MILESTONES,
  type ActivityKind,
} from './rules';
import type { CoupleEvent, CoupleState, Pet, ReducerContext, Streak, UserId } from './types';

const MAX_NOTES = 300;
const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function initialState(): CoupleState {
  return {
    createdBy: null,
    members: [],
    profiles: {},
    startedOn: null,
    pet: null,
    chispas: 0,
    earned: 0,
    inventory: [],
    placed: {},
    streak: { current: 0, best: 0, lastCompleteDay: null, savedDays: [] },
    participation: {},
    answers: {},
    challenges: {},
    notes: [],
    moods: {},
    status: {},
    rewardCounts: {},
    dates: [],
    meetOn: null,
    distance: { consent: {}, paused: {}, km: null, at: null },
    care: {},
    dailyGifts: {},
    reactions: {},
    games: {},
    lists: [],
    lastEvent: null,
  };
}

const MAX_LIST_ITEMS = 200;
const MAX_DOODLE = 6000;

/** Aplica el desgaste diario de las barras hasta `toDay` (sin pasarse nunca de 0). */
export function decayPet(pet: Pet, toDay: DayKey): Pet {
  if (!pet.decayedTo) return { ...pet, decayedTo: toDay };
  const days = daysBetween(pet.decayedTo, toDay);
  if (days <= 0) return pet;
  const d = days * DAILY_DECAY;
  return {
    ...pet,
    carino: clamp(pet.carino - d),
    conversacion: clamp(pet.conversacion - d),
    diversion: clamp(pet.diversion - d),
    decayedTo: toDay,
  };
}

/** ¿Queda salvavidas para cubrir el día `missedDay`? Gratis: 1 al mes. Premium: 1 a la semana. */
export function lifesaverAvailable(streak: Streak, missedDay: DayKey, ctx: ReducerContext): boolean {
  if (ctx.premium) {
    const wk = weekStart(missedDay);
    return !streak.savedDays.some((d) => weekStart(d) === wk);
  }
  const m = monthKey(missedDay);
  return !streak.savedDays.some((d) => monthKey(d) === m);
}

/**
 * Racha visible hoy. La racha sigue viva si el último día completo fue hoy o ayer;
 * si fue anteayer y queda salvavidas, también (en riesgo: hoy tenéis que cumplir).
 */
export function streakView(
  streak: Streak,
  today: DayKey,
  ctx: ReducerContext,
): { days: number; doneToday: boolean; atRisk: boolean; usingLifesaver: boolean } {
  const last = streak.lastCompleteDay;
  if (!last) return { days: 0, doneToday: false, atRisk: false, usingLifesaver: false };
  const gap = daysBetween(last, today);
  if (gap === 0) return { days: streak.current, doneToday: true, atRisk: false, usingLifesaver: false };
  if (gap === 1) return { days: streak.current, doneToday: false, atRisk: true, usingLifesaver: false };
  if (gap === 2 && lifesaverAvailable(streak, addDays(last, 1), ctx))
    return { days: streak.current, doneToday: false, atRisk: true, usingLifesaver: true };
  return { days: 0, doneToday: false, atRisk: false, usingLifesaver: false };
}

function completeDay(state: CoupleState, day: DayKey, ctx: ReducerContext): CoupleState {
  const s = state.streak;
  let current = 1;
  let savedDays = s.savedDays;
  if (s.lastCompleteDay) {
    const gap = daysBetween(s.lastCompleteDay, day);
    if (gap <= 0) return state; // día ya contado o fuera de orden
    if (gap === 1) current = s.current + 1;
    else if (gap === 2 && lifesaverAvailable(s, addDays(s.lastCompleteDay, 1), ctx)) {
      current = s.current + 1;
      savedDays = [...savedDays, addDays(s.lastCompleteDay, 1)];
    }
  }
  let next: CoupleState = {
    ...state,
    streak: { current, best: Math.max(s.best, current), lastCompleteDay: day, savedDays },
  };
  const milestone = STREAK_MILESTONES.find((m) => m.days === current);
  if (milestone && !next.inventory.includes(milestone.itemId)) {
    next = {
      ...next,
      inventory: [...next.inventory, milestone.itemId],
      chispas: next.chispas + milestone.chispas,
      earned: next.earned + milestone.chispas,
    };
  }
  return next;
}

function bumpCount(state: CoupleState, day: DayKey, key: string): { state: CoupleState; count: number } {
  const dayCounts = state.rewardCounts[day] ?? {};
  const count = (dayCounts[key] ?? 0) + 1;
  return { state: { ...state, rewardCounts: { ...state.rewardCounts, [day]: { ...dayCounts, [key]: count } } }, count };
}

/** Registra la actividad: recompensas (con tope diario), participación y racha. */
function activity(state: CoupleState, by: UserId, day: DayKey, kind: ActivityKind, ctx: ReducerContext): CoupleState {
  const r = REWARDS[kind];
  const bumped = bumpCount(state, day, `${by}:${kind}`);
  let next = bumped.state;
  if (bumped.count <= r.dailyCap && next.pet) {
    next = {
      ...next,
      pet: { ...next.pet, [r.bar]: clamp(next.pet[r.bar] + r.amount), xp: next.pet.xp + r.xp },
      chispas: next.chispas + r.chispas,
      earned: next.earned + r.chispas,
    };
  }
  const who = next.participation[day] ?? [];
  if (!who.includes(by)) {
    const updated = [...who, by];
    next = { ...next, participation: { ...next.participation, [day]: updated } };
    if (next.members.length === 2 && next.members.every((m) => updated.includes(m))) {
      next = completeDay(next, day, ctx);
    }
  }
  return next;
}

function zoneOfSlot(slot: string): ZoneId | null {
  const z = slot.split('.')[0];
  return ZONES.some((zone) => zone.id === z) ? (z as ZoneId) : null;
}

export function reduce(state: CoupleState, ev: CoupleEvent, ctx: ReducerContext): CoupleState {
  const isMember = ev.by !== 'system' && state.members.includes(ev.by);

  // Eventos que pueden llegar antes de ser miembro
  if (ev.type === 'couple_created') {
    if (state.createdBy || ev.by === 'system') return state;
    return {
      ...state,
      createdBy: ev.by,
      members: [ev.by],
      startedOn: ev.startedOn,
      pet: {
        species: ev.species,
        name: null,
        carino: 50,
        conversacion: 50,
        diversion: 50,
        xp: 0,
        wearing: {},
        decayedTo: ev.day,
      },
      lastEvent: ev,
    };
  }
  if (ev.type === 'joined') {
    if (ev.by === 'system' || isMember || state.members.length >= 2 || !state.createdBy) return state;
    return { ...state, members: [...state.members, ev.by], lastEvent: ev };
  }
  if (ev.type === 'distance') {
    if (ev.by !== 'system') return state;
    return { ...state, distance: { ...state.distance, km: ev.km, at: ev.at }, lastEvent: ev };
  }
  if (!isMember) return state;
  const by = ev.by as UserId;

  // Desgaste de la mascota hasta el día del evento
  let s: CoupleState = state.pet ? { ...state, pet: decayPet(state.pet, maxDay(state.pet.decayedTo, ev.day)) } : state;
  s = { ...s, lastEvent: ev };

  switch (ev.type) {
    case 'profile':
      return { ...s, profiles: { ...s.profiles, [by]: { name: ev.name.trim().slice(0, 40), birthday: ev.birthday } } };

    case 'pet_name':
      return s.pet ? { ...s, pet: { ...s.pet, name: ev.name.trim().slice(0, 24) || null } } : s;

    case 'answer': {
      const today = s.answers[ev.day] ?? {};
      if (today[by]) return s; // una respuesta por persona y día
      const answers = { ...today, [by]: { questionId: ev.questionId, text: ev.text.slice(0, 1000), at: ev.at } };
      s = { ...s, answers: { ...s.answers, [ev.day]: answers } };
      s = activity(s, by, ev.day, 'answer', ctx);
      if (s.pet && s.members.length === 2 && s.members.every((m) => answers[m])) {
        s = {
          ...s,
          pet: {
            ...s.pet,
            diversion: clamp(s.pet.diversion + BOTH_ANSWERED_BONUS.diversion),
            xp: s.pet.xp + BOTH_ANSWERED_BONUS.xp,
          },
          chispas: s.chispas + BOTH_ANSWERED_BONUS.chispas,
          earned: s.earned + BOTH_ANSWERED_BONUS.chispas,
        };
      }
      return s;
    }

    case 'challenge_done':
      if (s.challenges[ev.day]) return s; // un reto por pareja y día
      s = { ...s, challenges: { ...s.challenges, [ev.day]: { challengeId: ev.challengeId, by } } };
      return activity(s, by, ev.day, 'challenge_done', ctx);

    case 'note':
    case 'touch': {
      const text = ev.type === 'note' ? ev.text.trim().slice(0, 280) : undefined;
      if (ev.type === 'note' && !text) return s;
      const touchKind = ev.type === 'touch' ? (ev.kind ?? 'miss_you') : undefined;
      const notes = [...s.notes, { id: ev.id, by, at: ev.at, kind: ev.type, text, touchKind }].slice(-MAX_NOTES);
      return activity({ ...s, notes }, by, ev.day, ev.type, ctx);
    }

    case 'doodle': {
      if (!ev.paths || ev.paths.length > MAX_DOODLE || !/^[MLml0-9 .,-]+$/.test(ev.paths)) return s;
      const color = /^#[0-9a-fA-F]{6}$/.test(ev.color) ? ev.color : '#5B4636';
      const notes = [...s.notes, { id: ev.id, by, at: ev.at, kind: 'doodle' as const, paths: ev.paths, color }].slice(-MAX_NOTES);
      return activity({ ...s, notes }, by, ev.day, 'doodle', ctx);
    }

    case 'pet_care': {
      if (!s.pet || !CARE_BARS[ev.action]) return s;
      const day = s.care[ev.day] ?? {};
      const who = day[ev.action] ?? [];
      if (who.includes(by)) return s; // cada cuidado, una vez al día por persona
      const boost = CARE_BARS[ev.action];
      s = {
        ...s,
        care: { ...s.care, [ev.day]: { ...day, [ev.action]: [...who, by] } },
        pet: {
          ...s.pet,
          carino: clamp(s.pet.carino + (boost.carino ?? 0)),
          conversacion: clamp(s.pet.conversacion + (boost.conversacion ?? 0)),
          diversion: clamp(s.pet.diversion + (boost.diversion ?? 0)),
        },
      };
      return activity(s, by, ev.day, 'care', ctx);
    }

    case 'wear': {
      if (!s.pet) return s;
      const wearing = { ...s.pet.wearing };
      if (ev.itemId === null) delete wearing[ev.slot];
      else {
        const item = itemById(ev.itemId);
        if (!item || item.slot !== ev.slot || !s.inventory.includes(item.id)) return s;
        wearing[ev.slot] = item.id;
      }
      return { ...s, pet: { ...s.pet, wearing } };
    }

    case 'daily_gift': {
      const day = s.dailyGifts[ev.day] ?? {};
      if (day[by] !== undefined) return s;
      const amount = dailyGiftAmount(ev.id);
      return {
        ...s,
        dailyGifts: { ...s.dailyGifts, [ev.day]: { ...day, [by]: amount } },
        chispas: s.chispas + amount,
        earned: s.earned + amount,
      };
    }

    case 'answer_react': {
      const partner = s.members.find((m) => m !== by);
      const answers = s.answers[ev.answerDay];
      // Solo se reacciona a una respuesta del otro, y después de haber contestado tú.
      if (!partner || !answers?.[partner] || !answers[by]) return s;
      const emoji = [...ev.emoji].slice(0, 2).join('');
      const day = s.reactions[ev.answerDay] ?? {};
      s = { ...s, reactions: { ...s.reactions, [ev.answerDay]: { ...day, [by]: emoji } } };
      return activity(s, by, ev.day, 'react', ctx);
    }

    case 'game_answer': {
      const key = `${ev.gameId}:${ev.roundId}`;
      const round = s.games[key] ?? {};
      if (round[by] !== undefined) return s;
      s = { ...s, games: { ...s.games, [key]: { ...round, [by]: ev.choice.slice(0, 64) } } };
      return activity(s, by, ev.day, 'game', ctx);
    }

    case 'list_add': {
      const text = ev.text.trim().slice(0, 120);
      if (!text || s.lists.some((i) => i.id === ev.itemId) || s.lists.length >= MAX_LIST_ITEMS) return s;
      return { ...s, lists: [...s.lists, { id: ev.itemId, listId: ev.listId, text, done: false, by, at: ev.at }] };
    }

    case 'list_toggle': {
      const item = s.lists.find((i) => i.id === ev.itemId);
      if (!item || item.done === ev.done) return s;
      s = { ...s, lists: s.lists.map((i) => (i.id === ev.itemId ? { ...i, done: ev.done } : i)) };
      return ev.done ? activity(s, by, ev.day, 'list_done', ctx) : s;
    }

    case 'list_remove':
      return { ...s, lists: s.lists.filter((i) => i.id !== ev.itemId) };

    case 'mood': {
      const day = s.moods[ev.day] ?? {};
      s = { ...s, moods: { ...s.moods, [ev.day]: { ...day, [by]: ev.mood } } };
      return activity(s, by, ev.day, 'mood', ctx);
    }

    case 'status':
      return { ...s, status: { ...s.status, [by]: ev.status ? ev.status.slice(0, 40) : null } };

    case 'buy': {
      const item = itemById(ev.itemId);
      if (!item || item.reward || s.inventory.includes(item.id)) return s;
      if (item.premium && !ctx.premium) return s;
      const zone = ZONES.find((z) => z.id === item.zone);
      if (zone && coupleLevel(s.earned).level < zone.minLevel) return s;
      if (s.chispas < item.price) return s;
      return { ...s, chispas: s.chispas - item.price, inventory: [...s.inventory, item.id] };
    }

    case 'place': {
      const zone = zoneOfSlot(ev.slot);
      if (!zone) return s;
      const placed = { ...s.placed };
      if (ev.itemId === null) {
        delete placed[ev.slot];
        return { ...s, placed };
      }
      const item = itemById(ev.itemId);
      if (!item || !s.inventory.includes(item.id)) return s;
      if (item.slot) return s; // los accesorios se ponen en la mascota, no en el hogar
      if (!item.reward && item.zone !== zone) return s;
      for (const [k, v] of Object.entries(placed)) if (v === item.id) delete placed[k];
      placed[ev.slot] = item.id;
      return { ...s, placed };
    }

    case 'date_add':
      if (s.dates.some((d) => d.id === ev.dateId)) return s;
      return { ...s, dates: [...s.dates, { id: ev.dateId, label: ev.label.slice(0, 60), date: ev.date, kind: ev.kind }] };

    case 'date_remove':
      return { ...s, dates: s.dates.filter((d) => d.id !== ev.dateId) };

    case 'meet_on':
      return { ...s, meetOn: ev.date };

    case 'distance_consent': {
      const consent = { ...s.distance.consent, [by]: ev.enabled };
      // Si alguien la desactiva, se borra la última distancia conocida.
      const km = ev.enabled ? s.distance.km : null;
      return { ...s, distance: { ...s.distance, consent, km, at: ev.enabled ? s.distance.at : null } };
    }

    case 'distance_pause':
      return { ...s, distance: { ...s.distance, paused: { ...s.distance.paused, [by]: ev.paused } } };

    default:
      return s;
  }
}

function maxDay(a: DayKey | null, b: DayKey): DayKey {
  if (!a) return b;
  return daysBetween(a, b) > 0 ? b : a;
}

export function reduceAll(events: CoupleEvent[], ctx: ReducerContext): CoupleState {
  return events.reduce((s, e) => reduce(s, e, ctx), initialState());
}
