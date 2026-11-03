import { describe, expect, it } from 'vitest';

import { decodeGiftLink, encodeGiftLink, fromBase64Url, stripLocalPhotos, toBase64Url } from '../gift-link';

describe('enlaces de regalo', () => {
  it('base64url de ida y vuelta con tildes, eñes y emojis', () => {
    for (const s of ['', 'a', 'ab', 'abc', 'Querida Lucía, ¿cómo estás? 🥹💗', 'año niño — «comillas»']) {
      const enc = toBase64Url(s);
      expect(enc).toMatch(/^[A-Za-z0-9_-]*$/);
      expect(fromBase64Url(enc)).toBe(s);
    }
  });
  it('codifica y descodifica un regalo completo', () => {
    const url = encodeGiftLink(
      { v: 1, from: 'Samuel', to: 'Lucía', data: { template: 'carta', to: 'Lucía', body: 'Tres años contigo 💗', song: 'Todo de ti' } },
      'https://nido.app/r',
    );
    expect(url.startsWith('https://nido.app/r?g=')).toBe(true);
    const back = decodeGiftLink(new URL(url).searchParams.get('g'));
    expect(back).toEqual({ v: 1, from: 'Samuel', to: 'Lucía', data: { template: 'carta', to: 'Lucía', body: 'Tres años contigo 💗', song: 'Todo de ti' } });
  });
  it('rechaza enlaces rotos o que no son regalos', () => {
    expect(decodeGiftLink('%%%')).toBeNull();
    expect(decodeGiftLink(toBase64Url('{"v":2}'))).toBeNull();
    expect(decodeGiftLink(toBase64Url('hola'))).toBeNull();
    expect(decodeGiftLink(undefined)).toBeNull();
  });
  it('quita las fotos que solo están en el móvil', () => {
    const { data, removed } = stripLocalPhotos({
      template: 'globos',
      title: 'x',
      balloons: [{ text: 'a', photo: 'file:///foto.jpg' }, { text: 'b', photo: 'https://cdn.nido.app/f.jpg' }, { text: 'c' }],
    });
    expect(removed).toBe(1);
    expect(data).toMatchObject({ balloons: [{ text: 'a', photo: undefined }, { text: 'b', photo: 'https://cdn.nido.app/f.jpg' }, { text: 'c' }] });
  });
});

describe('idioma del enlace', () => {
  it('conserva el idioma de quien regala e ignora valores raros', () => {
    const url = encodeGiftLink({ v: 1, from: 'A', to: 'B', data: { template: 'galleta', message: 'Hola' }, lang: 'es' }, 'https://x/r');
    expect(decodeGiftLink(new URL(url).searchParams.get('g'))?.lang).toBe('es');
    const raro = toBase64Url(JSON.stringify({ v: 1, from: 'A', to: 'B', data: { template: 'galleta', message: 'Hola' }, lang: 'fr' }));
    expect(decodeGiftLink(raro)?.lang).toBeUndefined();
  });
});
