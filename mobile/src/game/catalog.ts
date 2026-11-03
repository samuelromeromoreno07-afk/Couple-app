/**
 * Objetos del hogar. Los emojis son provisionales hasta tener las ilustraciones
 * propias (2D, trazo redondeado, textura de papel).
 */

import type { AccessorySlot } from './types';

export type ZoneId = 'habitacion' | 'terraza' | 'jardin';

export type Item = {
  id: string;
  emoji: string;
  name: { es: string; en: string };
  price: number;
  /** Zona del hogar, o 'mascota' para accesorios que se pone la mascota. */
  zone: ZoneId | 'mascota';
  slot?: AccessorySlot;
  premium?: boolean;
  /** Objetos que no se compran: se consiguen con hitos de racha. */
  reward?: boolean;
};

export const ZONES: { id: ZoneId; emoji: string; name: { es: string; en: string }; minLevel: number; slots: number }[] = [
  { id: 'habitacion', emoji: '🛋️', name: { es: 'Habitación', en: 'Bedroom' }, minLevel: 1, slots: 6 },
  { id: 'terraza', emoji: '🌇', name: { es: 'Terraza', en: 'Terrace' }, minLevel: 3, slots: 6 },
  { id: 'jardin', emoji: '🌳', name: { es: 'Jardín', en: 'Garden' }, minLevel: 5, slots: 6 },
];

export const ITEMS: Item[] = [
  // Habitación
  { id: 'cojin', emoji: '🛋️', name: { es: 'Sofá blandito', en: 'Comfy sofa' }, price: 20, zone: 'habitacion' },
  { id: 'lampara', emoji: '🪔', name: { es: 'Lámpara cálida', en: 'Warm lamp' }, price: 15, zone: 'habitacion' },
  { id: 'planta', emoji: '🪴', name: { es: 'Planta', en: 'Plant' }, price: 12, zone: 'habitacion' },
  { id: 'marco', emoji: '🖼️', name: { es: 'Marco con foto', en: 'Photo frame' }, price: 25, zone: 'habitacion' },
  { id: 'libros', emoji: '📚', name: { es: 'Libros', en: 'Books' }, price: 18, zone: 'habitacion' },
  { id: 'vinilo', emoji: '📀', name: { es: 'Tocadiscos', en: 'Record player' }, price: 40, zone: 'habitacion' },
  { id: 'velas', emoji: '🕯️', name: { es: 'Velas', en: 'Candles' }, price: 10, zone: 'habitacion' },
  { id: 'gato_peluche', emoji: '🧸', name: { es: 'Peluche', en: 'Teddy' }, price: 22, zone: 'habitacion' },
  { id: 'piano', emoji: '🎹', name: { es: 'Piano', en: 'Piano' }, price: 90, zone: 'habitacion', premium: true },
  // Terraza
  { id: 'hamaca', emoji: '🪢', name: { es: 'Hamaca', en: 'Hammock' }, price: 35, zone: 'terraza' },
  { id: 'luces', emoji: '✨', name: { es: 'Guirnalda de luces', en: 'Fairy lights' }, price: 20, zone: 'terraza' },
  { id: 'cafe', emoji: '☕', name: { es: 'Mesa de café', en: 'Coffee table' }, price: 25, zone: 'terraza' },
  { id: 'telescopio', emoji: '🔭', name: { es: 'Telescopio', en: 'Telescope' }, price: 60, zone: 'terraza' },
  { id: 'farolillo', emoji: '🏮', name: { es: 'Farolillo', en: 'Lantern' }, price: 15, zone: 'terraza' },
  // Jardín
  { id: 'arbol', emoji: '🌳', name: { es: 'Árbol', en: 'Tree' }, price: 40, zone: 'jardin' },
  { id: 'flores', emoji: '🌷', name: { es: 'Tulipanes', en: 'Tulips' }, price: 15, zone: 'jardin' },
  { id: 'columpio', emoji: '🎠', name: { es: 'Columpio', en: 'Swing' }, price: 50, zone: 'jardin' },
  { id: 'fuente', emoji: '⛲', name: { es: 'Fuente', en: 'Fountain' }, price: 80, zone: 'jardin', premium: true },
  { id: 'girasol', emoji: '🌻', name: { es: 'Girasoles', en: 'Sunflowers' }, price: 15, zone: 'jardin' },
  // Accesorios de la mascota
  { id: 'chistera', emoji: '🎩', name: { es: 'Chistera', en: 'Top hat' }, price: 20, zone: 'mascota', slot: 'cabeza' },
  { id: 'lazo', emoji: '🎀', name: { es: 'Lazo', en: 'Bow' }, price: 15, zone: 'mascota', slot: 'cabeza' },
  { id: 'sombrero', emoji: '👒', name: { es: 'Sombrero de paja', en: 'Straw hat' }, price: 30, zone: 'mascota', slot: 'cabeza' },
  { id: 'corona_flores', emoji: '🌼', name: { es: 'Corona de flores', en: 'Flower crown' }, price: 25, zone: 'mascota', slot: 'cabeza' },
  { id: 'gorro_fiesta', emoji: '🥳', name: { es: 'Gorro de fiesta', en: 'Party hat' }, price: 35, zone: 'mascota', slot: 'cabeza', premium: true },
  { id: 'gafas_sol', emoji: '🕶️', name: { es: 'Gafas de sol', en: 'Sunglasses' }, price: 25, zone: 'mascota', slot: 'cara' },
  { id: 'gafas', emoji: '👓', name: { es: 'Gafas de leer', en: 'Reading glasses' }, price: 20, zone: 'mascota', slot: 'cara' },
  { id: 'bufanda', emoji: '🧣', name: { es: 'Bufanda', en: 'Scarf' }, price: 20, zone: 'mascota', slot: 'cuello' },
  { id: 'pajarita', emoji: '🎗️', name: { es: 'Pajarita', en: 'Bow tie' }, price: 18, zone: 'mascota', slot: 'cuello' },
  { id: 'collar_corazon', emoji: '💝', name: { es: 'Colgante de corazón', en: 'Heart pendant' }, price: 40, zone: 'mascota', slot: 'cuello', premium: true },
  // Hitos de racha
  { id: 'trofeo_7', emoji: '🥉', name: { es: 'Una semana juntos', en: 'One week streak' }, price: 0, zone: 'habitacion', reward: true },
  { id: 'trofeo_30', emoji: '🥈', name: { es: 'Un mes de racha', en: 'One month streak' }, price: 0, zone: 'habitacion', reward: true },
  { id: 'trofeo_100', emoji: '🥇', name: { es: '100 días de racha', en: '100 day streak' }, price: 0, zone: 'habitacion', reward: true },
  { id: 'trofeo_365', emoji: '🏆', name: { es: 'Un año de racha', en: 'One year streak' }, price: 0, zone: 'habitacion', reward: true },
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

export function slotId(zone: ZoneId, index: number) {
  return `${zone}.${index}`;
}
