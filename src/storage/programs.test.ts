import { beforeEach, describe, expect, it } from 'vitest';
import { FULL, PROTOTYPE } from '../test/programs';
import {
  byRecency,
  deleteProgram,
  findSaved,
  markPlayed,
  parseSavedPrograms,
  savedPrograms,
  saveProgram,
} from './programs';

const day = (date: string) => new Date(`${date}T10:00:00`);

describe('saved programs', () => {
  beforeEach(() => {
    savedPrograms.value = [];
  });

  it('reuses the entry of a program with the same content', () => {
    const id = saveProgram(PROTOTYPE);
    expect(saveProgram({ ...PROTOTYPE })).toBe(id);
    expect(saveProgram(FULL)).not.toBe(id);
    expect(savedPrograms.value).toHaveLength(2);
  });

  it('replaces the program of a given entry', () => {
    const id = saveProgram(PROTOTYPE);
    saveProgram({ ...PROTOTYPE, title: 'Renamed' }, id);
    expect(savedPrograms.value).toHaveLength(1);
    expect(savedPrograms.value[0]?.program.title).toBe('Renamed');
    expect(findSaved(PROTOTYPE)).toBeUndefined();
  });

  it('keeps the first session day', () => {
    markPlayed(PROTOTYPE, day('2026-12-01'));
    const saved = markPlayed(PROTOTYPE, day('2026-12-05'));
    expect(saved.startedOn).toBe('2026-12-01');
    expect(saved.lastPlayedAt).toBe(day('2026-12-05').toISOString());
  });

  it('sorts by last session, then by last change', () => {
    saveProgram(PROTOTYPE, undefined, day('2026-12-01'));
    saveProgram(FULL, undefined, day('2026-12-02'));
    markPlayed(PROTOTYPE, day('2026-12-03'));
    expect([...savedPrograms.value].sort(byRecency).map((s) => s.program.title)).toEqual([
      PROTOTYPE.title,
      FULL.title,
    ]);
  });

  it('deletes an entry', () => {
    const id = saveProgram(PROTOTYPE);
    deleteProgram(id);
    expect(savedPrograms.value).toEqual([]);
  });

  it('drops corrupted entries when loading', () => {
    const good = { id: 'a', program: FULL, createdAt: 'x', updatedAt: 'x' };
    expect(parseSavedPrograms([good, { id: 'b' }, 'junk'])).toEqual([good]);
    expect(parseSavedPrograms('junk')).toEqual([]);
  });
});
