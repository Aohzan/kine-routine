import { describe, expect, it } from 'vitest';
import type { SessionRecord } from '../../storage/history';
import { dailyRatings, streak } from './stats';

const days = (...list: string[]) => new Set(list);

describe('streak', () => {
  it('counts consecutive days, today not required', () => {
    expect(streak(days('2026-12-01', '2026-12-02', '2026-12-03'), '2026-12-03')).toBe(3);
    expect(streak(days('2026-12-01', '2026-12-02'), '2026-12-03')).toBe(2);
    expect(streak(days('2026-12-01'), '2026-12-03')).toBe(0);
    expect(streak(days('2026-11-30', '2026-12-02'), '2026-12-02')).toBe(1);
    expect(streak(days(), '2026-12-02')).toBe(0);
  });

  it('only counts the scheduled days of the week', () => {
    // 2026-11-30 Monday, 2026-12-02 Wednesday, 2026-12-04 Friday, 2026-12-05 Saturday.
    const mondayWednesdayFriday = [1, 3, 5] as const;
    expect(
      streak(days('2026-11-30', '2026-12-02', '2026-12-04'), '2026-12-05', mondayWednesdayFriday),
    ).toBe(3);
    expect(streak(days('2026-11-30', '2026-12-04'), '2026-12-05', mondayWednesdayFriday)).toBe(1);
  });
});

const session = (startedAt: string, pain?: number, difficulty?: number): SessionRecord => ({
  id: startedAt,
  programId: 'p',
  programTitle: 'P',
  stage: 0,
  startedAt,
  endedAt: startedAt,
  activeSeconds: 600,
  completed: true,
  setsDone: 10,
  setsTotal: 10,
  ...(pain !== undefined && { pain }),
  ...(difficulty !== undefined && { difficulty }),
});

describe('daily ratings', () => {
  it('averages the rated sessions of each day within the range', () => {
    const records = [
      session('2026-12-02T08:00:00', 4, 6),
      session('2026-12-02T18:00:00', 3),
      session('2026-12-01T18:00:00'),
      session('2026-11-30T18:00:00', undefined, 5),
      session('2026-10-01T18:00:00', 9, 9),
    ];
    expect(dailyRatings(records, '2026-11-01', '2026-12-02')).toEqual([
      { day: '2026-11-30', difficulty: 5 },
      { day: '2026-12-02', pain: 3.5, difficulty: 6 },
    ]);
  });
});
