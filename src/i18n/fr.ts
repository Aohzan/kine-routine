/** Reference dictionary: en.ts must provide the same keys (checked by tsc). */
export const fr = {
  app: {
    tagline: 'Programmes de kiné avec minuteur guidé',
  },
  nav: {
    skip: 'Aller au contenu',
    home: 'Accueil',
    exercises: 'Exercices',
    language: 'Langue',
    theme: 'Thème',
    themes: { auto: 'Thème : système', light: 'Thème : clair', dark: 'Thème : sombre' },
  },
  home: {
    title: 'Vos exercices de kiné, guidés pas à pas',
    intro:
      'Composez un programme, partagez-le par lien ou QR code, puis suivez-le avec un minuteur qui annonce chaque étape.',
    browse: 'Voir les exercices',
    soon: 'Le constructeur de programme et le minuteur arrivent bientôt.',
  },
  library: {
    title: 'Exercices',
    search: 'Rechercher',
    searchPlaceholder: 'Nom, zone, matériel…',
    filters: 'Filtres',
    clear: 'Effacer les filtres',
    count: (n: number) => (n <= 1 ? `${n} exercice` : `${n} exercices`),
    empty: 'Aucun exercice ne correspond.',
  },
  tags: {
    families: { zone: 'Zone', type: 'Type', position: 'Position', equipment: 'Matériel' },
    zone: {
      knee: 'Genou',
      hip: 'Hanche',
      glute: 'Fessiers',
      thigh: 'Cuisse',
      calf: 'Mollet',
      ankle: 'Cheville',
      back: 'Dos',
      neck: 'Cou',
      shoulder: 'Épaule',
    },
    type: { stretch: 'Étirement', strength: 'Renforcement', mobility: 'Mobilité' },
    position: {
      standing: 'Debout',
      lying: 'Allongé',
      sitting: 'Assis',
      kneeling: 'À genoux',
      'side-lying': 'Sur le côté',
    },
    equipment: {
      none: 'Sans matériel',
      strap: 'Sangle',
      band: 'Élastique',
      wall: 'Mur',
      chair: 'Chaise',
      cushion: 'Coussin',
    },
  },
  figure: {
    views: { profile: 'Profil', top: 'Vue de dessus', front: 'Vue de face', back: 'Vue de dos' },
    stretch: 'muscle étiré en rouge',
    effort: 'muscle travaillé en rouge',
    showView: (label: string) => `Afficher : ${label}`,
    start: 'Départ',
    end: 'Arrivée',
  },
  exercise: {
    back: 'Tous les exercices',
    steps: 'Comment faire',
    variants: 'Variantes',
    cautions: 'Précautions',
    defaults: 'Réglage proposé',
    notFound: 'Exercice introuvable.',
  },
  settings: {
    hold: (s: number) => `${s} s`,
    reps: (n: number) => (n <= 1 ? `${n} répétition` : `${n} répétitions`),
    sets: (n: number) => (n <= 1 ? `${n} série` : `${n} séries`),
    perSide: 'par côté',
    alternate: 'côtés en alternance',
    sequential: "un côté puis l'autre",
    single: { left: 'côté gauche seulement', right: 'côté droit seulement' },
    extra: (n: number, side: 'left' | 'right') =>
      `+ ${n} ${n <= 1 ? 'série' : 'séries'} à ${side === 'left' ? 'gauche' : 'droite'}`,
    selfPaced: 'à votre rythme',
    tempo: (up: number, top: number, down: number, bottom: number) =>
      `rythme ${up}-${top}-${down}-${bottom} s`,
  },
  disclaimer:
    "Cette application ne remplace pas l'avis d'un professionnel de santé. Suivez le programme de votre kiné et arrêtez un exercice qui fait mal.",
  footer: {
    code: 'Code sous licence MIT',
    content: 'Exercices et schémas sous licence CC BY-NC-SA 4.0',
    source: 'Code source',
    version: (v: string) => `Version ${v}`,
  },
  notFound: {
    title: 'Page introuvable',
    home: "Retour à l'accueil",
  },
};
