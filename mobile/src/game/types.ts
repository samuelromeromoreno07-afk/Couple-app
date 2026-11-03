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

/** "Love bombs": toques de un solo gesto. */
export type TouchKind = 'miss_you' | 'hug' | 'kiss' | 'good_morning' | 'good_night';

/** Cuidados de la mascota (lo que más echan de menos en Widgetable: jugar y acostarla). */
export type CareAction = 'comer' | 'banar' | 'jugar' | 'dormir';

export type ListId = 'planes' | 'viajes' | 'pelis' | 'compra';

export type AccessorySlot = 'cabeza' | 'cara' | 'cuello';

export type GiftTemplate = 'carta' | 'constelaciones' | 'album' | 'globos' | 'tarro' | 'galleta' | 'tarta' | 'rasca' | 'mapa' | 'vales';

/** Una foto o una frase que se descubre dentro de un regalo. */
export type GiftMoment = { photo?: string; text: string };

/** Contenido de cada plantilla de regalo. Todas admiten una canción. */
export type GiftData = { song?: string } & (
  | { template: 'carta'; to: string; body: string }
  | { template: 'constelaciones'; title: string; stars: GiftMoment[]; ending: string }
  | { template: 'globos'; title: string; balloons: GiftMoment[] }
  | { template: 'tarro'; title: string; reasons: string[] }
  | { template: 'galleta'; message: string }
  | { template: 'album'; title: string; song: string; pages: { photo?: string; caption: string }[] }
  | { template: 'tarta'; occasion: string; message: string; candles: number }
  | { template: 'rasca'; prize: string; message: string }
  | { template: 'mapa'; title: string; places: { name: string; note: string }[] }
  | { template: 'vales'; title: string; coupons: string[] }
);

export type Gift = {
  id: string;
  by: UserId;
  at: string;
  data: GiftData;
  openedAt: string | null;
  /** Veces que lo ha abierto quien lo recibe. */
  opens: number;
  /** Índices de vales ya canjeados. */
  redeemed: number[];
};

export type Photo = { id: string; by: UserId; at: string; uri: string; caption: string };

export type Memory = { id: string; by: UserId; at: string; title: string; date: DayKey; text: string; photo?: string };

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
  | { type: 'touch'; kind?: TouchKind }
  | { type: 'doodle'; paths: string; color: string }
  | { type: 'pet_care'; action: CareAction }
  | { type: 'wear'; slot: AccessorySlot; itemId: string | null }
  | { type: 'daily_gift' }
  | { type: 'answer_react'; answerDay: DayKey; emoji: string }
  | { type: 'game_answer'; gameId: string; roundId: string; choice: string }
  | { type: 'list_add'; listId: ListId; itemId: string; text: string }
  | { type: 'list_toggle'; itemId: string; done: boolean }
  | { type: 'list_remove'; itemId: string }
  | { type: 'gift_send'; giftId: string; data: GiftData }
  | { type: 'gift_open'; giftId: string }
  | { type: 'voucher_redeem'; giftId: string; index: number }
  | { type: 'photo'; photoId: string; uri: string; caption: string }
  | { type: 'memory_add'; memoryId: string; title: string; date: DayKey; text: string; photo?: string }
  | { type: 'memory_remove'; memoryId: string }
  | { type: 'extra_answer'; questionId: string; text: string }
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
  kind: 'note' | 'touch' | 'doodle';
  text?: string;
  touchKind?: TouchKind;
  /** Dibujo: trazos SVG en un lienzo de 300×300. */
  paths?: string;
  color?: string;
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
  wearing: Partial<Record<AccessorySlot, string>>;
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
  /** Quién ha hecho cada cuidado cada día. */
  care: Record<DayKey, Partial<Record<CareAction, UserId[]>>>;
  /** Chispas del regalo diario abierto por cada persona. */
  dailyGifts: Record<DayKey, Record<UserId, number>>;
  /** Reacciones a la respuesta del otro en la pregunta del día. */
  reactions: Record<DayKey, Record<UserId, string>>;
  /** Respuestas de juegos por ronda: `${gameId}:${roundId}` → persona → opción. */
  games: Record<string, Record<UserId, string>>;
  lists: { id: string; listId: ListId; text: string; done: boolean; by: UserId; at: string }[];
  gifts: Gift[];
  photos: Photo[];
  memories: Memory[];
  /** Preguntas extra (Premium): pregunta → persona → respuesta. */
  extraAnswers: Record<string, Record<UserId, { text: string; at: string }>>;
  /** Eventos recientes para animaciones y avisos ("Tu pareja te ha mandado un toque"). */
  lastEvent: CoupleEvent | null;
};

export type ReducerContext = {
  premium: boolean;
};
