import type { LocalDate, Timestamp } from '../domain/types';

export function nowTimestamp(now = new Date()): Timestamp {
  return now.toISOString();
}

/** The calendar date in the phone's time zone, YYYY-MM-DD. */
export function localDate(now = new Date()): LocalDate {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function newId(): string {
  return crypto.randomUUID();
}
