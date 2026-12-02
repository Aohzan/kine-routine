import * as v from 'valibot';
import { TAGS } from './tags';
import type { Exercise, ItemSettings, Program } from './types';

/** Bounds shared by the exercise defaults and, later, the decoded links. */
export const LIMITS = {
  seconds: { min: 1, max: 600 },
  reps: { min: 1, max: 100 },
  sets: { min: 1, max: 20 },
  pause: { min: 0, max: 300 },
  tempoPhase: { min: 0, max: 30 },
  title: 80,
  notes: 500,
  itemNote: 200,
  items: 20,
  stages: 6,
  stageLabel: 40,
} as const;

const int = (min: number, max: number) =>
  v.pipe(v.number(), v.integer(), v.minValue(min), v.maxValue(max));

const text = v.pipe(v.string(), v.trim(), v.nonEmpty());
const LocalizedSchema = v.strictObject({ fr: text, en: text });
const SideSchema = v.picklist(['left', 'right']);

const PointSchema = v.tuple([v.pipe(v.number(), v.finite()), v.pipe(v.number(), v.finite())]);
const AnchorSchema = v.union([
  PointSchema,
  v.strictObject({ limb: v.string(), t: v.pipe(v.number(), v.minValue(0), v.maxValue(1)) }),
]);

const LimbSchema = v.strictObject({
  part: v.picklist(['torso', 'leg', 'arm', 'strap', 'band']),
  depth: v.picklist(['near', 'far']),
  points: v.pipe(v.array(PointSchema), v.minLength(2)),
});

const PoseSchema = v.strictObject({
  head: PointSchema,
  limbs: v.record(v.string(), LimbSchema),
});

const PropSchema = v.variant('type', [
  v.strictObject({ type: v.literal('ground') }),
  v.strictObject({ type: v.literal('mat') }),
  v.strictObject({ type: v.literal('wall'), at: PointSchema, size: PointSchema }),
  v.strictObject({ type: v.literal('torsoBlock'), at: PointSchema, size: PointSchema }),
  v.strictObject({ type: v.literal('arrow'), from: PointSchema, to: PointSchema }),
  v.strictObject({ type: v.literal('dot'), at: AnchorSchema, r: v.number() }),
  v.strictObject({ type: v.literal('foot'), at: AnchorSchema, r: v.number() }),
]);

const MuscleSchema = v.pipe(
  v.strictObject({
    limb: v.string(),
    from: v.pipe(v.number(), v.minValue(0), v.maxValue(1)),
    to: v.pipe(v.number(), v.minValue(0), v.maxValue(1)),
    offset: v.exactOptional(v.number()),
    kind: v.picklist(['stretch', 'effort']),
  }),
  v.check((m) => m.from < m.to, 'A muscle mark needs from < to.'),
);

const ViewSchema = v.strictObject({
  kind: v.picklist(['profile', 'top', 'front', 'back']),
  props: v.array(PropSchema),
  start: v.exactOptional(PoseSchema),
  end: PoseSchema,
  muscles: v.pipe(v.array(MuscleSchema), v.minLength(1)),
});

const TempoSchema = v.strictObject({
  up: int(LIMITS.tempoPhase.min, LIMITS.tempoPhase.max),
  top: int(LIMITS.tempoPhase.min, LIMITS.tempoPhase.max),
  down: int(LIMITS.tempoPhase.min, LIMITS.tempoPhase.max),
  bottom: int(LIMITS.tempoPhase.min, LIMITS.tempoPhase.max),
});

const EffortSchema = v.variant('kind', [
  v.strictObject({ kind: v.literal('hold'), seconds: int(LIMITS.seconds.min, LIMITS.seconds.max) }),
  v.strictObject({
    kind: v.literal('reps'),
    reps: int(LIMITS.reps.min, LIMITS.reps.max),
    tempo: v.nullable(TempoSchema),
  }),
]);

const ExtraSchema = v.strictObject({ side: SideSchema, sets: int(1, LIMITS.sets.max) });

const SidePlanSchema = v.variant('kind', [
  v.strictObject({
    kind: v.literal('alternate'),
    first: SideSchema,
    extra: v.exactOptional(ExtraSchema),
  }),
  v.strictObject({
    kind: v.literal('sequential'),
    first: SideSchema,
    extra: v.exactOptional(ExtraSchema),
  }),
  v.strictObject({ kind: v.literal('single'), side: SideSchema }),
]);

export const ItemSettingsSchema = v.strictObject({
  effort: EffortSchema,
  sets: int(LIMITS.sets.min, LIMITS.sets.max),
  sides: v.exactOptional(SidePlanSchema),
  rest: int(LIMITS.pause.min, LIMITS.pause.max),
  setup: int(LIMITS.pause.min, LIMITS.pause.max),
  switchSide: int(LIMITS.pause.min, LIMITS.pause.max),
});

const tagList = <T extends readonly string[]>(values: T, min: number) =>
  v.pipe(v.array(v.picklist(values)), v.minLength(min));

export const ExerciseSchema = v.strictObject({
  id: v.pipe(v.string(), v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'The id must be kebab-case.')),
  aliases: v.exactOptional(v.array(v.string())),
  name: LocalizedSchema,
  target: LocalizedSchema,
  steps: v.pipe(v.array(LocalizedSchema), v.minLength(1)),
  variants: v.exactOptional(v.array(LocalizedSchema)),
  cautions: v.exactOptional(v.array(LocalizedSchema)),
  tags: v.strictObject({
    zone: tagList(TAGS.zone, 1),
    type: tagList(TAGS.type, 1),
    position: tagList(TAGS.position, 1),
    equipment: tagList(TAGS.equipment, 1),
  }),
  unilateral: v.boolean(),
  defaults: ItemSettingsSchema,
  views: v.pipe(v.array(ViewSchema), v.minLength(1), v.maxLength(4)),
});

const StageOverrideSchema = v.strictObject({
  seconds: v.exactOptional(int(LIMITS.seconds.min, LIMITS.seconds.max)),
  reps: v.exactOptional(int(LIMITS.reps.min, LIMITS.reps.max)),
  sets: v.exactOptional(int(LIMITS.sets.min, LIMITS.sets.max)),
});

const ProgramItemSchema = v.strictObject({
  ...ItemSettingsSchema.entries,
  exercise: v.pipe(v.string(), v.nonEmpty(), v.maxLength(80)),
  note: v.exactOptional(v.pipe(v.string(), v.maxLength(LIMITS.itemNote))),
  stages: v.exactOptional(
    v.pipe(v.array(v.nullable(StageOverrideSchema)), v.maxLength(LIMITS.stages)),
  ),
});

const isoDate = v.pipe(v.string(), v.isoDate());

const StageSchema = v.strictObject({
  label: v.exactOptional(v.pipe(v.string(), v.maxLength(LIMITS.stageLabel))),
  start: v.variant('kind', [
    v.strictObject({ kind: v.literal('day'), day: int(1, 3650) }),
    v.strictObject({ kind: v.literal('date'), date: isoDate }),
  ]),
});

export const ProgramSchema = v.pipe(
  v.strictObject({
    title: v.pipe(v.string(), v.trim(), v.nonEmpty(), v.maxLength(LIMITS.title)),
    notes: v.exactOptional(v.pipe(v.string(), v.maxLength(LIMITS.notes))),
    lang: v.exactOptional(v.picklist(['fr', 'en'])),
    items: v.pipe(v.array(ProgramItemSchema), v.minLength(1), v.maxLength(LIMITS.items)),
    stages: v.exactOptional(v.pipe(v.array(StageSchema), v.maxLength(LIMITS.stages))),
    schedule: v.exactOptional(
      v.strictObject({
        days: v.pipe(v.array(v.picklist([0, 1, 2, 3, 4, 5, 6])), v.minLength(1)),
        time: v.exactOptional(v.pipe(v.string(), v.isoTime())),
      }),
    ),
  }),
  v.check(
    (program) =>
      program.items.every((item) => (item.stages?.length ?? 0) <= (program.stages?.length ?? 0)),
    'An item has overrides for a stage that does not exist.',
  ),
);

// Compile-time check: what the schemas accept is a valid domain value.
type Assignable<T extends U, U> = T;
export type ExerciseSchemaMatchesType = Assignable<v.InferOutput<typeof ExerciseSchema>, Exercise>;
export type ItemSettingsSchemaMatchesType = Assignable<
  v.InferOutput<typeof ItemSettingsSchema>,
  ItemSettings
>;
export type ProgramSchemaMatchesType = Assignable<v.InferOutput<typeof ProgramSchema>, Program>;
