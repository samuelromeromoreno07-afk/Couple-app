import { getLocales } from 'expo-localization';
import { createContext, useContext } from 'react';

import { useApp } from '@/data/store';

import { en } from './en';
import { es } from './es';

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> };

export type Dict = Widen<typeof es>;
export type Locale = 'es' | 'en';

const dicts: Record<Locale, Dict> = { es, en };

export function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  return code === 'en' ? 'en' : 'es';
}

/** Sustituye {variables} en un texto. */
export function fmt(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  // "1 día|{n} días": se elige la forma según n
  if (text.includes('|') && typeof vars.n === 'number') {
    const [one, other] = text.split('|');
    text = vars.n === 1 ? one : other;
  }
  return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

/** Fuerza un idioma en una parte de la app (p. ej. un regalo abierto desde un enlace). */
export const LocaleOverride = createContext<Locale | null>(null);

export function useT() {
  const pref = useApp((s) => s.locale);
  const override = useContext(LocaleOverride);
  const locale: Locale = override ?? pref ?? deviceLocale();
  return { t: dicts[locale], locale, fmt };
}

export function dictFor(locale: Locale): Dict {
  return dicts[locale];
}
