import { Platform, useColorScheme } from 'react-native';

import { useApp } from '@/data/store';

/**
 * Estilo editorial y romántico, tomado de Ethos (tryethos.io):
 * crema rosado con tinta ciruela, un único acento frambuesa, serif fina para
 * los titulares (con una palabra en cursiva), grotesca para el texto,
 * monoespaciada para las etiquetas y letra manuscrita para las notas.
 * Tarjetas con sombra suave; nada de contornos gruesos ni relieves de juego.
 */
const tints = {
  // Tintes de fondo para tarjetas (iguales de día y de noche: papel sobre tinta)
  coral: '#F8DCE3',
  butter: '#FAEBD9',
  lilac: '#ECE4F4',
  mint: '#E3EFE7',
  sky: '#E4ECF5',
};

const light = {
  background: '#FFF6F0',
  surface: '#FFFFFF',
  surfaceAlt: '#FBEDEA',
  text: '#24121B',
  textMuted: '#6E5963',
  ink: '#2A0F1F',
  onInk: '#FFF6F0',
  border: '#EEDCD8',
  hairline: '#F3E6E2',
  accent: '#B0245A',
  accentSoft: '#F8DDE6',
  ...tints,
  lilacDeep: '#8E6CC7',
  mintDeep: '#5FA582',
  wall: '#F7EBEF',
  wood: '#EFDCCF',
  woodDeep: '#DCC0AE',
  rug: '#F3C9D4',
  // Alias que usan las pantallas
  primary: '#B0245A',
  primaryText: '#FFF6F0',
  primarySoft: '#F8DDE6',
  lavender: '#8E6CC7',
  lavenderSoft: '#ECE4F4',
  sage: '#5FA582',
  sageSoft: '#E3EFE7',
  shadow: '#5B2140',
  danger: '#B3261E',
};

const dark: typeof light = {
  background: '#1E0B16',
  surface: '#2A0F1F',
  surfaceAlt: '#36172A',
  text: '#F8ECEF',
  textMuted: '#C9AFBB',
  ink: '#FFF6F0',
  onInk: '#2A0F1F',
  border: '#4A2638',
  hairline: '#3A1A2C',
  accent: '#E25C90',
  accentSoft: '#4A1B33',
  ...tints,
  lilacDeep: '#B49AE6',
  mintDeep: '#7DC4A0',
  wall: '#3A1A2C',
  wood: '#5A3446',
  woodDeep: '#4A2638',
  rug: '#7A3A55',
  primary: '#E25C90',
  primaryText: '#1E0B16',
  primarySoft: '#4A1B33',
  lavender: '#B49AE6',
  lavenderSoft: '#ECE4F4',
  sage: '#7DC4A0',
  sageSoft: '#E3EFE7',
  shadow: '#000000',
  danger: '#FF8A80',
};

export type Colors = typeof light;

/** Texto sobre una tarjeta tintada: siempre tinta oscura (los tintes no cambian de noche). */
export const BLOCK_TEXT = '#24121B';
export const BLOCK_MUTED = '#5D4652';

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
  /** Titulares: serif fina */
  title: 'Newsreader_400Regular',
  titleBold: 'Newsreader_500Medium',
  titleItalic: 'Newsreader_400Regular_Italic',
  /** Texto: grotesca */
  body: 'SchibstedGrotesk_400Regular',
  bodyBold: 'SchibstedGrotesk_500Medium',
  bodyExtra: 'SchibstedGrotesk_600SemiBold',
  /** Notas a mano */
  hand: 'Caveat_500Medium',
  /** Etiquetas y cifras pequeñas */
  mono: 'JetBrainsMono_500Medium',
};

/** Líneas finas; el relieve de "juguete" desaparece (lift = line). */
export const stroke = { line: 1, lift: 1 };
export const radius = { sm: 14, md: 20, lg: 26, pill: 999 };
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

/** Sombra suave de tarjeta, como en Ethos. */
export const softShadow = Platform.select({
  web: { boxShadow: '0 10px 30px rgba(91, 33, 64, 0.08), 0 2px 6px rgba(91, 33, 64, 0.05)' },
  default: { shadowColor: '#5B2140', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 2 },
}) as object;

/** Sombra del botón principal (resplandor frambuesa). */
export const accentShadow = Platform.select({
  web: { boxShadow: '0 10px 24px rgba(176, 36, 90, 0.28)' },
  default: { shadowColor: '#B0245A', shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
}) as object;
