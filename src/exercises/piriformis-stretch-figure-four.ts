import { defineExercise } from './define';
import { far, GROUND, MAT, near, TOP_TORSO } from './shared/figure';

export default defineExercise({
  id: 'piriformis-stretch-figure-four',
  name: { fr: 'Piriforme', en: 'Piriformis' },
  target: { fr: 'Profond dans la fesse', en: 'Deep in the buttock' },
  steps: [
    { fr: 'Allongé sur le dos, genoux pliés.', en: 'Lie on your back, knees bent.' },
    {
      fr: 'Poser la cheville de la jambe à étirer sur le genou opposé, en « 4 ».',
      en: 'Rest the ankle of the leg to stretch on the opposite knee, in a "4".',
    },
    {
      fr: 'Attraper la cuisse du dessous et la tirer vers la poitrine.',
      en: 'Hold the lower thigh and pull it towards the chest.',
    },
  ],
  variants: [
    {
      fr: 'Garder la tête et les épaules posées au sol.',
      en: 'Keep the head and shoulders on the floor.',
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
      props: [GROUND, { type: 'dot', at: [118, 142], r: 8 }],
      end: {
        head: [42, 134],
        limbs: {
          legFar: far('leg', 118, 141, 110, 100, 142, 92),
          torso: near('torso', 58, 139, 118, 141),
          legNear: near('leg', 118, 141, 152, 120, 114, 102),
          armNear: near('arm', 60, 138, 84, 118, 106, 106),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.07, to: 0.4, kind: 'stretch' }],
    },
    {
      kind: 'top',
      props: [MAT, TOP_TORSO, { type: 'dot', at: [122, 94], r: 8 }],
      end: {
        head: [36, 80],
        limbs: {
          legFar: far('leg', 118, 72, 108, 62, 138, 56),
          legNear: near('leg', 118, 88, 146, 114, 112, 64),
          armLeft: near('arm', 58, 70, 80, 58, 104, 64),
          armRight: near('arm', 58, 90, 84, 84, 106, 70),
        },
      },
      muscles: [{ limb: 'legNear', from: 0.04, to: 0.3, kind: 'stretch' }],
    },
  ],
});
