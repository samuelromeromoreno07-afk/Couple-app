import type { PetStage } from './types';

/**
 * Números del juego en un solo sitio para poder ajustarlos con datos reales.
 * Regla de diseño: se premia hacer cosas juntos; nunca hay esperas forzadas
 * ni castigos permanentes (la mascota nunca muere ni se pierde lo conseguido).
 */

export type ActivityKind =
  | 'answer'
  | 'note'
  | 'touch'
  | 'doodle'
  | 'mood'
  | 'challenge_done'
  | 'care'
  | 'game'
  | 'list_done'
  | 'react'
  | 'gift'
  | 'photo'
  | 'memory'
  | 'extra';

export const REWARDS: Record<
  ActivityKind,
  {
    bar: 'carino' | 'conversacion' | 'diversion';
    amount: number;
    xp: number;
    chispas: number;
    /** Cuántas veces al día por persona da recompensa. Se puede seguir usando después. */
    dailyCap: number;
  }
> = {
  answer: { bar: 'conversacion', amount: 35, xp: 20, chispas: 10, dailyCap: 1 },
  note: { bar: 'carino', amount: 12, xp: 6, chispas: 4, dailyCap: 5 },
  touch: { bar: 'carino', amount: 5, xp: 2, chispas: 1, dailyCap: 10 },
  mood: { bar: 'carino', amount: 4, xp: 3, chispas: 2, dailyCap: 1 },
  challenge_done: { bar: 'diversion', amount: 40, xp: 25, chispas: 15, dailyCap: 1 },
  doodle: { bar: 'carino', amount: 15, xp: 8, chispas: 5, dailyCap: 3 },
  // Cuidados: la barra concreta la decide CARE_BARS; aquí van XP y chispas.
  care: { bar: 'carino', amount: 0, xp: 4, chispas: 2, dailyCap: 4 },
  game: { bar: 'diversion', amount: 10, xp: 8, chispas: 4, dailyCap: 6 },
  list_done: { bar: 'diversion', amount: 10, xp: 6, chispas: 5, dailyCap: 3 },
  react: { bar: 'conversacion', amount: 5, xp: 3, chispas: 2, dailyCap: 1 },
  gift: { bar: 'carino', amount: 25, xp: 30, chispas: 20, dailyCap: 2 },
  photo: { bar: 'carino', amount: 10, xp: 6, chispas: 4, dailyCap: 3 },
  memory: { bar: 'conversacion', amount: 10, xp: 10, chispas: 6, dailyCap: 2 },
  extra: { bar: 'conversacion', amount: 8, xp: 8, chispas: 3, dailyCap: 5 },
};

/** Qué barra sube cada cuidado y cuánto (una vez al día por persona y cuidado). */
export const CARE_BARS: Record<'comer' | 'banar' | 'jugar' | 'dormir', Partial<Record<'carino' | 'conversacion' | 'diversion', number>>> = {
  comer: { carino: 12 },
  banar: { carino: 8, diversion: 4 },
  jugar: { diversion: 18 },
  dormir: { carino: 5, conversacion: 5, diversion: 5 },
};

/** Regalo diario: entre 5 y 15 chispas, decidido por el id del evento (igual en los dos móviles). */
export function dailyGiftAmount(eventId: string): number {
  let h = 0;
  for (let i = 0; i < eventId.length; i++) h = (h * 31 + eventId.charCodeAt(i)) >>> 0;
  return 5 + (h % 11);
}

/** Bonus cuando los dos contestáis la pregunta del mismo día. */
export const BOTH_ANSWERED_BONUS = { diversion: 15, xp: 15, chispas: 10 };

/** Desgaste diario de cada barra. Baja hasta 0, pero nunca pasa nada irreversible. */
export const DAILY_DECAY = 12;

export const PET_STAGES: { stage: Exclude<PetStage, 'huevo'>; minXp: number }[] = [
  { stage: 'cria', minXp: 0 },
  { stage: 'pequena', minXp: 150 },
  { stage: 'joven', minXp: 500 },
  { stage: 'adulta', minXp: 1200 },
  { stage: 'leyenda', minXp: 2500 },
];

export const STREAK_MILESTONES: { days: number; itemId: string; chispas: number }[] = [
  { days: 7, itemId: 'trofeo_7', chispas: 30 },
  { days: 30, itemId: 'trofeo_30', chispas: 100 },
  { days: 100, itemId: 'trofeo_100', chispas: 300 },
  { days: 365, itemId: 'trofeo_365', chispas: 1000 },
];

/** Chispas ganadas en total necesarias para cada nivel de pareja (índice = nivel - 1). */
export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 900, 1500, 2300, 3300, 4600, 6200];

export function petStage(xp: number): Exclude<PetStage, 'huevo'> {
  let s: Exclude<PetStage, 'huevo'> = 'cria';
  for (const st of PET_STAGES) if (xp >= st.minXp) s = st.stage;
  return s;
}

export function stageProgress(xp: number): { stage: Exclude<PetStage, 'huevo'>; progress: number; nextAt: number | null } {
  const idx = PET_STAGES.findIndex((s) => s.stage === petStage(xp));
  const cur = PET_STAGES[idx];
  const next = PET_STAGES[idx + 1];
  if (!next) return { stage: cur.stage, progress: 1, nextAt: null };
  return { stage: cur.stage, progress: (xp - cur.minXp) / (next.minXp - cur.minXp), nextAt: next.minXp };
}

export function coupleLevel(earned: number): { level: number; progress: number; nextAt: number | null } {
  let level = 1;
  LEVEL_THRESHOLDS.forEach((t, i) => {
    if (earned >= t) level = i + 1;
  });
  const cur = LEVEL_THRESHOLDS[level - 1];
  const next = LEVEL_THRESHOLDS[level];
  if (next === undefined) return { level, progress: 1, nextAt: null };
  return { level, progress: (earned - cur) / (next - cur), nextAt: next };
}
