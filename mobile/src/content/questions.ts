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
  // Ampliación (noviembre 2026)
  { id: 'd33', cat: 'diaria', es: '¿Qué es lo que más te gusta de cómo nos reconciliamos?', en: 'What do you like most about how we make up?' },
  { id: 'd34', cat: 'diaria', es: '¿Qué hábito mío te gustaría copiar?', en: 'Which habit of mine would you like to copy?' },
  { id: 'd35', cat: 'diaria', es: '¿Cuál es tu momento favorito del día conmigo?', en: 'What is your favorite moment of the day with me?' },
  { id: 'd36', cat: 'diaria', es: '¿Qué te gustaría que te dijera más a menudo?', en: 'What would you like me to tell you more often?' },
  { id: 'd37', cat: 'diaria', es: '¿Qué película describiría nuestra relación?', en: 'Which movie would describe our relationship?' },
  { id: 'd38', cat: 'diaria', es: '¿Qué plato te gustaría que cocináramos juntos?', en: 'Which dish would you like us to cook together?' },
  { id: 'd39', cat: 'diaria', es: '¿Qué te hace sentir orgulloso u orgullosa de nosotros?', en: 'What makes you proud of us?' },
  { id: 'd40', cat: 'diaria', es: '¿Qué es lo más bonito que alguien te ha dicho de mí?', en: 'What is the nicest thing someone has said about me?' },
  { id: 'd41', cat: 'diaria', es: 'Si tuviéramos que mudarnos mañana, ¿a dónde iríamos?', en: 'If we had to move tomorrow, where would we go?' },
  { id: 'd42', cat: 'diaria', es: '¿Qué canción pondrías para despertarme?', en: 'What song would you play to wake me up?' },
  { id: 'd43', cat: 'diaria', es: '¿Qué cosa pequeña te recuerda a mí durante el día?', en: 'What little thing reminds you of me during the day?' },
  { id: 'd44', cat: 'diaria', es: '¿Cuál es tu forma favorita de pasar un domingo juntos?', en: 'What is your favorite way to spend a Sunday together?' },
  { id: 'd45', cat: 'diaria', es: '¿Qué te gustaría que hiciéramos el próximo mes?', en: 'What would you like us to do next month?' },
  { id: 'd46', cat: 'diaria', es: '¿Qué te ha costado más de estar en pareja?', en: 'What has been the hardest part of being in a relationship?' },
  { id: 'd47', cat: 'diaria', es: '¿Qué aprendiste de nuestra última discusión?', en: 'What did you learn from our last argument?' },
  { id: 'd48', cat: 'diaria', es: '¿Qué regalo te haría ilusión ahora mismo?', en: 'What gift would make you happy right now?' },
  { id: 'd49', cat: 'diaria', es: '¿Qué parte de tu infancia te gustaría enseñarme?', en: 'Which part of your childhood would you like to show me?' },
  { id: 'd50', cat: 'diaria', es: '¿Qué es algo que siempre quisiste probar y nunca has hecho?', en: 'What have you always wanted to try but never did?' },
  { id: 'd51', cat: 'diaria', es: '¿Cuál es tu lugar favorito para estar conmigo?', en: 'What is your favorite place to be with me?' },
  { id: 'd52', cat: 'diaria', es: '¿Qué frase mía repites sin darte cuenta?', en: 'Which phrase of mine do you repeat without noticing?' },
  { id: 'd53', cat: 'diaria', es: '¿Qué te gustaría celebrar aunque sea pequeño?', en: 'What would you like to celebrate even if it is small?' },
  { id: 'd54', cat: 'diaria', es: '¿Qué personaje de ficción se parece a mí?', en: 'Which fictional character is like me?' },
  { id: 'd55', cat: 'diaria', es: '¿Qué te tranquiliza cuando estás nervioso o nerviosa?', en: 'What calms you down when you are nervous?' },
  { id: 'd56', cat: 'diaria', es: '¿Qué día nuestro repetirías tal cual?', en: 'Which day of ours would you repeat exactly as it was?' },
  { id: 'd57', cat: 'diaria', es: '¿Qué te gustaría que nuestra mascota supiera hacer?', en: 'What would you like our pet to be able to do?' },
  { id: 'd58', cat: 'diaria', es: '¿Qué meta tuya puedo ayudarte a cumplir?', en: 'Which of your goals can I help you reach?' },
  { id: 'd59', cat: 'diaria', es: '¿Qué es lo más espontáneo que hemos hecho?', en: 'What is the most spontaneous thing we have done?' },
  { id: 'd60', cat: 'diaria', es: '¿Qué echarías de menos de mí si me fuera un mes de viaje?', en: 'What would you miss about me if I went away for a month?' },
  { id: 'd61', cat: 'diaria', es: '¿Cómo sería nuestra casa ideal?', en: 'What would our ideal home look like?' },
  { id: 'd62', cat: 'diaria', es: '¿Qué te gustaría preguntarme que nunca te has atrevido?', en: 'What would you like to ask me that you never dared to?' },
  { id: 'p07', cat: 'picante', es: '¿Qué es lo primero que te fijas de mí cuando entro en una habitación?', en: 'What is the first thing you notice about me when I walk in?' },
  { id: 'p08', cat: 'picante', es: '¿Qué mensaje mío te ha puesto más nervioso o nerviosa?', en: 'Which message from me made you most nervous?' },
  { id: 'p09', cat: 'picante', es: '¿Dónde te gustaría que nos diéramos un beso inolvidable?', en: 'Where would you like us to share an unforgettable kiss?' },
  { id: 'p10', cat: 'picante', es: '¿Qué canción pondrías para una noche romántica?', en: 'What song would you play for a romantic night?' },
  { id: 'p11', cat: 'picante', es: '¿Qué gesto mío te desarma por completo?', en: 'Which of my gestures completely disarms you?' },
  { id: 'p12', cat: 'picante', es: '¿Cómo sería tu cita perfecta sin límite de presupuesto?', en: 'What would your perfect date be with no budget limit?' },
  { id: 'f07', cat: 'futuro', es: '¿Qué te gustaría que hiciéramos cuando tengamos 70 años?', en: 'What would you like us to do when we are 70?' },
  { id: 'f08', cat: 'futuro', es: '¿Qué ciudad te gustaría que conociéramos antes de cinco años?', en: 'Which city would you like us to visit within five years?' },
  { id: 'f09', cat: 'futuro', es: '¿Qué proyecto podríamos empezar juntos?', en: 'What project could we start together?' },
  { id: 'f10', cat: 'futuro', es: '¿Cómo te imaginas nuestras vacaciones del año que viene?', en: 'How do you imagine our holidays next year?' },
  { id: 'f11', cat: 'futuro', es: '¿Qué te gustaría que celebráramos cada año?', en: 'What would you like us to celebrate every year?' },
  { id: 'f12', cat: 'futuro', es: '¿Qué miedo sobre el futuro te gustaría compartir conmigo?', en: 'What fear about the future would you like to share with me?' },
  { id: 'r07', cat: 'recuerdos', es: '¿Cuál fue el primer mensaje que te mandé?', en: 'What was the first message I sent you?' },
  { id: 'r08', cat: 'recuerdos', es: '¿Qué canción sonaba en uno de nuestros mejores días?', en: 'What song was playing on one of our best days?' },
  { id: 'r09', cat: 'recuerdos', es: '¿Qué foto nuestra te trae el mejor recuerdo?', en: 'Which photo of us brings back the best memory?' },
  { id: 'r10', cat: 'recuerdos', es: '¿Cuál fue la primera vez que nos reímos sin parar?', en: 'When was the first time we laughed non-stop?' },
  { id: 'r11', cat: 'recuerdos', es: '¿Qué regalo mío guardas con más cariño?', en: 'Which gift from me do you treasure most?' },
  { id: 'r12', cat: 'recuerdos', es: '¿Qué día pensaste: con esta persona quiero estar?', en: 'Which day did you think: this is who I want to be with?' },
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
