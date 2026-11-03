import type { GiftData } from '@/game/types';

/**
 * Enlace de regalo sin servidor: el regalo va codificado dentro del enlace
 * (JSON → UTF-8 → base64url). Así se puede abrir en cualquier navegador sin la app.
 * Las fotos que solo existen en el móvil (file://, content://) no viajan: con
 * servidor se subirán a Storage y el enlace llevará su URL.
 */
/** `lang`: idioma en que lo escribió quien lo regala; el regalo se abre en ese idioma. */
export type GiftLink = { v: 1; from: string; to: string; data: GiftData; lang?: 'es' | 'en' };

export const GIFT_WEB_URL = process.env.EXPO_PUBLIC_GIFT_WEB_URL ?? 'https://nido.app/r';
/** Por encima de esto, algunos sitios (WhatsApp, lectores de QR) cortan el enlace. */
export const MAX_LINK_LENGTH = 6000;

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function utf8Encode(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    let c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else {
      out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      c = 0;
    }
  }
  return out;
}

function utf8Decode(bytes: number[]): string {
  let s = '';
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i++];
    let c: number;
    if (b < 0x80) c = b;
    else if (b < 0xe0) c = ((b & 31) << 6) | (bytes[i++] & 63);
    else if (b < 0xf0) c = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    else c = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    s += String.fromCodePoint(c);
  }
  return s;
}

export function toBase64Url(s: string): string {
  const b = utf8Encode(s);
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    if (i + 1 < b.length) out += B64[(n >> 6) & 63];
    if (i + 2 < b.length) out += B64[n & 63];
  }
  return out;
}

export function fromBase64Url(s: string): string {
  const clean = s.replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const v = [0, 1, 2, 3].map((k) => (i + k < clean.length ? B64.indexOf(clean[i + k]) : -1));
    if (v[0] < 0 || v[1] < 0) throw new Error('bad base64');
    const n = (v[0] << 18) | (v[1] << 12) | (Math.max(v[2], 0) << 6) | Math.max(v[3], 0);
    bytes.push((n >> 16) & 255);
    if (v[2] >= 0) bytes.push((n >> 8) & 255);
    if (v[3] >= 0) bytes.push(n & 255);
  }
  return utf8Decode(bytes);
}

const isLocalUri = (u?: string) => !!u && !/^https?:\/\//.test(u);

/** Quita las fotos que solo existen en este móvil. Devuelve cuántas se han quitado. */
export function stripLocalPhotos(data: GiftData): { data: GiftData; removed: number } {
  let removed = 0;
  const clean = <T extends { photo?: string }>(m: T): T => {
    if (isLocalUri(m.photo)) {
      removed++;
      return { ...m, photo: undefined };
    }
    return m;
  };
  switch (data.template) {
    case 'constelaciones':
      return { data: { ...data, stars: data.stars.map(clean) }, removed };
    case 'globos':
      return { data: { ...data, balloons: data.balloons.map(clean) }, removed };
    case 'album':
      return { data: { ...data, pages: data.pages.map(clean) }, removed };
    default:
      return { data, removed };
  }
}

export function encodeGiftLink(link: GiftLink, base = GIFT_WEB_URL): string {
  return `${base}?g=${toBase64Url(JSON.stringify(link))}`;
}

/** Lee el parámetro `g`. Devuelve null si el enlace está roto o no es un regalo. */
export function decodeGiftLink(g: string | undefined | null): GiftLink | null {
  if (!g) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(g));
    if (parsed?.v !== 1 || typeof parsed.from !== 'string' || typeof parsed.to !== 'string' || typeof parsed.data?.template !== 'string') return null;
    const lang = parsed.lang === 'en' || parsed.lang === 'es' ? parsed.lang : undefined;
    return { v: 1, from: parsed.from.slice(0, 40), to: parsed.to.slice(0, 40), data: parsed.data, ...(lang ? { lang } : {}) };
  } catch {
    return null;
  }
}
