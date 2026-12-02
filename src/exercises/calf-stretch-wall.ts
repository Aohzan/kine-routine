import { defineExercise } from './define';
import { far, GROUND, near } from './shared/figure';

export default defineExercise({
  id: 'calf-stretch-wall',
  name: { fr: 'Mollet au mur', en: 'Calf stretch at the wall' },
  target: { fr: 'Arrière de la jambe', en: 'Back of the lower leg' },
  steps: [
    {
      fr: 'Face au mur, mains posées à hauteur des épaules.',
      en: 'Face the wall, hands on it at shoulder height.',
    },
    {
      fr: "Reculer une jambe d'un grand pas, jambe tendue, talon au sol.",
      en: 'Step one leg back, straight, heel on the floor.',
    },
    {
      fr: 'Plier le genou de devant et avancer le bassin vers le mur.',
      en: 'Bend the front knee and bring the hips towards the wall.',
    },
  ],
  variants: [
    {
      fr: 'Genou de derrière légèrement plié : étire le bas du mollet.',
      en: 'Back knee slightly bent: stretches the lower calf.',
    },
  ],
  cautions: [
    {
      fr: 'Le pied de derrière reste droit, pointe vers le mur.',
      en: 'The back foot stays straight, toes towards the wall.',
    },
  ],
  tags: { zone: ['calf', 'ankle'], type: ['stretch'], position: ['standing'], equipment: ['wall'] },
  unilateral: true,
  defaults: {
    effort: { kind: 'hold', seconds: 30 },
    sets: 3,
    sides: { kind: 'alternate', first: 'left' },
    rest: 0,
    setup: 10,
    switchSide: 6,
  },
  views: [
    {
      kind: 'profile',
      props: [GROUND, { type: 'wall', at: [188, 16], size: [10, 134] }],
      end: {
        head: [152, 36],
        limbs: {
          armFar: far('arm', 144, 54, 164, 66, 187, 62),
          legFront: far('leg', 124, 92, 150, 112, 150, 146, 164, 148),
          torso: near('torso', 124, 92, 146, 52),
          legBack: near('leg', 124, 92, 108, 120, 92, 147, 104, 149),
          armNear: near('arm', 146, 52, 166, 62, 187, 56),
        },
      },
      muscles: [{ limb: 'legBack', from: 0.5, to: 0.85, offset: -4, kind: 'stretch' }],
    },
  ],
});
