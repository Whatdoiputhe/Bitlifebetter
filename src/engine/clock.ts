/** Whole hours since 1 Jan 1900 00:00. No time zones. */
export type Instant = number;
export type TimeUnit = 'year' | 'month' | 'day' | 'hour';

export const HOURS_PER_DAY = 24;
export const HOURS_PER_YEAR = 8766;
const HOUR_MS = 3_600_000;
const EPOCH_MS = Date.UTC(1900, 0, 1);

export interface CalendarDate {
  year: number;
  /** 1-12 */
  month: number;
  day: number;
  hour: number;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toInstant(year: number, month: number, day: number, hour = 0): Instant {
  return (Date.UTC(year, month - 1, day, hour) - EPOCH_MS) / HOUR_MS;
}

export function toDate(at: Instant): CalendarDate {
  const d = new Date(EPOCH_MS + at * HOUR_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours() };
}

export function nextMonthStart(at: Instant): Instant {
  const d = toDate(at);
  return toInstant(d.year, d.month + 1, 1);
}

/** The instant someone born at `bornAt` turns `age`. 29 Feb falls back to 28 Feb. */
export function birthdayAt(bornAt: Instant, age: number): Instant {
  const b = toDate(bornAt);
  const year = b.year + age;
  return toInstant(year, b.month, Math.min(b.day, daysInMonth(year, b.month)), b.hour);
}

/** Completed years of age. */
export function ageAt(bornAt: Instant, at: Instant): number {
  let age = toDate(at).year - toDate(bornAt).year;
  if (birthdayAt(bornAt, age) > at) age -= 1;
  return age;
}

export function addTime(at: Instant, unit: 'month' | 'day' | 'hour', count: number): Instant {
  if (unit === 'hour') return at + count;
  if (unit === 'day') return at + count * HOURS_PER_DAY;
  const d = toDate(at);
  const first = toDate(toInstant(d.year, d.month + count, 1));
  return toInstant(first.year, first.month, Math.min(d.day, daysInMonth(first.year, first.month)), d.hour);
}

export function formatDate(at: Instant): string {
  const d = toDate(at);
  return `${d.day} ${MONTHS[d.month - 1]} ${d.year}`;
}

export function formatMonth(at: Instant): string {
  const d = toDate(at);
  return `${MONTHS[d.month - 1]!.slice(0, 3)} ${d.year}`;
}

export function formatHour(at: Instant): string {
  const h = toDate(at).hour;
  if (h === 0) return 'midnight';
  if (h === 12) return 'noon';
  return h < 12 ? `${h} in the morning` : h < 18 ? `${h - 12} in the afternoon` : `${h - 12} at night`;
}
