import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

const upperBody = {
  spine: near('torso', 120, 52, 120, 92),
  shoulders: near('torso', 104, 58, 136, 58),
  hips: near('torso', 110, 92, 130, 92),
  armLeft: near('arm', 104, 58, 98, 80, 110, 90),
  armRight: near('arm', 136, 58, 142, 80, 130, 90),
};

export default defineExercise({
  id: 'lateral-band-walk',
  name: { fr: 'Pas latéraux avec élastique', en: 'Lateral band walk' },
  target: { fr: 'Côté de la hanche et fessiers', en: 'Side of the hip and glutes' },
  steps: [
    {
      fr: "Placer l'élastique autour des jambes, au-dessus des genoux.",
      en: 'Put the band around the legs, above the knees.',
    },
    {
      fr: 'Pieds écartés de la largeur du bassin, descendre en demi-squat, dos droit.',
      en: 'Feet hip-width apart, lower into a half squat, back straight.',
    },
    {
      fr: "Faire des pas sur le côté sur 3 m en gardant l'élastique tendu, puis revenir : c'est un aller-retour.",
      en: 'Step sideways for 3 m keeping the band taut, then come back: that is one round trip.',
    },
    {
      fr: 'Rester à la même hauteur tout du long.',
      en: 'Stay at the same height all along.',
    },
  ],
  variants: [
    {
      fr: 'Plus difficile : élastique aux chevilles ou squat plus profond.',
      en: 'Harder: band at the ankles or a deeper squat.',
    },
  ],
  cautions: [
    {
      fr: "Les genoux restent dans l'axe des pieds, ils ne rentrent pas vers l'intérieur.",
      en: 'The knees stay in line with the feet and do not cave in.',
    },
  ],
  tags: {
    zone: ['hip', 'glute', 'knee'],
    type: ['strength'],
    position: ['standing'],
    equipment: ['band'],
  },
  unilateral: false,
  defaults: {
    effort: { kind: 'reps', reps: 5, tempo: null },
    sets: 1,
    rest: 30,
    setup: 10,
    switchSide: 0,
  },
  views: [
    {
      kind: 'front',
      props: [GROUND, { type: 'arrow', from: [168, 24], to: [208, 24] }],
      start: {
        head: [120, 40],
        limbs: {
          band: near('band', 106, 112, 134, 112),
          ...upperBody,
          legLeft: near('leg', 110, 92, 104, 120, 106, 148),
          legRight: near('leg', 130, 92, 136, 120, 134, 148),
        },
      },
      end: {
        head: [120, 40],
        limbs: {
          band: near('band', 107, 112, 141, 112),
          ...upperBody,
          legLeft: near('leg', 110, 92, 106, 120, 110, 148),
          legRight: near('leg', 130, 92, 146, 120, 156, 148),
        },
      },
      muscles: [
        { limb: 'legLeft', from: 0, to: 0.3, offset: 3, kind: 'effort' },
        { limb: 'legRight', from: 0, to: 0.3, offset: -3, kind: 'effort' },
      ],
    },
    {
      kind: 'profile',
      props: [GROUND],
      end: {
        head: [126, 50],
        limbs: {
          legFar: far('leg', 102, 100, 130, 108, 124, 148),
          torso: near('torso', 120, 62, 100, 100),
          legNear: near('leg', 100, 100, 126, 112, 118, 148),
          armNear: near('arm', 118, 64, 126, 84, 104, 96),
        },
      },
      muscles: [{ limb: 'torso', from: 0.8, to: 1, offset: 5, kind: 'effort' }],
    },
  ],
});
