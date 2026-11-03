/**
 * Banco de preguntas inicial, escrito en español (no traducido) y con versión en inglés.
 * En producción se ampliará con lotes generados con IA y revisados antes de publicarse.
 */

export type QuestionCategory = 'diaria' | 'picante' | 'futuro' | 'recuerdos';

export type Question = { id: string; cat: QuestionCategory; es: string; en: string };

export const QUESTIONS: Question[] = [
  // Diarias (gratis)
  { id: 'd01', cat: 'diaria', es: '¿Qué es lo primero que pensaste de mí cuando nos conocimos?', en: 'What was the first thing you thought about me when we met?' },
  { id: 'd02', cat: 'diaria', es: '¿Qué canción te recuerda a nosotros?', en: 'What song reminds you of us?' },
  { id: 'd03', cat: 'diaria', es: 'Si mañana tuviéramos el día libre, ¿qué haríamos?', en: 'If we had tomorrow off, what would we do?' },
  { id: 'd04', cat: 'diaria', es: '¿Qué pequeño gesto mío te alegra el día?', en: 'What small thing I do makes your day?' },
  { id: 'd05', cat: 'diaria', es: '¿Cuál es tu comida favorita para compartir conmigo?', en: 'What is your favorite food to share with me?' },
  { id: 'd06', cat: 'diaria', es: '¿Qué te ha hecho reír hoy?', en: 'What made you laugh today?' },
  { id: 'd07', cat: 'diaria', es: '¿En qué me parezco a tu familia y en qué no?', en: 'How am I like your family, and how am I not?' },
  { id: 'd08', cat: 'diaria', es: '¿Qué serie veríamos juntos un domingo de lluvia?', en: 'What show would we watch together on a rainy Sunday?' },
  { id: 'd09', cat: 'diaria', es: '¿Qué palabra usarías para describir esta semana?', en: 'What word would you use to describe this week?' },
  { id: 'd10', cat: 'diaria', es: '¿Qué es algo que te gustaría que hiciéramos más a menudo?', en: 'What is something you wish we did more often?' },
  { id: 'd11', cat: 'diaria', es: '¿Cuál es tu recuerdo favorito de este mes?', en: 'What is your favorite memory from this month?' },
  { id: 'd12', cat: 'diaria', es: 'Si fuéramos un dúo famoso, ¿cuál seríamos?', en: 'If we were a famous duo, which one would we be?' },
  { id: 'd13', cat: 'diaria', es: '¿Qué manía mía te parece adorable?', en: 'Which of my quirks do you find adorable?' },
  { id: 'd14', cat: 'diaria', es: '¿Qué plan barato y bonito podríamos hacer esta semana?', en: 'What cheap but lovely plan could we do this week?' },
  { id: 'd15', cat: 'diaria', es: '¿Qué te preocupa últimamente y cómo puedo ayudarte?', en: 'What has been on your mind lately and how can I help?' },
  { id: 'd16', cat: 'diaria', es: '¿Qué tres emojis nos describen?', en: 'Which three emojis describe us?' },
  { id: 'd17', cat: 'diaria', es: '¿Qué superpoder elegirías para nuestra relación?', en: 'What superpower would you pick for our relationship?' },
  { id: 'd18', cat: 'diaria', es: '¿Qué te gustaría aprender conmigo?', en: 'What would you like to learn with me?' },
  { id: 'd19', cat: 'diaria', es: '¿Cuál ha sido el mejor regalo que te he hecho?', en: 'What is the best gift I have given you?' },
  { id: 'd20', cat: 'diaria', es: '¿Qué harías si fueras yo durante un día?', en: 'What would you do if you were me for a day?' },
  { id: 'd21', cat: 'diaria', es: '¿Qué olor te recuerda a mí?', en: 'What smell reminds you of me?' },
  { id: 'd22', cat: 'diaria', es: '¿Qué es lo que más echas de menos cuando no estamos juntos?', en: 'What do you miss most when we are apart?' },
  { id: 'd23', cat: 'diaria', es: '¿A qué ciudad te escaparías conmigo este año?', en: 'Which city would you escape to with me this year?' },
  { id: 'd24', cat: 'diaria', es: '¿Qué apodo me pondrías si tuvieras que cambiar el actual?', en: 'What nickname would you give me if you had to change the current one?' },
  { id: 'd25', cat: 'diaria', es: '¿Qué te hace sentir querido o querida de verdad?', en: 'What truly makes you feel loved?' },
  { id: 'd26', cat: 'diaria', es: '¿Cuál es tu plan perfecto de viernes por la noche?', en: 'What is your perfect Friday night?' },
  { id: 'd27', cat: 'diaria', es: '¿Qué foto nuestra pondrías en un cuadro?', en: 'Which photo of us would you frame?' },
  { id: 'd28', cat: 'diaria', es: '¿Qué es algo que nunca te he contado que te gustaría saber de mí?', en: 'What is something you would like to know about me?' },
  { id: 'd29', cat: 'diaria', es: 'Del 1 al 10, ¿cuánto te apetece un abrazo ahora mismo?', en: 'From 1 to 10, how much do you want a hug right now?' },
  { id: 'd30', cat: 'diaria', es: '¿Qué te gustaría celebrar juntos este mes?', en: 'What would you like us to celebrate this month?' },
  { id: 'd31', cat: 'diaria', es: '¿Qué cosa de tu día de hoy me quieres contar?', en: 'What is one thing from today you want to tell me?' },
  { id: 'd32', cat: 'diaria', es: 'Si tuviéramos una mascota de verdad, ¿cómo se llamaría?', en: 'If we had a real pet, what would it be called?' },
  // Picantes (Premium)
  { id: 'p01', cat: 'picante', es: '¿Cuál fue el momento en que más te gusté?', en: 'When did you find me most attractive?' },
  { id: 'p02', cat: 'picante', es: '¿Qué prenda mía te encanta?', en: 'Which piece of my clothing do you love?' },
  { id: 'p03', cat: 'picante', es: 'Describe nuestra cita más romántica en tres palabras.', en: 'Describe our most romantic date in three words.' },
  { id: 'p04', cat: 'picante', es: '¿Qué te gustaría que te susurrara al oído?', en: 'What would you like me to whisper in your ear?' },
  { id: 'p05', cat: 'picante', es: '¿Cuál es tu beso favorito que nos hemos dado?', en: 'What is your favorite kiss we have had?' },
  { id: 'p06', cat: 'picante', es: '¿Qué fantasía de escapada romántica tienes?', en: 'What is your romantic getaway fantasy?' },
  // Futuro (Premium)
  { id: 'f01', cat: 'futuro', es: '¿Dónde te imaginas que viviremos dentro de cinco años?', en: 'Where do you imagine we will live in five years?' },
  { id: 'f02', cat: 'futuro', es: '¿Qué viaje tenemos que hacer sí o sí?', en: 'Which trip do we absolutely have to take?' },
  { id: 'f03', cat: 'futuro', es: '¿Qué tradición te gustaría que tuviéramos?', en: 'What tradition would you like us to have?' },
  { id: 'f04', cat: 'futuro', es: '¿Cómo sería nuestro domingo ideal dentro de diez años?', en: 'What would our ideal Sunday look like in ten years?' },
  { id: 'f05', cat: 'futuro', es: '¿Qué meta podríamos conseguir juntos este año?', en: 'What goal could we achieve together this year?' },
  { id: 'f06', cat: 'futuro', es: '¿Qué te gustaría que nunca cambiara entre nosotros?', en: 'What would you like to never change between us?' },
  // Recuerdos (Premium)
  { id: 'r01', cat: 'recuerdos', es: '¿Recuerdas qué llevaba puesto en nuestra primera cita?', en: 'Do you remember what I wore on our first date?' },
  { id: 'r02', cat: 'recuerdos', es: '¿Cuál fue nuestra primera conversación larga?', en: 'What was our first long conversation about?' },
  { id: 'r03', cat: 'recuerdos', es: '¿Qué momento nuestro volverías a vivir?', en: 'Which moment of ours would you relive?' },
  { id: 'r04', cat: 'recuerdos', es: '¿Cuándo supiste que esto iba en serio?', en: 'When did you know this was serious?' },
  { id: 'r05', cat: 'recuerdos', es: '¿Cuál ha sido nuestra mayor aventura hasta ahora?', en: 'What has been our biggest adventure so far?' },
  { id: 'r06', cat: 'recuerdos', es: '¿Qué mensaje mío guardas en tu memoria?', en: 'Which message from me do you still remember?' },
];

export const CHALLENGES: { id: string; es: string; en: string }[] = [
  { id: 'c01', es: 'Mandaos una foto de lo que estáis viendo ahora mismo.', en: 'Send each other a photo of what you are looking at right now.' },
  { id: 'c02', es: 'Enviad un audio de 10 segundos cantando vuestra canción.', en: 'Send a 10-second voice note singing your song.' },
  { id: 'c03', es: 'Escribid tres cosas que os gustan del otro.', en: 'Write three things you like about each other.' },
  { id: 'c04', es: 'Elegid juntos el plan del próximo finde.', en: 'Choose next weekend’s plan together.' },
  { id: 'c05', es: 'Haced una videollamada sin hablar: solo caras durante 30 segundos.', en: 'Video call without talking: only faces for 30 seconds.' },
  { id: 'c06', es: 'Mandad el meme que mejor describe vuestra semana.', en: 'Send the meme that best describes your week.' },
  { id: 'c07', es: 'Recomendaos una canción que el otro no conozca.', en: 'Recommend each other a song the other does not know.' },
  { id: 'c08', es: 'Dibujad al otro en 60 segundos y enseñadlo.', en: 'Draw each other in 60 seconds and show it.' },
  { id: 'c09', es: 'Contad vuestro mejor recuerdo juntos en un solo mensaje.', en: 'Tell your best memory together in a single message.' },
  { id: 'c10', es: 'Planead una cita sorpresa con menos de 10 €.', en: 'Plan a surprise date for under €10.' },
  { id: 'c11', es: 'Haceos un cumplido que nunca os hayáis dicho.', en: 'Give each other a compliment you have never said.' },
  { id: 'c12', es: 'Mandad una foto vuestra de pequeños.', en: 'Send a photo of yourselves as kids.' },
];

/** Hash estable (FNV-1a) para que los dos móviles elijan lo mismo. */
export function stableHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Pregunta del día: igual para los dos, distinta cada día, sin repetir hasta agotar el ciclo. */
export function questionOfDay(coupleId: string, day: string): Question {
  const pool = QUESTIONS.filter((q) => q.cat === 'diaria');
  const dayIndex = Math.floor(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) / 86_400_000);
  const offset = stableHash(coupleId) % pool.length;
  return pool[(dayIndex + offset) % pool.length];
}

export function challengeOfDay(coupleId: string, day: string) {
  return CHALLENGES[stableHash(`${coupleId}:${day}:reto`) % CHALLENGES.length];
}

export const questionById = (id: string) => QUESTIONS.find((q) => q.id === id);
