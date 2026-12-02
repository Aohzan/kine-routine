import { beforeEach, describe, expect, it } from 'vitest';
import { rateSession, type SessionRecord, sessions, upsertSession } from './history';

const record = (id: string, startedAt: string): SessionRecord => ({
  id,
  programId: 'p',
  programTitle: 'P',
  stage: 0,
  startedAt,
  endedAt: startedAt,
  activeSeconds: 60,
  completed: false,
  setsDone: 1,
  setsTotal: 4,
});

describe('session history', () => {
  beforeEach(() => {
    sessions.value = [];
  });

  it('keeps the newest first', () => {
    upsertSession(record('a', '2026-12-01T10:00:00.000Z'));
    upsertSession(record('b', '2026-12-02T10:00:00.000Z'));
    upsertSession(record('c', '2026-11-30T10:00:00.000Z'));
    expect(sessions.value.map((s) => s.id)).toEqual(['b', 'a', 'c']);
  });

  it('keeps the rating when the session is saved again', () => {
    upsertSession(record('a', '2026-12-01T10:00:00.000Z'));
    rateSession('a', { pain: 2, comment: '  ok  ' });
    upsertSession({ ...record('a', '2026-12-01T10:00:00.000Z'), setsDone: 4, completed: true });
    expect(sessions.value[0]).toMatchObject({ pain: 2, comment: 'ok', setsDone: 4 });
    rateSession('a', { difficulty: 5 });
    expect(sessions.value[0]).not.toHaveProperty('pain');
    expect(sessions.value[0]?.difficulty).toBe(5);
  });
});
