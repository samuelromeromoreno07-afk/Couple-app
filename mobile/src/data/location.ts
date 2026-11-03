import * as Location from 'expo-location';

import { coarsen } from '@/game/distance';

import { transport } from './store';

let lastShared = 0;
const MIN_INTERVAL_MS = 30 * 60 * 1000;

/**
 * Envía la posición degradada (~1 km). Solo se llama si la persona ha dado su
 * consentimiento dentro de la app. Primera versión: en primer plano, al abrir
 * la app. Más adelante: cambios significativos de ubicación en segundo plano.
 */
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function shareMyLocation(force = false): Promise<void> {
  if (!force && Date.now() - lastShared < MIN_INTERVAL_MS) return;
  const perm = await Location.getForegroundPermissionsAsync();
  if (perm.status !== 'granted') return;
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
  lastShared = Date.now();
  await transport.shareLocation(coarsen(pos.coords.latitude), coarsen(pos.coords.longitude));
}
