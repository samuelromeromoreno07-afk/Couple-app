/**
 * Distancia aproximada. Reglas no negociables:
 * - Doble consentimiento y siempre mutua.
 * - Solo se muestra redondeada, nunca un punto en el mapa ni un historial.
 * - Cualquiera puede pausarla sin dar explicaciones.
 */

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Redondeo que se muestra: más grueso cuanto más lejos. */
export function roundKm(km: number): number {
  if (km < 1) return 0;
  if (km < 10) return Math.round(km);
  if (km < 100) return Math.round(km / 5) * 5;
  if (km < 1000) return Math.round(km / 10) * 10;
  return Math.round(km / 100) * 100;
}

/** Coordenadas degradadas (~1 km) antes de salir del móvil. */
export function coarsen(coord: number): number {
  return Math.round(coord * 100) / 100;
}

export type DistanceStatus =
  | { kind: 'off' } // yo no la he activado
  | { kind: 'waiting_partner' } // yo sí, mi pareja todavía no
  | { kind: 'paused' } // alguno de los dos la ha pausado
  | { kind: 'unknown' } // activada pero sin dato todavía
  | { kind: 'near' } // menos de 1 km
  | { kind: 'km'; km: number };

export function distanceStatus(
  d: { consent: Record<string, boolean>; paused: Record<string, boolean>; km: number | null },
  me: string,
  partner: string | null,
): DistanceStatus {
  if (!d.consent[me]) return { kind: 'off' };
  if (!partner || !d.consent[partner]) return { kind: 'waiting_partner' };
  if (d.paused[me] || d.paused[partner]) return { kind: 'paused' };
  if (d.km === null) return { kind: 'unknown' };
  const r = roundKm(d.km);
  return r === 0 ? { kind: 'near' } : { kind: 'km', km: r };
}
