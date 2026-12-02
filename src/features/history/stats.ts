import type { Weekday } from '../../domain/types';
import { addDays } from '../../engine/progression';
import { dayOf, type SessionRecord } from '../../storage/history';

const weekdayOf = (day: string) => new Date(`${day}T12:00:00`).getDay() as Weekday;

/** Days to look back at most: a streak is not counted beyond ten years. */
const MAX_DAYS = 3660;

/**
 * Consecutive days with a session, ending today or yesterday: today without a
 * session yet does not break the streak. With `weekdays`, only those days of
 * the week count (the schedule of a program); the others neither count nor break.
 */
export function streak(days: ReadonlySet<string>, today: string, weekdays?: readonly Weekday[]) {
  const counts = (day: string) => !weekdays || weekdays.includes(weekdayOf(day));
  let day = days.has(today) ? today : addDays(today, -1);
  let total = 0;
  for (let i = 0; i < MAX_DAYS; i++, day = addDays(day, -1)) {
    if (!counts(day)) continue;
    if (!days.has(day)) break;
    total += 1;
  }
  return total;
}

export const sessionDays = (records: readonly SessionRecord[]) =>
  new Set(records.map((record) => dayOf(record.startedAt)));

export interface DailyRating {
  readonly day: string;
  /** Average of the rated sessions of the day, one decimal. */
  readonly pain?: number;
  readonly difficulty?: number;
}

const average = (values: number[]) =>
  values.length === 0
    ? undefined
    : Math.round((10 * values.reduce((sum, value) => sum + value, 0)) / values.length) / 10;

/** Days from `from` to `to` (included) with at least one rating, oldest first. */
export function dailyRatings(
  records: readonly SessionRecord[],
  from: string,
  to: string,
): DailyRating[] {
  const byDay = new Map<string, { pain: number[]; difficulty: number[] }>();
  for (const record of records) {
    const day = dayOf(record.startedAt);
    if (day < from || day > to) continue;
    const entry = byDay.get(day) ?? { pain: [], difficulty: [] };
    if (record.pain !== undefined) entry.pain.push(record.pain);
    if (record.difficulty !== undefined) entry.difficulty.push(record.difficulty);
    byDay.set(day, entry);
  }
  return [...byDay]
    .flatMap(([day, values]) => {
      const pain = average(values.pain);
      const difficulty = average(values.difficulty);
      if (pain === undefined && difficulty === undefined) return [];
      return [
        {
          day,
          ...(pain !== undefined && { pain }),
          ...(difficulty !== undefined && { difficulty }),
        },
      ];
    })
    .sort((a, b) => a.day.localeCompare(b.day));
}
