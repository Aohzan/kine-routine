// Link format v1: the program as JSON tuples, optional fields last, trailing
// nulls dropped. Never change it: old links must decode forever. A change goes
// in a v2 module, with a migration from v1.
//
// program  = [title, items, notes?, lang?, stages?, schedule?]
// item     = [exerciseId, effort, sets, rest, setup, switchSide, sides?, note?, overrides?]
// effort   = ["h", seconds] | ["r", reps, up, top, down, bottom] | ["r", reps]   (self-paced)
// sides    = ["a" | "s", first, extraSide?, extraSets?] | ["1", side]           (alternate, sequential, single)
// side     = "l" | "r"
// override = null | [seconds?, reps?, sets?]                                    (one per stage)
// stage    = [day | "YYYY-MM-DD", label?]
// schedule = [weekday bitmask (bit 0 = Sunday), "HH:MM"?]
import type {
  Effort,
  Program,
  ProgramItem,
  Side,
  SidePlan,
  Stage,
  StageOverride,
  Weekday,
} from '../domain/types';

export class FormatError extends Error {}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** Drops trailing null and undefined values. */
function trim(values: (Json | undefined)[]): Json[] {
  const out = values.map((value) => (value === undefined ? null : value));
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}

const sideCode = (side: Side) => (side === 'left' ? 'l' : 'r');

function encodeEffort(effort: Effort): Json {
  if (effort.kind === 'hold') return ['h', effort.seconds];
  const { tempo } = effort;
  return tempo
    ? ['r', effort.reps, tempo.up, tempo.top, tempo.down, tempo.bottom]
    : ['r', effort.reps];
}

function encodeSides(sides: SidePlan): Json {
  if (sides.kind === 'single') return ['1', sideCode(sides.side)];
  return trim([
    sides.kind === 'alternate' ? 'a' : 's',
    sideCode(sides.first),
    sides.extra && sideCode(sides.extra.side),
    sides.extra?.sets,
  ]);
}

const encodeOverride = (override: StageOverride | null): Json =>
  override ? trim([override.seconds, override.reps, override.sets]) : null;

function encodeItem(item: ProgramItem): Json {
  return trim([
    item.exercise,
    encodeEffort(item.effort),
    item.sets,
    item.rest,
    item.setup,
    item.switchSide,
    item.sides && encodeSides(item.sides),
    item.note,
    item.stages?.map(encodeOverride),
  ]);
}

const encodeStage = (stage: Stage): Json =>
  trim([stage.start.kind === 'day' ? stage.start.day : stage.start.date, stage.label]);

export function encodeV1(program: Program): Json {
  return trim([
    program.title,
    program.items.map(encodeItem),
    program.notes,
    program.lang,
    program.stages?.map(encodeStage),
    program.schedule &&
      trim([
        program.schedule.days.reduce<number>((mask, day) => mask | (1 << day), 0),
        program.schedule.time,
      ]),
  ]);
}

// ---------- Decoding: shapes only, the values are checked by ProgramSchema ----------

function fail(what: string): never {
  throw new FormatError(`Unexpected ${what}`);
}

const isNullish = (value: Json | undefined): value is null | undefined =>
  value === null || value === undefined;

function array(value: Json | undefined, what: string): Json[] {
  return Array.isArray(value) ? value : fail(what);
}

function num(value: Json | undefined, what: string): number {
  return typeof value === 'number' ? value : fail(what);
}

function str(value: Json | undefined, what: string): string {
  return typeof value === 'string' ? value : fail(what);
}

function optional<T>(value: Json | undefined, read: (value: Json) => T): T | undefined {
  return isNullish(value) ? undefined : read(value);
}

function side(value: Json | undefined): Side {
  if (value === 'l') return 'left';
  if (value === 'r') return 'right';
  return fail('side');
}

function decodeEffort(value: Json | undefined): Effort {
  const [kind, ...rest] = array(value, 'effort');
  if (kind === 'h') return { kind: 'hold', seconds: num(rest[0], 'seconds') };
  if (kind !== 'r') fail('effort kind');
  const reps = num(rest[0], 'reps');
  if (rest.length === 1) return { kind: 'reps', reps, tempo: null };
  return {
    kind: 'reps',
    reps,
    tempo: {
      up: num(rest[1], 'tempo'),
      top: num(rest[2], 'tempo'),
      down: num(rest[3], 'tempo'),
      bottom: num(rest[4], 'tempo'),
    },
  };
}

function decodeSides(value: Json): SidePlan {
  const [kind, first, extraSide, extraSets] = array(value, 'sides');
  if (kind === '1') return { kind: 'single', side: side(first) };
  if (kind !== 'a' && kind !== 's') fail('sides kind');
  const extra = isNullish(extraSide)
    ? undefined
    : { side: side(extraSide), sets: num(extraSets, 'extra sets') };
  return {
    kind: kind === 'a' ? 'alternate' : 'sequential',
    first: side(first),
    ...(extra && { extra }),
  };
}

function decodeOverride(value: Json): StageOverride | null {
  if (value === null) return null;
  const [seconds, reps, sets] = array(value, 'stage override');
  return {
    ...(!isNullish(seconds) && { seconds: num(seconds, 'seconds') }),
    ...(!isNullish(reps) && { reps: num(reps, 'reps') }),
    ...(!isNullish(sets) && { sets: num(sets, 'sets') }),
  };
}

function decodeItem(value: Json): ProgramItem {
  const [exercise, effort, sets, rest, setup, switchSide, sides, note, overrides] = array(
    value,
    'item',
  );
  const decodedSides = optional(sides, decodeSides);
  const decodedNote = optional(note, (n) => str(n, 'note'));
  const decodedStages = optional(overrides, (o) => array(o, 'overrides').map(decodeOverride));
  return {
    exercise: str(exercise, 'exercise'),
    effort: decodeEffort(effort),
    sets: num(sets, 'sets'),
    rest: num(rest, 'rest'),
    setup: num(setup, 'setup'),
    switchSide: num(switchSide, 'switchSide'),
    ...(decodedSides && { sides: decodedSides }),
    ...(decodedNote !== undefined && { note: decodedNote }),
    ...(decodedStages && { stages: decodedStages }),
  };
}

function decodeStage(value: Json): Stage {
  const [start, label] = array(value, 'stage');
  const decodedLabel = optional(label, (l) => str(l, 'stage label'));
  return {
    start:
      typeof start === 'number'
        ? { kind: 'day', day: start }
        : { kind: 'date', date: str(start, 'stage start') },
    ...(decodedLabel !== undefined && { label: decodedLabel }),
  };
}

function decodeSchedule(value: Json): Program['schedule'] {
  const [mask, time] = array(value, 'schedule');
  const bits = num(mask, 'weekdays');
  const days = ([0, 1, 2, 3, 4, 5, 6] as const).filter((day: Weekday) => bits & (1 << day));
  const decodedTime = optional(time, (t) => str(t, 'time'));
  return { days, ...(decodedTime !== undefined && { time: decodedTime }) };
}

/** Program from v1 tuples; throws FormatError when the shape is wrong. */
export function decodeV1(value: Json): Program {
  const [title, items, notes, lang, stages, schedule] = array(value, 'program');
  const decodedNotes = optional(notes, (n) => str(n, 'notes'));
  const decodedLang = optional(lang, (l) => (l === 'fr' || l === 'en' ? l : fail('language')));
  const decodedStages = optional(stages, (s) => array(s, 'stages').map(decodeStage));
  const decodedSchedule = optional(schedule, decodeSchedule);
  return {
    title: str(title, 'title'),
    items: array(items, 'items').map(decodeItem),
    ...(decodedNotes !== undefined && { notes: decodedNotes }),
    ...(decodedLang && { lang: decodedLang }),
    ...(decodedStages && { stages: decodedStages }),
    ...(decodedSchedule && { schedule: decodedSchedule }),
  };
}

export type { Json };
