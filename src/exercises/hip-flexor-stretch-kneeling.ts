import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

export default defineExercise({
  id: 'hip-flexor-stretch-kneeling',
  name: { fr: 'Fléchisseurs de hanche', en: 'Hip flexors' },
  target: { fr: 'Devant de la hanche', en: 'Front of the hip' },
  steps: [
    {
      fr: 'Un genou au sol sur un coussin, l’autre pied devant, genou à angle droit.',
      en: 'One knee on a cushion on the floor, the other foot in front, knee at a right angle.',
    },
    {
      fr: 'Buste droit, rentrer le ventre et serrer la fesse du côté du genou au sol.',
      en: 'Chest upright, pull the belly in and squeeze the buttock on the side of the knee down.',
    },
    {
      fr: "Avancer doucement le bassin jusqu'à sentir l'étirement devant la hanche.",
      en: 'Gently move the hips forward until you feel the stretch at the front of the hip.',
    },
  ],
  cautions: [
    {
      fr: 'Le dos ne se cambre pas et le genou de devant ne dépasse pas les orteils.',
      en: 'The back does not arch and the front knee stays behind the toes.',
    },
  ],
  tags: {
    zone: ['hip', 'thigh'],
    type: ['stretch'],
    position: ['kneeling'],
    equipment: ['cushion'],
  },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 12,
    switchSide: 10,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND, { type: 'arrow', from: [74, 100], to: [96, 100] }],
      end: {
        head: [111, 46],
        limbs: {
          legFront: far('leg', 108, 106, 140, 116, 140, 146, 154, 148),
          torso: near('torso', 108, 106, 110, 64),
          legBack: near('leg', 108, 106, 102, 139, 73, 146),
          arm: near('arm', 110, 68, 122, 90, 138, 108),
        },
      },
      muscles: [{ limb: 'legBack', from: 0, to: 0.35, offset: 4, kind: 'stretch' }],
    },
  ],
});
