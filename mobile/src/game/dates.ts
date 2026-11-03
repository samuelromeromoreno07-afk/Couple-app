/**
 * Utilidades de fechas basadas en "claves de día" (YYYY-MM-DD) en hora local.
 * Trabajar con claves de día evita problemas de husos horarios al comparar días.
 */

export type DayKey = string; // 'YYYY-MM-DD'

const pad = (n: number) => String(n).padStart(2, '0');

export function toDayKey(d: Date): DayKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Días naturales de `a` a `b` (positivo si b es posterior). */
export function daysBetween(a: DayKey, b: DayKey): number {
  return Math.round((utc(b) - utc(a)) / 86_400_000);
}

function utc(key: DayKey): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(key: DayKey, n: number): DayKey {
  const d = parseDayKey(key);
  d.setDate(d.getDate() + n);
  return toDayKey(d);
}

export function isValidDayKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const d = parseDayKey(key);
  return toDayKey(d) === key;
}

/** Edad cumplida en `today` para alguien nacido en `birthday`. */
export function ageOn(birthday: DayKey, today: DayKey): number {
  const [by, bm, bd] = birthday.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age--;
  return age;
}

/** Días juntos contando el día en que empezasteis como el día 1. */
export function daysTogether(startedOn: DayKey, today: DayKey): number {
  return Math.max(0, daysBetween(startedOn, today) + 1);
}

/**
 * Próxima ocurrencia anual (cumpleaños, aniversario) a partir de hoy, incluido hoy.
 * Los nacidos un 29 de febrero lo celebran el 28 en años no bisiestos.
 */
export function nextYearly(dateKey: DayKey, today: DayKey): { day: DayKey; inDays: number; years: number } {
  const [oy, om, od] = dateKey.split('-').map(Number);
  const [ty] = today.split('-').map(Number);
  for (const y of [ty, ty + 1]) {
    let d = od;
    if (om === 2 && od === 29 && !isLeap(y)) d = 28;
    const candidate = `${y}-${pad(om)}-${pad(d)}`;
    const diff = daysBetween(today, candidate);
    if (diff >= 0) return { day: candidate, inDays: diff, years: y - oy };
  }
  throw new Error('unreachable');
}

function isLeap(y: number) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** Inicio de la semana ISO (lunes) que contiene `key`. */
export function weekStart(key: DayKey): DayKey {
  const d = parseDayKey(key);
  const dow = (d.getDay() + 6) % 7; // lunes = 0
  return addDays(key, -dow);
}

export function monthKey(key: DayKey): string {
  return key.slice(0, 7);
}
