import { signal } from '@preact/signals';
import * as v from 'valibot';
import { persist, readJson } from './local';

/** One session played, finished or stopped early. */
export interface SessionRecord {
  readonly id: string;
  readonly programId: string;
  /** Copy: the program may be deleted later. */
  readonly programTitle: string;
  readonly stage: number;
  /** ISO date-times. */
  readonly startedAt: string;
  readonly endedAt: string;
  /** Pauses excluded. */
  readonly activeSeconds: number;
  /** Reached the end, or stopped early. */
  readonly completed: boolean;
  readonly setsDone: number;
  readonly setsTotal: number;
  /** 0..10, both optional. */
  readonly pain?: number;
  readonly difficulty?: number;
  readonly comment?: string;
}

export type Rating = Pick<SessionRecord, 'pain' | 'difficulty' | 'comment'>;

export const COMMENT_MAX = 500;

const KEY = 'kine-routine:v1:sessions';

const count = v.pipe(v.number(), v.integer(), v.minValue(0));
const scale = v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(10));

export const SessionSchema = v.object({
  id: v.string(),
  programId: v.string(),
  programTitle: v.string(),
  stage: count,
  startedAt: v.pipe(v.string(), v.isoTimestamp()),
  endedAt: v.pipe(v.string(), v.isoTimestamp()),
  activeSeconds: count,
  completed: v.boolean(),
  setsDone: count,
  setsTotal: count,
  pain: v.exactOptional(scale),
  difficulty: v.exactOptional(scale),
  comment: v.exactOptional(v.pipe(v.string(), v.maxLength(COMMENT_MAX))),
});

/** Sessions; an entry that no longer validates is dropped rather than breaking the app. */
export function parseSessions(raw: unknown): SessionRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => {
    const parsed = v.safeParse(SessionSchema, entry);
    return parsed.success ? [parsed.output] : [];
  });
}

/** Newest first. */
export const sessions = signal<SessionRecord[]>(
  typeof localStorage === 'undefined' ? [] : parseSessions(readJson(KEY)),
);

const byStart = (a: SessionRecord, b: SessionRecord) => b.startedAt.localeCompare(a.startedAt);

/** Adds a session, or updates the one with the same id, keeping its rating. */
export function upsertSession(record: SessionRecord) {
  const existing = sessions.value.find((session) => session.id === record.id);
  const others = sessions.value.filter((session) => session !== existing);
  sessions.value = [{ ...existing, ...record }, ...others].sort(byStart);
}

/** Sets the felt pain, difficulty and comment; an absent field is cleared. */
export function rateSession(id: string, rating: Rating) {
  sessions.value = sessions.value.map((session) => {
    if (session.id !== id) return session;
    const { pain, difficulty, comment, ...rest } = session;
    return {
      ...rest,
      ...(rating.pain !== undefined && { pain: rating.pain }),
      ...(rating.difficulty !== undefined && { difficulty: rating.difficulty }),
      ...(rating.comment?.trim() && { comment: rating.comment.trim() }),
    };
  });
}

export function deleteSession(id: string) {
  sessions.value = sessions.value.filter((session) => session.id !== id);
}

export const persistSessions = () => persist(KEY, sessions, parseSessions);

/** Local day (YYYY-MM-DD) of an ISO date-time. */
export const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-CA');
