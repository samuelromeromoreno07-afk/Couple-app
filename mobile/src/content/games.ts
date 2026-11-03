/**
 * Juegos para dos, inspirados en los que más gustan de Couple Joy:
 * cada uno contesta por su lado y al final veis en qué coincidís.
 */

type L = { es: string; en: string };

export type GameKind = 'prefieres' | 'probable' | 'nunca' | 'acuerdo';

export type Round = { id: string; prompt: L; a?: L; b?: L };

export type Game = {
  id: GameKind;
  emoji: string;
  name: L;
  desc: L;
  /** Cómo se comparan las respuestas: coincidir, o solo enseñarlas. */
  scoring: 'match' | 'reveal';
  premium?: boolean;
  rounds: Round[];
};

const r = (id: string, es: string, en: string, a?: [string, string], b?: [string, string]): Round => ({
  id,
  prompt: { es, en },
  a: a && { es: a[0], en: a[1] },
  b: b && { es: b[0], en: b[1] },
});

export const GAMES: Game[] = [
  {
    id: 'prefieres',
    emoji: '🤔',
    name: { es: '¿Qué prefieres?', en: 'Would you rather' },
    desc: { es: 'Elegid cada uno y mirad cuánto coincidís.', en: 'Each picks one. See how much you match.' },
    scoring: 'match',
    rounds: [
      r('p1', '¿Playa o montaña?', 'Beach or mountains?', ['Playa', 'Beach'], ['Montaña', 'Mountains']),
      r('p2', '¿Cena en casa o salir?', 'Dinner at home or going out?', ['En casa', 'At home'], ['Salir', 'Going out']),
      r('p3', '¿Madrugar o trasnochar?', 'Early bird or night owl?', ['Madrugar', 'Early bird'], ['Trasnochar', 'Night owl']),
      r('p4', '¿Peli o serie?', 'Movie or series?', ['Peli', 'Movie'], ['Serie', 'Series']),
      r('p5', '¿Viaje sorpresa o planeado?', 'Surprise trip or planned trip?', ['Sorpresa', 'Surprise'], ['Planeado', 'Planned']),
      r('p6', '¿Dulce o salado?', 'Sweet or savory?', ['Dulce', 'Sweet'], ['Salado', 'Savory']),
      r('p7', '¿Perro o gato?', 'Dog or cat?', ['Perro', 'Dog'], ['Gato', 'Cat']),
      r('p8', '¿Mensaje largo o audio?', 'Long text or voice note?', ['Mensaje', 'Text'], ['Audio', 'Voice note']),
      r('p9', '¿Concierto o museo?', 'Concert or museum?', ['Concierto', 'Concert'], ['Museo', 'Museum']),
      r('p10', '¿Invierno o verano?', 'Winter or summer?', ['Invierno', 'Winter'], ['Verano', 'Summer']),
      r('p11', '¿Cocinar juntos o pedir comida?', 'Cook together or order in?', ['Cocinar', 'Cook'], ['Pedir', 'Order in']),
      r('p12', '¿Ciudad o pueblo?', 'City or village?', ['Ciudad', 'City'], ['Pueblo', 'Village']),
      r('p13', '¿Bailar o cantar en el karaoke?', 'Dance or sing karaoke?', ['Bailar', 'Dance'], ['Cantar', 'Sing']),
      r('p14', '¿Desayuno en la cama o brunch fuera?', 'Breakfast in bed or brunch out?', ['En la cama', 'In bed'], ['Brunch', 'Brunch']),
      r('p15', '¿Roadtrip o avión?', 'Road trip or plane?', ['Roadtrip', 'Road trip'], ['Avión', 'Plane']),
    ],
  },
  {
    id: 'probable',
    emoji: '👉',
    name: { es: '¿Quién es más probable que…?', en: 'Who is most likely to…?' },
    desc: { es: 'Señalad a uno de los dos. ¿Pensáis igual?', en: 'Point at one of you. Do you agree?' },
    scoring: 'match',
    rounds: [
      r('q1', '…llegar tarde a una cita', '…be late for a date'),
      r('q2', '…llorar con una peli', '…cry at a movie'),
      r('q3', '…perderse en una ciudad nueva', '…get lost in a new city'),
      r('q4', '…quedarse dormido en el sofá', '…fall asleep on the sofa'),
      r('q5', '…hacerse amigo de un desconocido', '…befriend a stranger'),
      r('q6', '…olvidar un aniversario', '…forget an anniversary'),
      r('q7', '…comerse el último trozo', '…eat the last slice'),
      r('q8', '…planear el próximo viaje', '…plan the next trip'),
      r('q9', '…ganar una discusión', '…win an argument'),
      r('q10', '…hacer una locura por amor', '…do something crazy for love'),
      r('q11', '…enamorarse primero', '…fall in love first'),
      r('q12', '…sobrevivir en una isla desierta', '…survive on a desert island'),
      r('q13', '…cantar en la ducha', '…sing in the shower'),
      r('q14', '…pedir perdón primero', '…apologize first'),
      r('q15', '…gastarse el sueldo en caprichos', '…spend the paycheck on treats'),
    ],
  },
  {
    id: 'nunca',
    emoji: '🙊',
    name: { es: 'Yo nunca', en: 'Never have I ever' },
    desc: { es: 'Sed sinceros. Lo descubriréis a la vez.', en: 'Be honest. You will both find out together.' },
    scoring: 'reveal',
    rounds: [
      r('n1', 'Yo nunca he fingido que me gustaba un regalo', 'Never have I ever faked liking a gift'),
      r('n2', 'Yo nunca he stalkeado a un ex', 'Never have I ever stalked an ex'),
      r('n3', 'Yo nunca he mentido sobre mi edad', 'Never have I ever lied about my age'),
      r('n4', 'Yo nunca me he dormido en el cine', 'Never have I ever fallen asleep at the cinema'),
      r('n5', 'Yo nunca he releído nuestros primeros mensajes', 'Never have I ever reread our first messages'),
      r('n6', 'Yo nunca he cancelado un plan por quedarme en casa', 'Never have I ever cancelled plans to stay home'),
      r('n7', 'Yo nunca he cantado nuestra canción a solas', 'Never have I ever sung our song alone'),
      r('n8', 'Yo nunca he viajado solo/a', 'Never have I ever travelled alone'),
      r('n9', 'Yo nunca he enviado un mensaje a la persona equivocada', 'Never have I ever texted the wrong person'),
      r('n10', 'Yo nunca he hablado de ti a mi familia antes de conocerla', 'Never have I ever told my family about you before you met them'),
      r('n11', 'Yo nunca he cocinado algo para impresionarte', 'Never have I ever cooked something to impress you'),
      r('n12', 'Yo nunca he tenido celos de un amigo tuyo', 'Never have I ever been jealous of one of your friends'),
    ],
  },
  {
    id: 'acuerdo',
    emoji: '⚖️',
    name: { es: '¿De acuerdo o no?', en: 'Agree or disagree' },
    desc: { es: 'Frases para debatir. ¿Estáis en la misma onda?', en: 'Statements to debate. Are you on the same page?' },
    scoring: 'match',
    premium: true,
    rounds: [
      r('a1', 'Las parejas deberían tener contraseñas compartidas', 'Couples should share passwords', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a2', 'Está bien irse a dormir enfadados', 'It is OK to go to bed angry', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a3', 'Un viaje juntos dice más que un año de relación', 'One trip together says more than a year together', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a4', 'Hay que celebrar los "mesiversarios"', 'Monthly anniversaries should be celebrated', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a5', 'Las sorpresas son mejores que los planes', 'Surprises beat plans', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a6', 'Cada uno debe tener sus propios amigos', 'Each person should have their own friends', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a7', 'El que cocina no friega', 'Whoever cooks does not do the dishes', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
      r('a8', 'Ver una serie sin el otro es traición', 'Watching a show without the other is betrayal', ['De acuerdo', 'Agree'], ['En desacuerdo', 'Disagree']),
    ],
  },
];

export const gameById = (id: string) => GAMES.find((g) => g.id === id);

/** Opciones de una ronda: A/B, o en "probable" el id de cada persona, o sí/no en "nunca". */
export function roundChoices(game: Game, round: Round, me: string, partner: string): { value: string; label: L }[] {
  if (game.id === 'probable')
    return [
      { value: me, label: { es: 'Yo', en: 'Me' } },
      { value: partner, label: { es: 'Mi pareja', en: 'My partner' } },
    ];
  if (game.id === 'nunca')
    return [
      { value: 'si', label: { es: '🙋 Yo sí', en: '🙋 I have' } },
      { value: 'no', label: { es: '🙅 Yo nunca', en: '🙅 Never' } },
    ];
  return [
    { value: 'a', label: round.a! },
    { value: 'b', label: round.b! },
  ];
}

/** Cuántas rondas habéis contestado los dos y en cuántas coincidís. */
export function gameScore(game: Game, answers: Record<string, Record<string, string>>, me: string, partner: string) {
  let both = 0;
  let matches = 0;
  let mine = 0;
  for (const round of game.rounds) {
    const a = answers[`${game.id}:${round.id}`];
    if (a?.[me] !== undefined) mine++;
    if (a?.[me] !== undefined && a?.[partner] !== undefined) {
      both++;
      if (a[me] === a[partner]) matches++;
    }
  }
  return { both, matches, mine, total: game.rounds.length };
}
