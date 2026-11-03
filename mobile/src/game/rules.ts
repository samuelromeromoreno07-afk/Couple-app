import type { PetStage } from './types';

/**
 * Números del juego en un solo sitio para poder ajustarlos con datos reales.
 * Regla de diseño: se premia hacer cosas juntos; nunca hay esperas forzadas
 * ni castigos permanentes (la mascota nunca muere ni se pierde lo conseguido).
 */

export type ActivityKind = 'answer' | 'note' | 'touch' | 'mood' | 'challenge_done';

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
};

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
