import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

const body = {
  head: [42, 134],
  legBent: far('leg', 118, 141, 143, 106, 160, 146),
  torso: near('torso', 58, 139, 118, 141),
  arm: near('arm', 60, 138, 84, 141, 108, 143),
} as const;

export default defineExercise({
  id: 'straight-leg-raise',
  name: { fr: 'Élévation jambe tendue', en: 'Straight leg raise' },
  target: { fr: 'Devant de la cuisse', en: 'Front of the thigh' },
  steps: [
    {
      fr: 'Allongé sur le dos, une jambe pliée pied au sol, l’autre tendue.',
      en: 'Lie on your back, one knee bent with the foot on the floor, the other leg straight.',
    },
    {
      fr: 'Serrer la cuisse de la jambe tendue, pointe du pied vers soi.',
      en: 'Tighten the thigh of the straight leg, toes pulled up.',
    },
    {
      fr: "Lever la jambe tendue jusqu'à la hauteur de l'autre genou, puis redescendre lentement.",
      en: 'Lift the straight leg to the height of the other knee, then lower it slowly.',
    },
  ],
  cautions: [
    {
      fr: 'Le genou reste bien tendu et le bas du dos reste au sol.',
      en: 'The knee stays fully straight and the lower back stays on the floor.',
    },
  ],
  tags: { zone: ['thigh', 'knee'], type: ['strength'], position: ['lying'], equipment: ['none'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'reps', reps: 10, tempo: { up: 2, top: 2, down: 3, bottom: 1 } },
    sets: 3,
    sides: { kind: 'sequential', first: 'left' },
    rest: 30,
    setup: 10,
    switchSide: 6,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      start: {
        head: body.head,
        limbs: {
          legBent: body.legBent,
          torso: body.torso,
          legStraight: near('leg', 118, 141, 150, 142, 181, 143),
          arm: body.arm,
        },
      },
      end: {
        head: body.head,
        limbs: {
          legBent: body.legBent,
          torso: body.torso,
          legStraight: near('leg', 118, 141, 146, 125, 173, 110),
          arm: body.arm,
        },
      },
      muscles: [{ limb: 'legStraight', from: 0.05, to: 0.45, offset: -4, kind: 'effort' }],
    },
  ],
});
