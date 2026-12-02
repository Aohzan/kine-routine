/** Allowed tag values, per family. Labels live in the i18n dictionaries. */
export const TAGS = {
  zone: ['knee', 'hip', 'glute', 'thigh', 'calf', 'ankle', 'back', 'neck', 'shoulder'],
  type: ['stretch', 'strength', 'mobility'],
  position: ['standing', 'lying', 'sitting', 'kneeling', 'side-lying'],
  equipment: ['none', 'strap', 'band', 'wall', 'chair', 'cushion'],
} as const;

export type TagFamily = keyof typeof TAGS;
export type TagValue<F extends TagFamily> = (typeof TAGS)[F][number];
export type Tags = { readonly [F in TagFamily]: readonly TagValue<F>[] };

export const TAG_FAMILIES = Object.keys(TAGS) as TagFamily[];
