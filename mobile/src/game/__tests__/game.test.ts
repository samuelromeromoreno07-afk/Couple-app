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
    const pet = { species: 'gato' as const, name: null, carino: 50, conversacion: 20, diversion: 5, xp: 0, wearing: {}, decayedTo: '2026-11-01' };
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

describe('nuevas interacciones', () => {
  const d = '2026-11-01';
  it('cuidados: una vez al día por persona y cuidado, y cuentan para la racha', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'pet_care', action: 'jugar' }),
        ev('a', d, { type: 'pet_care', action: 'jugar' }),
        ev('b', d, { type: 'pet_care', action: 'jugar' }),
      ],
      ctx,
    );
    expect(s.care[d].jugar).toEqual(['a', 'b']);
    expect(s.pet!.diversion).toBe(86); // 50 + 18 + 18
    expect(s.streak.current).toBe(1);
  });
  it('regalo diario: uno por persona y día, igual en los dos móviles', () => {
    const events = [...paired(d), ev('a', d, { type: 'daily_gift' }), ev('a', d, { type: 'daily_gift' })];
    const s1 = reduceAll(events, ctx);
    const s2 = reduceAll(events, ctx);
    expect(Object.keys(s1.dailyGifts[d])).toEqual(['a']);
    expect(s1.chispas).toBe(s2.chispas);
    expect(s1.chispas).toBeGreaterThanOrEqual(5);
    expect(s1.chispas).toBeLessThanOrEqual(15);
  });
  it('accesorios: hay que tenerlos y van en su sitio', () => {
    const many = Array.from({ length: 4 }, () => ev('a', d, { type: 'note', text: 'hola' })); // 16 chispas
    const s = reduceAll(
      [
        ...paired(d),
        ...many,
        ev('a', d, { type: 'wear', slot: 'cabeza', itemId: 'lazo' }), // aún no lo tiene
        ev('a', d, { type: 'buy', itemId: 'lazo' }),
        ev('a', d, { type: 'wear', slot: 'cara', itemId: 'lazo' }), // sitio equivocado
        ev('a', d, { type: 'wear', slot: 'cabeza', itemId: 'lazo' }),
        ev('a', d, { type: 'place', slot: 'habitacion.0', itemId: 'lazo' }), // no va en el hogar
      ],
      ctx,
    );
    expect(s.pet!.wearing).toEqual({ cabeza: 'lazo' });
    expect(s.placed).toEqual({});
  });
  it('reacciones: solo tras contestar los dos', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'answer', questionId: 'd01', text: 'x' }),
        ev('a', d, { type: 'answer_react', answerDay: d, emoji: '😍' }), // b aún no ha contestado
        ev('b', d, { type: 'answer', questionId: 'd01', text: 'y' }),
        ev('a', d, { type: 'answer_react', answerDay: d, emoji: '😍' }),
      ],
      ctx,
    );
    expect(s.reactions[d]).toEqual({ a: '😍' });
  });
  it('juegos: una respuesta por ronda', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'game_answer', gameId: 'prefieres', roundId: 'p1', choice: 'a' }),
        ev('a', d, { type: 'game_answer', gameId: 'prefieres', roundId: 'p1', choice: 'b' }),
        ev('b', d, { type: 'game_answer', gameId: 'prefieres', roundId: 'p1', choice: 'a' }),
      ],
      ctx,
    );
    expect(s.games['prefieres:p1']).toEqual({ a: 'a', b: 'a' });
  });
  it('listas: añadir, marcar y borrar', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'list_add', listId: 'viajes', itemId: 'i1', text: ' Lisboa ' }),
        ev('b', d, { type: 'list_toggle', itemId: 'i1', done: true }),
        ev('a', d, { type: 'list_add', listId: 'pelis', itemId: 'i2', text: 'Amélie' }),
        ev('a', d, { type: 'list_remove', itemId: 'i2' }),
      ],
      ctx,
    );
    expect(s.lists).toMatchObject([{ id: 'i1', text: 'Lisboa', done: true }]);
    expect(s.chispas).toBe(5);
  });
  it('dibujos: rechaza trazos con caracteres raros', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'doodle', paths: 'M10 10 L20 20', color: '#FF7A6B' }),
        ev('a', d, { type: 'doodle', paths: '<script>', color: '#FF7A6B' }),
      ],
      ctx,
    );
    expect(s.notes.map((n) => n.kind)).toEqual(['doodle']);
  });
});

describe('regalos, fotos, recuerdos y preguntas extra', () => {
  const d = '2026-11-01';
  it('regalo: se envía, solo lo abre quien lo recibe y se canjean vales una vez', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'gift_send', giftId: 'g1', data: { template: 'vales', title: 'Para ti', coupons: ['Un masaje', 'Elijo yo la peli', ''] } }),
        ev('a', d, { type: 'gift_open', giftId: 'g1' }), // quien lo envía no cuenta
        ev('a', d, { type: 'voucher_redeem', giftId: 'g1', index: 0 }), // ni puede canjearlo
        ev('b', d, { type: 'gift_open', giftId: 'g1' }),
        ev('b', d, { type: 'voucher_redeem', giftId: 'g1', index: 1 }),
        ev('b', d, { type: 'voucher_redeem', giftId: 'g1', index: 1 }),
        ev('b', d, { type: 'voucher_redeem', giftId: 'g1', index: 7 }),
      ],
      ctx,
    );
    const g = s.gifts[0];
    expect(g.data).toEqual({ template: 'vales', title: 'Para ti', coupons: ['Un masaje', 'Elijo yo la peli'] });
    expect(g.openedAt).not.toBeNull();
    expect(g.redeemed).toEqual([1]);
    expect(s.chispas).toBe(20);
  });
  it('regalo: descarta plantillas vacías o desconocidas', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'gift_send', giftId: 'g1', data: { template: 'carta', to: 'Luis', body: '   ' } }),
        ev('a', d, { type: 'gift_send', giftId: 'g2', data: { template: 'otra' } as never }),
        ev('a', d, { type: 'gift_send', giftId: 'g3', data: { template: 'tarta', occasion: 'Cumple', message: '¡Felicidades!', candles: 99 } }),
      ],
      ctx,
    );
    expect(s.gifts.map((g) => g.id)).toEqual(['g3']);
    expect(s.gifts[0].data).toMatchObject({ candles: 10 });
  });
  it('fotos y recuerdos', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'photo', photoId: 'p1', uri: 'file:///foto.jpg', caption: 'Atardecer' }),
        ev('b', d, { type: 'memory_add', memoryId: 'm1', title: 'Primer viaje', date: '2025-06-01', text: 'Lisboa' }),
        ev('b', d, { type: 'memory_add', memoryId: 'm2', title: '', date: '2025-06-01', text: 'sin título' }),
        ev('b', d, { type: 'memory_remove', memoryId: 'x' }),
      ],
      ctx,
    );
    expect(s.photos).toMatchObject([{ id: 'p1', caption: 'Atardecer' }]);
    expect(s.memories.map((m) => m.title)).toEqual(['Primer viaje']);
  });
  it('preguntas extra solo con Premium', () => {
    const events = [...paired(d), ev('a', d, { type: 'extra_answer', questionId: 'p01', text: 'En la playa' })];
    expect(reduceAll(events, ctx).extraAnswers).toEqual({});
    expect(reduceAll(events, { premium: true }).extraAnswers.p01.a.text).toBe('En la playa');
  });
});

describe('plantillas inspiradas en Ethos', () => {
  const d = '2026-11-01';
  it('constelaciones, globos, tarro y galleta se limpian y guardan la canción', () => {
    const s = reduceAll(
      [
        ...paired(d),
        ev('a', d, { type: 'gift_send', giftId: 'c', data: { template: 'constelaciones', title: 'Estrellas', stars: [{ text: 'Uno' }, { text: '' }, { text: 'Tres', photo: 'file:///x.jpg' }], ending: 'Fin', song: ' Todo de ti ' } }),
        ev('a', d, { type: 'gift_send', giftId: 'g', data: { template: 'globos', title: 'Globos', balloons: [] } }),
        ev('a', d, { type: 'gift_send', giftId: 't', data: { template: 'tarro', title: 'Razones', reasons: ['Porque sí', '  ', 'Porque también'] } }),
        ev('a', d, { type: 'gift_send', giftId: 'f', data: { template: 'galleta', message: 'Viajaremos a Japón' } }),
        ev('b', d, { type: 'gift_open', giftId: 'c' }),
        ev('b', d, { type: 'gift_open', giftId: 'c' }),
      ],
      ctx,
    );
    expect(s.gifts.map((g) => g.id)).toEqual(['c', 't', 'f']); // los globos vacíos se descartan
    const c = s.gifts[0];
    expect(c.data).toMatchObject({ song: 'Todo de ti', stars: [{ text: 'Uno' }, { text: 'Tres', photo: 'file:///x.jpg' }] });
    expect(c.opens).toBe(2);
    expect(s.gifts[1].data).toMatchObject({ reasons: ['Porque sí', 'Porque también'] });
  });
});
