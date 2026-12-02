import type { Tags } from './tags';

export type Locale = 'fr' | 'en';
/** A text in every supported language: a missing translation is a type error. */
export type Localized = Readonly<Record<Locale, string>>;
export type Side = 'left' | 'right';

// ---------- Figures ----------

/** Coordinates in the 240 x 160 viewBox of every figure. */
export type Point = readonly [x: number, y: number];
export type LimbPart = 'torso' | 'leg' | 'arm' | 'strap' | 'band';

export interface Limb {
  /** Stroke width and drawing order. */
  readonly part: LimbPart;
  /** Near side in full ink, far side in grey. */
  readonly depth: 'near' | 'far';
  /** Joints, from the body outwards; a dot marks every joint but the last. */
  readonly points: readonly Point[];
}

/** Limbs are keyed ("torso", "legNear"…) so that two poses can be interpolated. */
export interface Pose {
  readonly head: Point;
  readonly limbs: Readonly<Record<string, Limb>>;
}

/** A position on the figure: absolute, or a fraction (0..1) along a limb, which follows the limb when it moves. */
export type Anchor = Point | { readonly limb: string; readonly t: number };

/** Highlighted muscle, drawn in red along a limb. */
export interface MuscleMark {
  readonly limb: string;
  readonly from: number;
  readonly to: number;
  /** Shift perpendicular to the limb, positive on the right of its direction. */
  readonly offset?: number;
  /** Stretched (stretch) or working (strength) muscle: only the caption changes. */
  readonly kind: 'stretch' | 'effort';
}

export type Prop =
  | { readonly type: 'ground' }
  | { readonly type: 'mat' }
  | { readonly type: 'wall'; readonly at: Point; readonly size: Point }
  | { readonly type: 'torsoBlock'; readonly at: Point; readonly size: Point }
  | { readonly type: 'arrow'; readonly from: Point; readonly to: Point }
  | { readonly type: 'dot'; readonly at: Anchor; readonly r: number }
  | { readonly type: 'foot'; readonly at: Anchor; readonly r: number };

export type ViewKind = 'profile' | 'top' | 'front' | 'back';

export interface View {
  readonly kind: ViewKind;
  readonly props: readonly Prop[];
  /** Starting position of the movement; omitted for a static figure. */
  readonly start?: Pose;
  /** The position held, or the end of the movement. */
  readonly end: Pose;
  readonly muscles: readonly MuscleMark[];
}

// ---------- Program settings ----------

/** Seconds of each phase of a repetition, e.g. 2 s up, 0 s at the top, 2 s down, 0 s at the bottom. */
export interface Tempo {
  readonly up: number;
  readonly top: number;
  readonly down: number;
  readonly bottom: number;
}

export type Effort =
  | { readonly kind: 'hold'; readonly seconds: number }
  /** tempo null: self-paced, the user confirms the set. */
  | { readonly kind: 'reps'; readonly reps: number; readonly tempo: Tempo | null };

export interface ExtraSets {
  readonly side: Side;
  readonly sets: number;
}

export type SidePlan =
  | { readonly kind: 'alternate'; readonly first: Side; readonly extra?: ExtraSets }
  | { readonly kind: 'sequential'; readonly first: Side; readonly extra?: ExtraSets }
  | { readonly kind: 'single'; readonly side: Side };

export interface ItemSettings {
  readonly effort: Effort;
  /** Sets per side for a unilateral exercise. */
  readonly sets: number;
  /** Required for a unilateral exercise, absent otherwise. */
  readonly sides?: SidePlan;
  /** Seconds between two sets on the same side. */
  readonly rest: number;
  /** Seconds to get in position before the first set. */
  readonly setup: number;
  /** Seconds to change side. */
  readonly switchSide: number;
}

// ---------- Exercises ----------

export interface Exercise {
  /** kebab-case, equal to the file name; never changes once published. */
  readonly id: string;
  /** Former ids, still accepted in old links. */
  readonly aliases?: readonly string[];
  readonly name: Localized;
  /** Area felt or worked, e.g. "Back of the thigh". */
  readonly target: Localized;
  readonly steps: readonly Localized[];
  readonly variants?: readonly Localized[];
  readonly cautions?: readonly Localized[];
  readonly tags: Tags;
  readonly unilateral: boolean;
  /** Settings used when the exercise is added to a program. */
  readonly defaults: ItemSettings;
  readonly views: readonly View[];
}

// ---------- Programs (shared by link) ----------

/** Values of a progression stage that replace the base values of an item. */
export interface StageOverride {
  readonly seconds?: number;
  readonly reps?: number;
  readonly sets?: number;
}

export interface ProgramItem extends ItemSettings {
  /** Exercise.id */
  readonly exercise: string;
  /** Free text from the physiotherapist for this exercise. */
  readonly note?: string;
  /** Overrides of stages 1..n (stage 0 is the base values); kept in the item so that reordering is safe. */
  readonly stages?: readonly (StageOverride | null)[];
}

/** Start of a progression stage: days after the first session, or a fixed date (YYYY-MM-DD). */
export type StageStart =
  | { readonly kind: 'day'; readonly day: number }
  | { readonly kind: 'date'; readonly date: string };

export interface Stage {
  readonly label?: string;
  readonly start: StageStart;
}

/** 0 = Sunday … 6 = Saturday, as Date.getDay(). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Schedule {
  readonly days: readonly Weekday[];
  /** "HH:MM" */
  readonly time?: string;
}

export interface Program {
  readonly title: string;
  /** Instructions of the physiotherapist. */
  readonly notes?: string;
  /** Language of the title and the notes. */
  readonly lang?: Locale;
  readonly items: readonly ProgramItem[];
  /** Starts of stages 1..n. */
  readonly stages?: readonly Stage[];
  readonly schedule?: Schedule;
}
