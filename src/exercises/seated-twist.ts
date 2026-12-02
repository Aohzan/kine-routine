import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

export default defineExercise({
  id: 'seated-twist',
  name: { fr: 'Torsion assise', en: 'Seated twist' },
  target: { fr: 'Fesse et bas du dos', en: 'Buttock and lower back' },
  steps: [
    {
      fr: 'Assis au sol, jambes tendues, dos droit.',
      en: 'Sit on the floor, legs straight, back straight.',
    },
    {
      fr: "Plier un genou et poser le pied à l'extérieur du genou opposé.",
      en: 'Bend one knee and put the foot on the outside of the other knee.',
    },
    {
      fr: 'Tourner le buste vers le genou plié, la main du même côté posée au sol derrière soi.',
      en: 'Turn the chest towards the bent knee, the hand on that side on the floor behind you.',
    },
    {
      fr: "Appuyer le coude opposé contre l'extérieur du genou pour accentuer la torsion.",
      en: 'Press the opposite elbow against the outside of the knee to deepen the twist.',
    },
  ],
  variants: [
    {
      fr: "Plus facile : sur une chaise, une cheville posée sur l'autre genou.",
      en: 'Easier: on a chair, one ankle resting on the other knee.',
    },
  ],
  cautions: [
    {
      fr: 'Grandir le dos avant de tourner, sans forcer sur la rotation.',
      en: 'Lengthen the back before turning, without forcing the rotation.',
    },
  ],
  tags: {
    zone: ['glute', 'hip', 'back'],
    type: ['stretch'],
    position: ['sitting'],
    equipment: ['none'],
  },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 12,
    switchSide: 8,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      end: {
        head: [104, 72],
        limbs: {
          armSupport: far('arm', 100, 92, 84, 114, 72, 140),
          legStraight: far('leg', 100, 140, 132, 143, 162, 144),
          torso: near('torso', 100, 140, 101, 88),
          legBent: near('leg', 100, 140, 126, 116, 132, 146),
          armPress: near('arm', 102, 92, 122, 112, 128, 90),
        },
      },
      muscles: [
        { limb: 'legBent', from: 0, to: 0.3, offset: 4, kind: 'stretch' },
        { limb: 'torso', from: 0.05, to: 0.4, offset: -4, kind: 'stretch' },
      ],
    },
  ],
});
