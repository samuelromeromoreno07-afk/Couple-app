import { useColorScheme } from 'react-native';

import { useApp } from '@/data/store';

/**
 * "Diorama de juguete": todo tiene contorno de tinta y relieve abajo, como
 * piezas de juguete. Colores en bloques sólidos; cada función tiene el suyo:
 * coral = cariño, mantequilla = racha y chispas, lila = pregunta, menta =
 * cuidados, cielo = distancia y ánimo. Ver el lienzo de diseño.
 */
const light = {
  background: '#FFF6EC', // crema
  surface: '#FFFFFF',
  surfaceAlt: '#FFF0DE',
  text: '#2E1F3A', // tinta ciruela
  textMuted: '#6B5B76',
  ink: '#2E1F3A',
  onInk: '#FFF6EC',
  border: '#2E1F3A',
  hairline: '#F1E4D6',
  coral: '#FF7A66',
  butter: '#FFD36E',
  lilac: '#CDBEFF',
  lilacDeep: '#A08AF0',
  mint: '#93E2C3',
  mintDeep: '#5FC7A0',
  sky: '#BFE4FF',
  wall: '#E9DFFF',
  wood: '#F2C9A0',
  woodDeep: '#DDA97A',
  rug: '#FF9C8C',
  // Alias que usan las pantallas
  primary: '#FF7A66',
  primaryText: '#2E1F3A',
  primarySoft: '#FFD6CE',
  lavender: '#A08AF0',
  lavenderSoft: '#CDBEFF',
  sage: '#5FC7A0',
  sageSoft: '#93E2C3',
  shadow: '#2E1F3A',
  danger: '#C8372D',
};

const dark: typeof light = {
  background: '#1D1530',
  surface: '#2A2045',
  surfaceAlt: '#33285A',
  text: '#F5EBDD',
  textMuted: '#CBBFE0',
  ink: '#F5EBDD',
  onInk: '#1D1530',
  border: '#F5EBDD',
  hairline: '#3B2F63',
  coral: '#F2705E',
  butter: '#F0C65F',
  lilac: '#B7A6F2',
  lilacDeep: '#9C86EC',
  mint: '#7FD0B1',
  mintDeep: '#5FC7A0',
  sky: '#A9D3F2',
  wall: '#3B2F63',
  wood: '#8E6A52',
  woodDeep: '#6E503D',
  rug: '#B86A60',
  primary: '#F2705E',
  primaryText: '#1D1530',
  primarySoft: '#5A3446',
  lavender: '#B7A6F2',
  lavenderSoft: '#B7A6F2',
  sage: '#7FD0B1',
  sageSoft: '#7FD0B1',
  shadow: '#000000',
  danger: '#FF8A80',
};

export type Colors = typeof light;

/** Texto sobre un bloque de color: siempre tinta oscura, también en modo noche. */
export const BLOCK_TEXT = '#2E1F3A';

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

/** Grosor del contorno de tinta y del relieve inferior. */
export const stroke = { line: 2.5, lift: 6 };
export const radius = { sm: 14, md: 22, lg: 28, pill: 999 };
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
