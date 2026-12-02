import { defineExercise } from './define';
import { far, GROUND, MAT, near, TOP_TORSO } from './shared/figure';

export default defineExercise({
  id: 'gluteus-medius-stretch-supine',
  name: { fr: 'Moyen fessier', en: 'Gluteus medius' },
  target: { fr: 'Fesse et côté de la hanche', en: 'Buttock and side of the hip' },
  steps: [
    { fr: 'Allongé sur le dos, jambes tendues.', en: 'Lie on your back, legs straight.' },
    {
      fr: 'Plier la jambe à étirer et amener le genou vers la poitrine.',
      en: 'Bend the leg to stretch and bring the knee towards the chest.',
    },
    {
      fr: "Main opposée sur le genou, l'autre main sur la cheville : tirer le genou en direction de l'épaule opposée.",
      en: 'Opposite hand on the knee, other hand on the ankle: pull the knee towards the opposite shoulder.',
    },
    {
      fr: "L'autre jambe reste tendue au sol et le bassin ne décolle pas.",
      en: 'The other leg stays straight on the floor and the pelvis does not lift.',
    },
  ],
  variants: [
    {
      fr: "Si ça pince dans le pli de l'aine, tirer un peu moins loin.",
      en: 'If it pinches in the groin, pull a little less far.',
    },
  ],
  tags: { zone: ['glute', 'hip'], type: ['stretch'], position: ['lying'], equipment: ['none'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 12,
    switchSide: 6,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND, { type: 'dot', at: [121, 142], r: 8 }],
      end: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 120, 141, 160, 142, 198, 142, 202, 131),
          armFar: far('arm', 62, 136, 98, 124, 130, 100),
          torso: near('torso', 58, 139, 120, 141),
          legNear: near('leg', 120, 141, 102, 106, 132, 99),
          armNear: near('arm', 60, 138, 80, 118, 100, 106),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.1, to: 0.45, kind: 'stretch' }],
    },
    {
      kind: 'top',
      props: [
        MAT,
        TOP_TORSO,
        { type: 'dot', at: [120, 92], r: 8 },
        { type: 'arrow', from: [104, 34], to: [66, 34] },
      ],
      end: {
        head: [36, 80],
        limbs: {
          legFar: far('leg', 118, 72, 160, 70, 198, 70),
          legNear: near('leg', 118, 88, 100, 58, 128, 44),
          armLeft: near('arm', 58, 70, 80, 58, 97, 57),
          armRight: near('arm', 58, 90, 92, 78, 124, 48),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.07, to: 0.46, kind: 'stretch' }],
    },
  ],
});
