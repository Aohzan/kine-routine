import { effect, signal } from '@preact/signals';
import * as v from 'valibot';
import { encodeV1 } from '../codec/v1';
import { ProgramSchema } from '../domain/schemas';
import type { Program } from '../domain/types';
import { readJson, writeJson } from './local';

export interface SavedProgram {
  readonly id: string;
  readonly program: Program;
  /** ISO date-times. */
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly lastPlayedAt?: string;
  /** YYYY-MM-DD of the first session: origin of the relative stages. */
  readonly startedOn?: string;
}

const KEY = 'kine-routine:v1:programs';

const SavedProgramSchema = v.object({
  id: v.string(),
  program: ProgramSchema,
  createdAt: v.string(),
  updatedAt: v.string(),
  lastPlayedAt: v.exactOptional(v.string()),
  startedOn: v.exactOptional(v.pipe(v.string(), v.isoDate())),
});

/** Saved programs; an entry that no longer validates is dropped rather than breaking the app. */
export function parseSavedPrograms(raw: unknown): SavedProgram[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => {
    const parsed = v.safeParse(SavedProgramSchema, entry);
    return parsed.success ? [parsed.output] : [];
  });
}

export const savedPrograms = signal<SavedProgram[]>(
  typeof localStorage === 'undefined' ? [] : parseSavedPrograms(readJson(KEY)),
);

/** Same content, same fingerprint: used to find the saved copy of a program opened from a link. */
export const fingerprint = (program: Program) => JSON.stringify(encodeV1(program));

export function findSaved(program: Program): SavedProgram | undefined {
  const print = fingerprint(program);
  return savedPrograms.value.find((saved) => fingerprint(saved.program) === print);
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

/**
 * Saves a program: replaces the entry `id` when given, else reuses the entry
 * with the same content, else adds one. Returns the id of the entry.
 */
export function saveProgram(program: Program, id?: string, now = new Date()): string {
  const stamp = now.toISOString();
  const existing = id ? savedPrograms.value.find((saved) => saved.id === id) : findSaved(program);
  if (existing) {
    savedPrograms.value = savedPrograms.value.map((saved) =>
      saved.id === existing.id ? { ...saved, program, updatedAt: stamp } : saved,
    );
    return existing.id;
  }
  const entry: SavedProgram = { id: newId(), program, createdAt: stamp, updatedAt: stamp };
  savedPrograms.value = [entry, ...savedPrograms.value];
  return entry.id;
}

/** Records a session start: saves the program if needed, sets the first session day. */
export function markPlayed(program: Program, now = new Date()): SavedProgram {
  const id = saveProgram(program, undefined, now);
  const day = now.toLocaleDateString('en-CA');
  let updated: SavedProgram | undefined;
  savedPrograms.value = savedPrograms.value.map((saved) => {
    if (saved.id !== id) return saved;
    updated = { ...saved, lastPlayedAt: now.toISOString(), startedOn: saved.startedOn ?? day };
    return updated;
  });
  return updated as SavedProgram;
}

export function deleteProgram(id: string) {
  savedPrograms.value = savedPrograms.value.filter((saved) => saved.id !== id);
}

/** Most recently played or edited first. */
export const byRecency = (a: SavedProgram, b: SavedProgram) =>
  (b.lastPlayedAt ?? b.updatedAt).localeCompare(a.lastPlayedAt ?? a.updatedAt);

/** Saves the list on every change, and follows the changes made in other tabs. */
export function persistPrograms() {
  let fromOtherTab = false;
  const stop = effect(() => {
    const value = savedPrograms.value;
    if (!fromOtherTab) writeJson(KEY, value);
  });
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    fromOtherTab = true;
    savedPrograms.value = parseSavedPrograms(readJson(KEY));
    fromOtherTab = false;
  };
  window.addEventListener('storage', onStorage);
  return () => {
    stop();
    window.removeEventListener('storage', onStorage);
  };
}
