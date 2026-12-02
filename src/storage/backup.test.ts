import { beforeEach, describe, expect, it } from 'vitest';
import { FULL, PROTOTYPE } from '../test/programs';
import { BackupError, createBackup, importBackup, mergeById } from './backup';
import { type SessionRecord, sessions } from './history';
import { type SavedProgram, savedPrograms } from './programs';

const program = (id: string, updatedAt: string, title = id): SavedProgram => ({
  id,
  program: { ...PROTOTYPE, title },
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt,
});

const record: SessionRecord = {
  id: 's1',
  programId: 'a',
  programTitle: 'A',
  stage: 0,
  startedAt: '2026-12-01T18:00:00.000Z',
  endedAt: '2026-12-01T18:20:00.000Z',
  activeSeconds: 1100,
  completed: true,
  setsDone: 28,
  setsTotal: 28,
  pain: 3,
};

describe('backup', () => {
  beforeEach(() => {
    savedPrograms.value = [];
    sessions.value = [];
  });

  it('keeps the entry changed last for a shared id', () => {
    const { merged, changed } = mergeById(
      [
        { id: 'a', t: '2' },
        { id: 'b', t: '1' },
      ],
      [
        { id: 'a', t: '1' },
        { id: 'b', t: '3' },
        { id: 'c', t: '1' },
      ],
      (e) => e.t,
    );
    expect(merged).toEqual([
      { id: 'a', t: '2' },
      { id: 'b', t: '3' },
      { id: 'c', t: '1' },
    ]);
    expect(changed).toBe(2);
  });

  it('round-trips an export', () => {
    savedPrograms.value = [program('a', '2026-11-02T10:00:00.000Z')];
    sessions.value = [record];
    const text = JSON.stringify(createBackup());
    savedPrograms.value = [program('b', '2026-11-03T10:00:00.000Z', FULL.title)];
    sessions.value = [];
    expect(importBackup(text)).toEqual({ programs: 1, sessions: 1 });
    expect(savedPrograms.value.map((p) => p.id).sort()).toEqual(['a', 'b']);
    expect(sessions.value).toEqual([record]);
    expect(importBackup(text)).toEqual({ programs: 0, sessions: 0 });
  });

  it('skips invalid entries and rejects other files', () => {
    const text = JSON.stringify({
      app: 'kine-routine',
      version: 1,
      programs: [{ id: 'x' }],
      sessions: [record, { ...record, id: 's2', pain: 11 }],
    });
    expect(importBackup(text)).toEqual({ programs: 0, sessions: 1 });
    expect(() => importBackup('{}')).toThrow(BackupError);
    expect(() => importBackup('not json')).toThrow(BackupError);
  });
});
