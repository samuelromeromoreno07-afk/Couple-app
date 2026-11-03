import { describe, expect, it } from 'vitest';

import { questionOfDay } from '../../content/questions';
import { addDays, ageOn, daysBetween, daysTogether, nextYearly } from '../dates';
import { distanceStatus, roundKm } from '../distance';
import { decayPet, reduceAll, streakView } from '../reducer';
import { coupleLevel, petStage } from '../rules';
import type { CoupleEvent, EventPayload } from '../types';

const ctx = { premium: false };
let n = 0;
const ev = (by: string, day: string, p: EventPayload): CoupleEvent =>
  ({ id: `e${n++}`, by, at: `${day}T10:00:00Z`, day, ...p }) as CoupleEvent;

const paired = (day = '2026-11-01'): CoupleEvent[] => [
  ev('a', day, { type: 'couple_created', startedOn: '2025-02-14', species: 'gato' }),
  ev('a', day, { type: 'profile', name: 'Ana', birthday: '2000-05-01' }),
  ev('b', day, { type: 'joined' }),
  ev('b', day, { type: 'profile', name: 'Luis', birthday: '1999-02-29' }),
];

describe('fechas', () => {
  it('cuenta días entre meses de distinta longitud', () => {
    expect(daysBetween('2026-02-01', '2026-03-01')).toBe(28);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
  });
  it('días juntos y próximos aniversarios', () => {
    expect(daysTogether('2026-11-01', '2026-11-03')).toBe(3);
    expect(nextYearly('2025-02-14', '2026-11-03')).toEqual({ day: '2027-02-14', inDays: 103, years: 2 });
    expect(nextYearly('2000-02-29', '2026-11-03').day).toBe('2027-02-28');
    expect(nextYearly('2000-11-03', '2026-11-03').inDays).toBe(0);
  });
  it('edad', () => {
    expect(ageOn('2008-11-04', '2026-11-03')).toBe(17);
    expect(ageOn('2008-11-03', '2026-11-03')).toBe(18);
  });
});

describe('emparejamiento', () => {
  it('une a dos miembros e ignora a un tercero', () => {
    const s = reduceAll([...paired(), ev('c', '2026-11-01', { type: 'joined' })], ctx);
    expect(s.members).toEqual(['a', 'b']);
    expect(s.profiles.b.name).toBe('Luis');
  });
  it('ignora eventos de quien no es miembro', () => {
    const s = reduceAll([...paired(), ev('c', '2026-11-01', { type: 'note', text: 'hola' })], ctx);
    expect(s.notes).toHaveLength(0);
  });
});

describe('pregunta del día y recompensas', () => {
  it('solo cuenta una respuesta por persona y día y da bonus si contestan los dos', () => {
    const d = '2026-11-01';
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'answer', questionId: 'd01', text: 'uno' }),
        ev('a', d, { type: 'answer', questionId: 'd01', text: 'dos' }),
        ev('b', d, { type: 'answer', questionId: 'd01', text: 'tres' }),
      ],
      ctx,
    );
    expect(s.answers[d].a.text).toBe('uno');
    expect(s.chispas).toBe(10 + 10 + 10); // dos respuestas + bonus
    expect(s.streak.current).toBe(1);
  });
  it('limita las chispas de los toques pero deja seguir enviándolos', () => {
    const d = '2026-11-01';
    const touches = Array.from({ length: 15 }, () => ev('a', d, { type: 'touch' }));
    const s = reduceAll([...paired(d), ...touches], ctx);
    expect(s.notes).toHaveLength(15);
    expect(s.chispas).toBe(10);
  });
});

describe('racha', () => {
  const both = (day: string) => [ev('a', day, { type: 'touch' }), ev('b', day, { type: 'touch' })];

  it('sube con días seguidos y se reinicia si se rompe', () => {
    const s = reduceAll([...paired(), ...both('2026-11-01'), ...both('2026-11-02'), ...both('2026-11-03')], ctx);
    expect(s.streak.current).toBe(3);
    expect(streakView(s.streak, '2026-11-03', ctx)).toMatchObject({ days: 3, doneToday: true });
    expect(streakView(s.streak, '2026-11-04', ctx)).toMatchObject({ days: 3, atRisk: true });
    expect(streakView(s.streak, '2026-11-05', ctx)).toMatchObject({ days: 3, usingLifesaver: true });
    expect(streakView(s.streak, '2026-11-06', ctx).days).toBe(0);
  });

  it('un salvavidas al mes cubre un día perdido', () => {
    const s = reduceAll(
      [...paired(), ...both('2026-11-01'), ...both('2026-11-03'), ...both('2026-11-05')],
      ctx,
    );
    // El 2 se salva; el 4 ya no (mismo mes) y la racha vuelve a 1.
    expect(s.streak.savedDays).toEqual(['2026-11-02']);
    expect(s.streak.current).toBe(1);
    expect(s.streak.best).toBe(2);
  });

  it('premium: un salvavidas por semana', () => {
    const s = reduceAll(
      [...paired(), ...both('2026-11-01'), ...both('2026-11-03'), ...both('2026-11-10'), ...both('2026-11-12')],
      { premium: true },
    );
    expect(s.streak.current).toBe(2); // del 3 al 10 se rompe; el 11 se salva con el salvavidas de esa semana
    const s2 = reduceAll([...paired(), ...both('2026-11-02'), ...both('2026-11-04'), ...both('2026-11-10'), ...both('2026-11-12')], { premium: true });
    expect(s2.streak.savedDays).toEqual(['2026-11-03', '2026-11-11']);
  });

  it('a los 7 días se gana el trofeo', () => {
    const days = Array.from({ length: 7 }, (_, i) => addDays('2026-11-01', i));
    const s = reduceAll([...paired(), ...days.flatMap(both)], ctx);
    expect(s.streak.current).toBe(7);
    expect(s.inventory).toContain('trofeo_7');
  });
});

describe('mascota', () => {
  it('las barras bajan con los días pero nunca por debajo de 0', () => {
    const pet = { species: 'gato' as const, name: null, carino: 50, conversacion: 20, diversion: 5, xp: 0, decayedTo: '2026-11-01' };
    const p = decayPet(pet, '2026-11-03');
    expect(p).toMatchObject({ carino: 26, conversacion: 0, diversion: 0, decayedTo: '2026-11-03' });
  });
  it('etapas y niveles', () => {
    expect(petStage(0)).toBe('cria');
    expect(petStage(600)).toBe('joven');
    expect(petStage(99999)).toBe('leyenda');
    expect(coupleLevel(0).level).toBe(1);
    expect(coupleLevel(260).level).toBe(3);
  });
});

describe('hogar', () => {
  it('compra con chispas y coloca solo en su zona', () => {
    const d = '2026-11-01';
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'answer', questionId: 'd01', text: 'x' }),
        ev('b', d, { type: 'answer', questionId: 'd01', text: 'y' }),
        ev('a', d, { type: 'buy', itemId: 'planta' }), // 12 de 30
        ev('a', d, { type: 'buy', itemId: 'vinilo' }), // 40: no llega
        ev('a', d, { type: 'buy', itemId: 'hamaca' }), // terraza: nivel insuficiente
        ev('a', d, { type: 'place', slot: 'habitacion.0', itemId: 'planta' }),
        ev('a', d, { type: 'place', slot: 'jardin.0', itemId: 'planta' }),
      ],
      ctx,
    );
    expect(s.inventory).toEqual(['planta']);
    expect(s.chispas).toBe(18);
    expect(s.placed).toEqual({ 'habitacion.0': 'planta' });
  });
});

describe('distancia', () => {
  it('redondea y respeta consentimiento y pausa', () => {
    expect(roundKm(0.4)).toBe(0);
    expect(roundKm(4.6)).toBe(5);
    expect(roundKm(37)).toBe(35);
    expect(roundKm(612)).toBe(610);
    expect(roundKm(9431)).toBe(9400);
    const base = { consent: { a: true }, paused: {}, km: 4.2 };
    expect(distanceStatus(base, 'b', 'a')).toEqual({ kind: 'off' });
    expect(distanceStatus(base, 'a', 'b')).toEqual({ kind: 'waiting_partner' });
    expect(distanceStatus({ ...base, consent: { a: true, b: true } }, 'a', 'b')).toEqual({ kind: 'km', km: 4 });
    expect(distanceStatus({ ...base, consent: { a: true, b: true }, paused: { b: true } }, 'a', 'b')).toEqual({ kind: 'paused' });
  });
  it('si alguien la desactiva se olvida la última distancia', () => {
    const d = '2026-11-01';
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'distance_consent', enabled: true }),
        ev('b', d, { type: 'distance_consent', enabled: true }),
        ev('system', d, { type: 'distance', km: 12 }),
        ev('b', d, { type: 'distance_consent', enabled: false }),
      ],
      ctx,
    );
    expect(s.distance.km).toBeNull();
  });
  it('solo el sistema puede publicar distancias', () => {
    const s = reduceAll([...paired(), ev('a', '2026-11-01', { type: 'distance', km: 1 })], ctx);
    expect(s.distance.km).toBeNull();
  });
});

describe('contenido', () => {
  it('la pregunta del día es la misma para los dos y cambia cada día', () => {
    expect(questionOfDay('pareja1', '2026-11-03').id).toBe(questionOfDay('pareja1', '2026-11-03').id);
    expect(questionOfDay('pareja1', '2026-11-03').id).not.toBe(questionOfDay('pareja1', '2026-11-04').id);
  });
});
