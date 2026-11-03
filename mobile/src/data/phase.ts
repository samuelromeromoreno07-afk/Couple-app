import type { Href } from 'expo-router';

export type Phase = 'onboarding' | 'waiting' | 'hatch' | 'app';

export function phaseOf(coupleId: string | null, paired: boolean, hatchSeen: boolean): Phase {
  if (!coupleId) return 'onboarding';
  if (!paired) return 'waiting';
  if (!hatchSeen) return 'hatch';
  return 'app';
}

export const PHASE_HOME: Record<Phase, Href> = {
  onboarding: '/welcome',
  waiting: '/invite',
  hatch: '/hatch',
  app: '/home',
};
