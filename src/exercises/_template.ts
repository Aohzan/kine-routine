// Template of an exercise file. Copy it to src/exercises/<id>.ts, where <id>
// is the kebab-case id below, then fill every field. Files starting with "_"
// are not loaded by the app, but this one is type-checked so it stays valid.
// See CONTRIBUTING.md for the figure coordinates and the pose workshop.
import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

export default defineExercise({
  // Never change an id once published: shared links hold it. To rename,
  // change the id and keep the former one in `aliases`.
  id: 'exercise-id',
  name: { fr: 'Nom', en: 'Name' },
  // Area where the stretch or the effort is felt.
  target: { fr: 'Zone ressentie', en: 'Area felt' },
  steps: [{ fr: 'Première étape.', en: 'First step.' }],
  // Optional: easier or harder versions, and what to watch out for.
  variants: [{ fr: 'Variante.', en: 'Variant.' }],
  cautions: [{ fr: 'Précaution.', en: 'Caution.' }],
  // Allowed values: src/domain/tags.ts.
  tags: { zone: ['knee'], type: ['stretch'], position: ['lying'], equipment: ['none'] },
  // true when the exercise is done on one side at a time: then `defaults.sides` is required.
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    // or: { kind: 'reps', reps: 10, tempo: { up: 2, top: 0, down: 2, bottom: 0 } }
    // or, self-paced: { kind: 'reps', reps: 5, tempo: null }
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 10,
    switchSide: 6,
  },
  // One to four views. Coordinates are in a 240 x 160 box, y pointing down,
  // the floor at y = 151. Near limbs are drawn in ink, far ones in grey.
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      // Optional starting position, animated towards `end`: same limbs, same point counts.
      start: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 120, 141, 160, 142, 200, 142),
          torso: near('torso', 58, 139, 120, 141),
          legNear: near('leg', 120, 141, 160, 141, 200, 141),
        },
      },
      end: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 120, 141, 160, 142, 200, 142),
          torso: near('torso', 58, 139, 120, 141),
          legNear: near('leg', 120, 141, 140, 105, 160, 70),
        },
      },
      // Red line along a limb, between two fractions of its length.
      muscles: [{ limb: 'legNear', from: 0.1, to: 0.4, kind: 'stretch' }],
    },
  ],
});
