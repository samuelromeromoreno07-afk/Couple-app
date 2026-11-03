import type { DayKey } from './dates';

/**
 * Todo lo que ocurre en una pareja se guarda como una lista ordenada de eventos.
 * Los dos móviles aplican los mismos eventos en el mismo orden (el que fija el
 * servidor) con el mismo reductor, así que llegan siempre al mismo estado:
 * mascota, chispas, racha, hogar... sin lógica duplicada en el servidor.
 */

export type UserId = string;

export type PetSpecies = 'gato' | 'perro' | 'conejo' | 'zorro';
export type PetStage = 'huevo' | 'cria' | 'pequena' | 'joven' | 'adulta' | 'leyenda';

export type MoodKey =
  | 'feliz'
  | 'enamorado'
  | 'tranquilo'
  | 'echo_de_menos'
  | 'cansado'
  | 'estresado'
  | 'triste';

export type ImportantDateKind = 'aniversario' | 'cumpleanos' | 'otra';

type Base = {
  /** UUID generado en el cliente; sirve para deduplicar envíos optimistas. */
  id: string;
  /** Autor. 'system' para eventos que genera el servidor (p. ej. distancia). */
  by: UserId | 'system';
  /** Fecha y hora ISO de creación. */
  at: string;
  /** Día local del autor en que ocurrió (para rachas y la pregunta del día). */
  day: DayKey;
};

export type EventPayload =
  | { type: 'couple_created'; startedOn: DayKey; species: PetSpecies }
  | { type: 'profile'; name: string; birthday: DayKey }
  | { type: 'joined' }
  | { type: 'pet_name'; name: string }
  | { type: 'answer'; questionId: string; text: string }
  | { type: 'challenge_done'; challengeId: string }
  | { type: 'note'; text: string }
  | { type: 'touch' }
  | { type: 'mood'; mood: MoodKey }
  | { type: 'buy'; itemId: string }
  | { type: 'place'; slot: string; itemId: string | null }
  | { type: 'date_add'; dateId: string; label: string; date: DayKey; kind: ImportantDateKind }
  | { type: 'date_remove'; dateId: string }
  | { type: 'meet_on'; date: DayKey | null }
  | { type: 'distance_consent'; enabled: boolean }
  | { type: 'distance_pause'; paused: boolean }
  | { type: 'distance'; km: number }
  | { type: 'status'; status: string | null };

export type CoupleEvent = Base & EventPayload;
export type EventOf<T extends CoupleEvent['type']> = Extract<CoupleEvent, { type: T }>;

/** Evento tal y como lo devuelve el servidor, con su número de orden. */
export type StoredEvent = CoupleEvent & { seq: number };

export type Profile = { name: string; birthday: DayKey };

export type Note = {
  id: string;
  by: UserId;
  at: string;
  kind: 'note' | 'touch';
  text?: string;
};

export type ImportantDate = {
  id: string;
  label: string;
  date: DayKey;
  kind: ImportantDateKind;
};

export type Pet = {
  species: PetSpecies;
  name: string | null;
  /** Barras 0-100 */
  carino: number;
  conversacion: number;
  diversion: number;
  xp: number;
  /** Último día hasta el que se ha aplicado el desgaste de las barras. */
  decayedTo: DayKey | null;
};

export type Streak = {
  current: number;
  best: number;
  lastCompleteDay: DayKey | null;
  /** Días que se han salvado con un salvavidas. */
  savedDays: DayKey[];
};

export type CoupleState = {
  createdBy: UserId | null;
  members: UserId[];
  profiles: Record<UserId, Profile>;
  startedOn: DayKey | null;
  pet: Pet | null;
  chispas: number;
  /** Chispas ganadas en total (no baja al gastar); define el nivel de pareja. */
  earned: number;
  inventory: string[];
  placed: Record<string, string>;
  streak: Streak;
  /** Quién ha participado cada día. */
  participation: Record<DayKey, UserId[]>;
  answers: Record<DayKey, Record<UserId, { questionId: string; text: string; at: string }>>;
  challenges: Record<DayKey, { challengeId: string; by: UserId }>;
  notes: Note[];
  moods: Record<DayKey, Record<UserId, MoodKey>>;
  status: Record<UserId, string | null>;
  /** Contadores diarios para limitar recompensas (no las acciones). */
  rewardCounts: Record<DayKey, Record<string, number>>;
  dates: ImportantDate[];
  meetOn: DayKey | null;
  distance: {
    consent: Record<UserId, boolean>;
    paused: Record<UserId, boolean>;
    km: number | null;
    at: string | null;
  };
  /** Eventos recientes para animaciones y avisos ("Tu pareja te ha mandado un toque"). */
  lastEvent: CoupleEvent | null;
};

export type ReducerContext = {
  premium: boolean;
};
