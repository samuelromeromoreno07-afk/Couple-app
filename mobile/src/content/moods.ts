import type { MoodKey } from '@/game/types';

export const MOODS: { key: MoodKey; emoji: string; color: string }[] = [
  { key: 'feliz', emoji: '😊', color: '#FFC86B' },
  { key: 'enamorado', emoji: '🥰', color: '#FF7A6B' },
  { key: 'tranquilo', emoji: '😌', color: '#A8C3A0' },
  { key: 'echo_de_menos', emoji: '🥺', color: '#B9A7E8' },
  { key: 'cansado', emoji: '😴', color: '#9DB4D9' },
  { key: 'estresado', emoji: '😵‍💫', color: '#E8A27C' },
  { key: 'triste', emoji: '😢', color: '#8E9BB5' },
];

export const moodMeta = (k: MoodKey) => MOODS.find((m) => m.key === k)!;
