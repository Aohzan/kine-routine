import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

export default defineExercise({
  id: 'knee-to-chest',
  name: { fr: 'Genou à la poitrine', en: 'Knee to chest' },
  target: { fr: 'Bas du dos et fesse', en: 'Lower back and buttock' },
  steps: [
    { fr: 'Allongé sur le dos, jambes tendues.', en: 'Lie on your back, legs straight.' },
    {
      fr: 'Attraper un genou à deux mains, sous la rotule.',
      en: 'Hold one knee with both hands, below the kneecap.',
    },
    {
      fr: "Ramener le genou vers la poitrine jusqu'à sentir l'étirement.",
      en: 'Bring the knee towards the chest until you feel the stretch.',
    },
  ],
  variants: [
    {
      fr: "Plus facile : l'autre genou plié, pied au sol.",
      en: 'Easier: the other knee bent, foot on the floor.',
    },
    {
      fr: 'Les deux genoux ensemble pour étirer tout le bas du dos.',
      en: 'Both knees together to stretch the whole lower back.',
    },
  ],
  tags: { zone: ['back', 'glute'], type: ['stretch'], position: ['lying'], equipment: ['none'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 10,
    switchSide: 5,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND],
      end: {
        head: [42, 134],
        limbs: {
          legStraight: far('leg', 118, 141, 150, 142, 181, 143),
          torso: near('torso', 58, 139, 118, 141),
          legBent: near('leg', 118, 141, 104, 110, 132, 100),
          arm: near('arm', 62, 136, 84, 120, 103, 110),
        },
      },
      muscles: [
        { limb: 'torso', from: 0.7, to: 1, offset: 4, kind: 'stretch' },
        { limb: 'legBent', from: 0, to: 0.3, offset: 4, kind: 'stretch' },
      ],
    },
  ],
});
