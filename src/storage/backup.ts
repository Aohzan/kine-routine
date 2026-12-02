import * as v from 'valibot';
import { parseSessions, type SessionRecord, sessions } from './history';
import { parseSavedPrograms, type SavedProgram, savedPrograms } from './programs';

/** File of an export: every saved program and session of this browser. */
export interface Backup {
  readonly app: 'kine-routine';
  readonly version: 1;
  readonly exportedAt: string;
  readonly programs: readonly SavedProgram[];
  readonly sessions: readonly SessionRecord[];
}

const BackupSchema = v.object({
  app: v.literal('kine-routine'),
  version: v.literal(1),
  programs: v.array(v.unknown()),
  sessions: v.array(v.unknown()),
});

export const createBackup = (now = new Date()): Backup => ({
  app: 'kine-routine',
  version: 1,
  exportedAt: now.toISOString(),
  programs: savedPrograms.value,
  sessions: sessions.value,
});

export const backupFileName = (now = new Date()) =>
  `kine-routine-${now.toLocaleDateString('en-CA')}.json`;

/**
 * Entries of `current` and `incoming` by id; for an id in both, the one changed
 * last wins. Returns the merged list and the number of entries added or updated.
 */
export function mergeById<T extends { readonly id: string }>(
  current: readonly T[],
  incoming: readonly T[],
  stamp: (entry: T) => string,
): { merged: T[]; changed: number } {
  const byId = new Map(current.map((entry) => [entry.id, entry]));
  let changed = 0;
  for (const entry of incoming) {
    const existing = byId.get(entry.id);
    if (existing && stamp(existing) >= stamp(entry)) continue;
    byId.set(entry.id, entry);
    changed += 1;
  }
  return { merged: [...byId.values()], changed };
}

export class BackupError extends Error {}

/** Merges an export file into the saved data; entries that do not validate are skipped. */
export function importBackup(text: string): { programs: number; sessions: number } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new BackupError('Not JSON');
  }
  const parsed = v.safeParse(BackupSchema, json);
  if (!parsed.success) throw new BackupError('Not a kine-routine export');

  const programs = mergeById(
    savedPrograms.value,
    parseSavedPrograms(parsed.output.programs),
    (p) => (p.lastPlayedAt && p.lastPlayedAt > p.updatedAt ? p.lastPlayedAt : p.updatedAt),
  );
  const records = mergeById(
    sessions.value,
    parseSessions(parsed.output.sessions),
    (s) => s.endedAt,
  );
  savedPrograms.value = programs.merged;
  sessions.value = records.merged.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return { programs: programs.changed, sessions: records.changed };
}

/** Saves the export as a file through the browser download. */
export function downloadBackup(now = new Date()) {
  const blob = new Blob([JSON.stringify(createBackup(now), null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = backupFileName(now);
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
