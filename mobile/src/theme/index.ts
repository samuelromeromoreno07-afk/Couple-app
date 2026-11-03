import { useColorScheme } from 'react-native';

import { useApp } from '@/data/store';

/**
 * Estilo "cozy": fondo crema, coral como color principal, lavanda y salvia de
 * secundarios y marrón suave en vez de negro. Modo oscuro azul noche.
 */
const light = {
  background: '#FFF8EF',
  surface: '#FFFFFF',
  surfaceAlt: '#FBEFE3',
  text: '#5B4636',
  textMuted: '#9A8676',
  primary: '#FF7A6B',
  primaryText: '#FFFFFF',
  primarySoft: '#FFE3DE',
  lavender: '#B9A7E8',
  lavenderSoft: '#EEE8FB',
  sage: '#A8C3A0',
  sageSoft: '#E6F0E2',
  border: '#F0E2D3',
  shadow: '#C9A88A',
  danger: '#D9534F',
};

const dark: typeof light = {
  background: '#141B2E',
  surface: '#1E2740',
  surfaceAlt: '#263150',
  text: '#F5EBDD',
  textMuted: '#A9B0C6',
  primary: '#FF8A7C',
  primaryText: '#1A1424',
  primarySoft: '#4A2F3A',
  lavender: '#B9A7E8',
  lavenderSoft: '#33305A',
  sage: '#A8C3A0',
  sageSoft: '#2A3B36',
  border: '#2E3A5C',
  shadow: '#000000',
  danger: '#FF6B66',
};

export type Colors = typeof light;

export function useColors(): Colors {
  const system = useColorScheme();
  const pref = useApp((s) => s.themePref);
  const scheme = pref === 'system' ? system : pref;
  return scheme === 'dark' ? dark : light;
}

export function useIsDark(): boolean {
  const system = useColorScheme();
  const pref = useApp((s) => s.themePref);
  return (pref === 'system' ? system : pref) === 'dark';
}

export const fonts = {
  title: 'Fredoka_600SemiBold',
  titleBold: 'Fredoka_700Bold',
  body: 'Nunito_400Regular',
  bodyBold: 'Nunito_700Bold',
  bodyExtra: 'Nunito_800ExtraBold',
};

export const radius = { sm: 12, md: 20, lg: 28, pill: 999 };
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
