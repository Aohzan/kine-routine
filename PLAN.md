# PLAN : kine-routine

Document de travail, à valider avant tout code. La section 11 liste les
décisions prises et les choix par défaut restant à confirmer.

Application web statique (Vite + TypeScript + Preact) publiée sur
`https://aohzan.github.io/kine-routine/` : on **construit un programme**
d'exercices de kiné, on le **partage par lien ou QR code**, puis on le **suit avec
un minuteur guidé** (bips, voix, schémas animés). Pas de serveur : le programme
vit dans le fragment de l'URL, le reste dans le stockage du navigateur.

Critère d'acceptation de référence : le programme du prototype (4 étirements,
G/D/G/D/G/D/G, 30 s puis 40 s) est reproductible par un simple lien, sans rien de
codé en dur.

---

## 1. Architecture et arborescence

### Principes

- **Cœur pur, sans DOM** : modèle, codec d'URL, moteur d'étapes, interpolation
  des poses, génération `.ics`. Tout est testable avec Vitest sans navigateur.
- **Effets en bordure** : audio, voix, Wake Lock, stockage, partage, impression
  sont des adaptateurs fins appelés par l'UI.
- **UI Preact** + `@preact/signals` pour l'état (léger, pas de store externe).
- **Routage dans le fragment** (`#/…`) : pas de fallback `404.html` à bricoler sur
  GitHub Pages, et le programme encodé y est de toute façon.
- **Aucune ressource externe à l'exécution** : polices auto-hébergées
  (`@fontsource/barlow-condensed`, `@fontsource/inter`, licence OFL), pas de
  Google Fonts, pas d'analytics. Nécessaire pour le hors-ligne et la vie privée.
- **Contenu utilisateur jamais injecté en HTML** : titre et notes viennent d'un
  lien que n'importe qui peut fabriquer ; rendu texte uniquement, plus une CSP en
  `<meta>` (`default-src 'self'`).

### Dépendances retenues

| Besoin        | Choix                                           | Raison                                                                                                       |
| ------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| UI            | `preact`, `@preact/signals`                     | Imposé ; signals pour le minuteur (rendu fréquent)                                                           |
| Validation    | `valibot`                                       | Un seul schéma pour 3 usages : exercices au build, liens décodés, import JSON ; tree-shakable (~quelques kB) |
| QR code       | `uqr`                                           | Sans dépendance, sortie SVG, petit                                                                           |
| PWA           | `vite-plugin-pwa` (Workbox `generateSW`)        | Précache et manifest générés                                                                                 |
| Compression   | `CompressionStream('deflate-raw')` natif        | Zéro dépendance ; Safari 16.4+, Chrome 103+, Firefox 113+                                                    |
| Lint / format | Biome                                           | Un seul outil rapide pour TS, TSX, JSON ; `tsc --noEmit` pour les types                                      |
| Tests         | Vitest (+ `happy-dom` pour quelques composants) | Comprend `import.meta.glob`                                                                                  |

Pas de routeur, d'i18n ni de librairie de graphiques externes : chacun tient en
quelques dizaines de lignes ici.

### Arborescence

```text
kine-routine/
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── ci.yml                  # lint, typecheck, tests, build, merge Dependabot
│       └── release.yml             # semantic-release puis déploiement Pages
├── public/
│   ├── icons/                      # icônes PWA (192, 512, maskable), favicon.svg
│   └── robots.txt
├── src/
│   ├── main.tsx                    # bootstrap, thème, langue, enregistrement du SW
│   ├── app.tsx                     # layout + table des routes
│   ├── router.ts                   # routeur de fragment (~50 lignes)
│   ├── domain/
│   │   ├── types.ts                # Exercise, Pose, ProgramItem, Program, SessionRecord…
│   │   ├── tags.ts                 # familles de tags et valeurs autorisées
│   │   └── schemas.ts              # schémas Valibot
│   ├── exercises/
│   │   ├── define.ts               # defineExercise()
│   │   ├── registry.ts             # import.meta.glob + index par id et alias
│   │   ├── validate.ts             # invariants inter-champs
│   │   ├── registry.test.ts        # validation de tous les exercices (bloque le build)
│   │   ├── _template.ts            # modèle commenté, typé mais exclu du glob
│   │   ├── quadriceps-stretch-standing.ts
│   │   ├── hamstring-stretch-strap.ts
│   │   ├── gluteus-medius-stretch-supine.ts
│   │   ├── piriformis-stretch-figure-four.ts
│   │   ├── glute-bridge-leg-lift.ts
│   │   └── lateral-band-walk.ts
│   ├── engine/
│   │   ├── sides.ts                # séquence des côtés d'un élément
│   │   ├── steps.ts                # programme → liste d'étapes
│   │   ├── tempo.ts                # phase courante d'une étape en répétitions
│   │   ├── progression.ts          # palier actif, valeurs effectives
│   │   ├── player.ts               # machine à états (horloge injectée)
│   │   └── *.test.ts
│   ├── codec/
│   │   ├── url.ts                  # encode/decode, dispatch par version
│   │   ├── v1.ts                   # format v1 (tuples)
│   │   ├── base64url.ts
│   │   └── *.test.ts
│   ├── storage/
│   │   ├── local.ts                # localStorage versionné, repli mémoire
│   │   ├── migrations.ts
│   │   ├── backup.ts               # export/import JSON
│   │   └── *.test.ts
│   ├── figure/
│   │   ├── Figure.tsx              # rendu SVG d'une vue
│   │   ├── Slideshow.tsx           # diaporama des vues
│   │   ├── geometry.ts             # point le long d'une polyligne, interpolation
│   │   └── *.test.ts
│   ├── cues/
│   │   ├── audio.ts                # bips Web Audio
│   │   ├── voice.ts                # speechSynthesis, choix de la voix par langue
│   │   └── wake-lock.ts
│   ├── calendar/ics.ts             # + ics.test.ts
│   ├── i18n/
│   │   ├── index.ts                # signal de langue, t(), formats Intl
│   │   ├── fr.ts                   # dictionnaire de référence
│   │   └── en.ts                   # typé sur fr : une clé manquante = erreur tsc
│   ├── features/
│   │   ├── home/
│   │   ├── library/                # bibliothèque et fiche exercice
│   │   ├── builder/
│   │   ├── overview/               # aperçu d'un programme reçu par lien
│   │   ├── player/
│   │   ├── finish/
│   │   ├── programs/
│   │   ├── history/
│   │   ├── print/
│   │   ├── settings/
│   │   └── dev-poses/              # atelier des poses, seulement en dev
│   ├── ui/                         # Dialog (<dialog>), Button, Toast, Ring, Confetti, LineChart, Disclaimer
│   └── styles/                     # tokens.css (clair/sombre), base.css, print.css
├── index.html
├── vite.config.ts                  # base '/kine-routine/', PWA
├── tsconfig.json
├── biome.json
├── package.json, package-lock.json, .npmrc (min-release-age=7)
├── .releaserc.json, scripts/release.sh
├── mise.toml, .pre-commit-config.yaml, committed.toml
├── README.md, CONTRIBUTING.md, AGENTS.md, CLAUDE.md
├── LICENSE                         # MIT, code, « Copyright (c) 2026 Matthieu »
└── LICENSE-CONTENT.md              # CC BY-NC-SA 4.0, schémas et textes des exercices
```

---

## 2. Modèle de données

```ts
export type Locale = 'fr' | 'en';
/** A text in every supported language: a missing translation is a type error. */
export type Localized = Readonly<Record<Locale, string>>;
export type Side = 'left' | 'right';

// ---------- Tags ----------
export const TAGS = {
  zone: ['knee', 'hip', 'glute', 'thigh', 'calf', 'ankle', 'back', 'neck', 'shoulder'],
  type: ['stretch', 'strength', 'mobility'],
  position: ['standing', 'lying', 'sitting', 'kneeling', 'side-lying'],
  equipment: ['none', 'strap', 'band', 'wall', 'chair', 'cushion'],
} as const;
export type TagFamily = keyof typeof TAGS;
export type Tags = { [F in TagFamily]: readonly (typeof TAGS)[F][number][] };
// Labels FR/EN of each tag value live in the i18n dictionaries.

// ---------- Figures ----------
export type Point = readonly [x: number, y: number]; // viewBox 240 x 160, like the prototype
export type LimbPart = 'torso' | 'leg' | 'arm' | 'strap' | 'band';

export interface Limb {
  part: LimbPart; // stroke width and draw order
  depth: 'near' | 'far'; // near = full ink, far = grey
  points: readonly Point[]; // joints, a dot is drawn on each inner joint
}

/** Keys name the limbs ("torso", "legNear", "armFar"…) so two poses can be interpolated. */
export interface Pose {
  head: Point;
  limbs: Readonly<Record<string, Limb>>;
}

/** Highlight anchored on a limb, so it follows the limb when the pose is animated. */
export interface MuscleMark {
  limb: string; // key in Pose.limbs
  from: number; // 0..1 along the polyline
  to: number;
  offset?: number; // perpendicular shift, to sit beside the bone line
  kind: 'stretch' | 'effort'; // red line; label "muscle étiré" or "muscle travaillé"
}

export type Prop =
  | { type: 'ground' } // profile and front views
  | { type: 'mat' } // top view
  | { type: 'wall'; at: Point; size: Point }
  | { type: 'torsoBlock'; at: Point; size: Point } // top view torso, as in the prototype
  | { type: 'arrow'; from: Point; to: Point }
  | { type: 'dot'; limb: string; at: number; r: number } // point of pressure (hip, ankle)
  | { type: 'foot'; limb: string; r: number };

export interface View {
  kind: 'profile' | 'top' | 'front' | 'back'; // default label from i18n
  props: readonly Prop[];
  start?: Pose; // omitted = static figure
  end: Pose; // the position held, or the end of the movement
  muscles: readonly MuscleMark[];
}

// ---------- Exercises (code) ----------
export interface Exercise {
  id: string; // kebab-case, equals the file name, never changes
  aliases?: readonly string[]; // former ids, still accepted in old links
  name: Localized;
  target: Localized; // "Arrière de la cuisse"
  steps: readonly Localized[]; // FR and EN side by side, step by step
  variants?: readonly Localized[];
  cautions?: readonly Localized[];
  tags: Tags;
  unilateral: boolean;
  defaults: ItemSettings; // used when the exercise is added to a program
  views: readonly View[]; // 1 to 4
}

// ---------- Program (shared by link) ----------
export interface Tempo {
  up: number;
  top: number;
  down: number;
  bottom: number;
} // seconds, e.g. 2/0/2/0

export type Effort =
  | { kind: 'hold'; seconds: number }
  | { kind: 'reps'; reps: number; tempo: Tempo } // guided rhythm with beeps
  | { kind: 'reps'; reps: number; tempo: null }; // self-paced, see 5.4

export type SidePlan =
  | { kind: 'alternate'; first: Side; extra?: { side: Side; sets: number } } // L R L R (+ L)
  | { kind: 'sequential'; first: Side; extra?: { side: Side; sets: number } } // L L L, R R R
  | { kind: 'single'; side: Side };

export interface ItemSettings {
  effort: Effort;
  sets: number; // per side for a unilateral exercise
  sides?: SidePlan; // required if unilateral, absent otherwise
  rest: number; // seconds between two sets on the same side
  setup: number; // seconds to get in position before the first set
  switchSide: number; // seconds to change side
}

export interface ProgramItem extends ItemSettings {
  exercise: string; // Exercise.id
  note?: string; // free text from the physio for this exercise
  /** Overrides for stage k + 1 (stage 0 = the base values). Kept in the item so reordering is safe. */
  stages?: readonly (Partial<{ seconds: number; reps: number; sets: number }> | null)[];
}

export type StageStart = { kind: 'day'; day: number } | { kind: 'date'; date: string }; // day 0 = start

export interface Program {
  title: string; // max 80 chars
  notes?: string; // max 500 chars, physio instructions
  lang?: Locale; // language of title and notes
  items: readonly ProgramItem[]; // 1 to 20
  stages?: readonly { label?: string; start: StageStart }[]; // starts of stages 1..n
  schedule?: { days: readonly (0 | 1 | 2 | 3 | 4 | 5 | 6)[]; time?: string }; // "19:30"
}

// ---------- Local data ----------
export interface SavedProgram {
  id: string; // crypto.randomUUID()
  program: Program;
  startedOn?: string; // YYYY-MM-DD, origin of relative stages
  createdAt: string;
  updatedAt: string;
  lastPlayedAt?: string;
}

export interface SessionRecord {
  id: string;
  programId: string;
  programTitle: string; // copy, the program may be deleted later
  stage: number;
  startedAt: string; // ISO
  endedAt: string;
  activeSeconds: number; // pauses excluded
  completed: boolean; // reached the end, or stopped early
  setsDone: number;
  setsTotal: number;
  pain?: number; // 0..10, both scales optional
  difficulty?: number; // 0..10
  comment?: string;
}

export interface Settings {
  locale: Locale | 'auto';
  theme: 'light' | 'dark' | 'auto';
  beeps: boolean;
  voice: boolean;
  voiceURI?: string;
  countReps: boolean; // voice says the rep number
  disclaimerAcceptedAt?: string;
}
```

Remarques :

- Les valeurs du programme sont **toujours explicites** dans le lien, jamais
  « valeur par défaut de l'exercice » : modifier un défaut dans le code ne doit
  pas changer en silence une prescription déjà partagée.
- Les tags sont **typés par famille** plutôt que des chaînes libres : le filtre
  du constructeur, les libellés traduits et la validation en découlent.

---

## 3. Stockage des exercices

### Comparaison

| Critère                                                                           | `src/exercises/<id>.ts` + `defineExercise()`                                     | `src/exercises/<id>.json` + JSON Schema                 |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Erreurs à l'écriture                                                              | Autocomplétion et erreurs dans l'éditeur (tags, clés de membres, FR/EN manquant) | Seulement avec un `$schema` bien branché dans l'éditeur |
| Commentaires                                                                      | Oui (utile pour expliquer une pose)                                              | Non                                                     |
| Données de pose                                                                   | Constantes et helpers partagés (`LYING_TORSO`, `mirrorY()`)                      | Copier-coller de coordonnées                            |
| Invariants inter-champs (clés identiques entre `start` et `end`, `limb` existant) | Test Valibot + code                                                              | Schéma + code de toute façon                            |
| Contributeur non développeur                                                      | Un peu intimidant                                                                | Plus simple en apparence                                |
| Réutilisation hors de l'app                                                       | Import TS                                                                        | Lecture JSON directe                                    |

### Recommandation : fichiers TypeScript

Les poses sont l'essentiel du volume et de la difficulté : des tableaux de
coordonnées avec des clés qui doivent correspondre entre deux poses. Le typage,
les commentaires et les constantes partagées l'emportent sur la simplicité
apparente du JSON, qui demanderait de toute façon du code pour les invariants.
Le modèle `_template.ts` et le guide `CONTRIBUTING.md` compensent la barrière
pour un contributeur.

```ts
// src/exercises/hamstring-stretch-strap.ts
import { defineExercise } from './define';
import { LYING } from './shared/poses';

export default defineExercise({
  id: 'hamstring-stretch-strap',
  name: { fr: 'Ischio-jambiers', en: 'Hamstrings' },
  target: { fr: 'Arrière de la cuisse', en: 'Back of the thigh' },
  steps: [
    {
      fr: 'Allongé sur le dos, sangle sous le pied.',
      en: 'Lie on your back, strap under the foot.',
    },
    // ...
  ],
  tags: { zone: ['thigh', 'knee'], type: ['stretch'], position: ['lying'], equipment: ['strap'] },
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
    /* profile, top */
  ],
});
```

`defineExercise()` est l'identité typée (`<const T extends Exercise>(e: T) => e`).

### Découverte et validation au build

- `registry.ts` :
  `import.meta.glob(['./*.ts', '!./_*.ts', '!./define.ts', '!./registry.ts', '!./validate.ts', '!./*.test.ts'], { eager: true, import: 'default' })`.
  Ordre stable (par id), index `byId` qui inclut les `aliases`.
- `tsc --noEmit` attrape la structure.
- `validate.ts` vérifie ce que les types ne voient pas, et `registry.test.ts`
  l'exécute sur tous les exercices :
  - schéma Valibot complet (bornes numériques, chaînes FR et EN non vides) ;
  - `id` en kebab-case, égal au nom du fichier, unique, sans collision avec un alias ;
  - au moins une zone, un type, une position ;
  - `unilateral` ⇔ `defaults.sides` présent ;
  - pour chaque vue : `start` et `end` ont les mêmes clés de membres et le même
    nombre de points par membre ; chaque `MuscleMark.limb` et prop ancré existe ;
    coordonnées dans le viewBox ;
  - au moins une `MuscleMark`.
- Le script `build` enchaîne `tsc --noEmit && vitest run src/exercises && vite build` :
  un exercice invalide fait échouer le build, en local comme en CI.
- **Contrat de stabilité** : un `id` publié ne change plus ; un renommage passe par
  `aliases`. Un exercice supprimé laisse les anciens liens lisibles (voir 4.4).

### Ajouter un exercice (résumé de `CONTRIBUTING.md`)

1. Copier `_template.ts` en `<id>.ts`.
2. Remplir textes FR/EN, tags, défauts.
3. Dessiner les vues dans l'atelier `#/dev/poses` (grille, coordonnées au survol,
   curseur d'interpolation `start` → `end`, rendu clair et sombre).
4. `mise run test`, puis une PR `feat(exercises): add <name>`.

---

## 4. Encodage du programme dans l'URL

### 4.1 Format

```text
https://aohzan.github.io/kine-routine/#/p/1.<base64url(deflate-raw(JSON tuples))>
                                            └ version du format
```

- Version en clair avant le point : lisible sans décompresser, choix du décodeur
  immédiat.
- Charge utile v1 : JSON en **tuples positionnels**, champs optionnels en fin de
  tuple, ce qui est plus compact que des objets à clés courtes. La rigidité des
  tuples est couverte par le numéro de version.

```text
[title, items, notes?, lang?, stages?, schedule?]
item     = [exerciseId, effort, sets, rest, setup, switchSide, sides?, note?, overrides?]
effort   = ["h", seconds] | ["r", reps, up, top, down, bottom] | ["r", reps]
sides    = ["a"|"s", first, extraSide?, extraSets?] | ["1", side]
override = null | [seconds?, reps?, sets?]          (un par palier)
stage    = [jour | "AAAA-MM-JJ", label?]
schedule = [masque des jours (bit 0 = dimanche), "HH:MM"?]
```

- `deflate-raw` via `CompressionStream` (natif), puis base64url sans padding.
- Décodage : base64url → inflate → `JSON.parse` → schéma Valibot v1 → `Program`.
  Plafond de 8 kB décompressé contre les liens piégés.

### 4.2 Taille estimée pour 6 exercices

| Cas                                 | JSON tuples | Compressé | base64url  | URL complète | QR code (correction M)   |
| ----------------------------------- | ----------- | --------- | ---------- | ------------ | ------------------------ |
| 6 éléments, titre court, sans notes | ≈ 360 o     | ≈ 230 o   | ≈ 310 car. | ≈ 360 car.   | version ≈ 12 (65 × 65)   |
| idem + 300 caractères de notes      | ≈ 660 o     | ≈ 450 o   | ≈ 600 car. | ≈ 650 car.   | version ≈ 21 (101 × 101) |

Ordres de grandeur : la compression gagne peu sur un petit JSON, et les ids
d'exercices sont uniques donc peu compressibles. Un test fixe un budget (6
éléments sans notes < 450 caractères) pour détecter une régression. Le
constructeur avertit au-delà de 1 200 caractères (QR difficile à lire sur
écran) ; les notes sont plafonnées à 500 caractères.

Alternative écartée : des codes courts de 2 lettres par exercice gagneraient
≈ 100 caractères, au prix d'un registre de codes à maintenir.

### 4.3 Versionnage

- `codec/v1.ts` exporte `decode(payload): ProgramV1`. Une v2 ajoute `v2.ts` et
  `migrate1to2()` ; le décodeur applique la chaîne de migrations jusqu'au modèle
  courant. L'encodeur n'écrit que la dernière version.
- Les tests gardent des **liens figés** de chaque version (`fixtures/links.v1.txt`) :
  ils doivent se décoder pour toujours.

### 4.4 Lien invalide ou ancien

| Situation                                                        | Comportement                                                                                                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Version connue et plus ancienne                                  | Migration transparente ; « Enregistrer » réécrit le lien dans le format courant                                                            |
| Version plus récente que l'app                                   | « Ce lien vient d'une version plus récente » + bouton « Mettre à jour » (force la mise à jour du service worker)                           |
| Base64, inflate ou JSON cassé                                    | Écran d'erreur : lien probablement tronqué par une messagerie, proposer de le recopier en entier ; liens vers l'accueil et le constructeur |
| Schéma non respecté (valeurs hors bornes)                        | Même écran, avec le détail en `<details>` pour le debug                                                                                    |
| Exercice inconnu (supprimé, ou lien venant d'une branche de dev) | Le programme s'ouvre ; l'élément est affiché « exercice indisponible » et sauté par le lecteur, avec un avertissement                      |

Le fragment n'est jamais envoyé à GitHub, mais il passe par les messageries lors
d'un partage : le README le dit, pour des notes de kiné qui pourraient être
personnelles.

---

## 5. Moteur du minuteur

### 5.1 Génération des étapes

`buildSteps(program, stage, registry): Step[]`, fonction pure.

```ts
type StepKind = 'setup' | 'switch' | 'rest' | 'hold' | 'reps' | 'manual';

interface Step {
  kind: StepKind;
  item: number; // index in program.items
  side: Side | null; // null for a bilateral exercise
  set: number; // 1-based, counted on this side
  setsOnSide: number;
  slot: number; // index in the item's side sequence (for the dots)
  slots: number;
  seconds: number; // duration; estimate for 'manual'
  reps?: number;
  tempo?: Tempo;
}
```

Pour chaque élément, avec ses valeurs effectives du palier :

1. `sideSequence(sides, sets)` donne la suite des côtés (voir 5.3).
2. Étape `setup` (annonce l'exercice et le premier côté).
3. Pour chaque créneau : l'étape d'effort (`hold`, `reps` ou `manual`), puis,
   s'il reste un créneau, `switch` si le côté change, sinon `rest` (omise si 0 s).
4. Pas de repos après le dernier créneau : le `setup` de l'élément suivant joue
   ce rôle.

`estimateSeconds(program, stage)` = somme des durées : utilisée par le
constructeur, l'aperçu et la fin de séance.

### 5.2 Modes

- **Tenue** : compte à rebours de `seconds` ; bips courts sur les 3 dernières
  secondes ; animation du schéma de `start` à `end` pendant le `setup`, puis
  figée sur `end`.
- **Répétitions avec rythme** : une seule étape de durée
  `reps × (up + top + down + bottom)`. `tempoPhase(step, elapsed)` renvoie
  `{ rep, phase: 'up' | 'top' | 'down' | 'bottom', progress }` ; le schéma suit
  `progress` (0 → 1 en montée, 1 → 0 en descente). Bip montant au début de la
  montée, descendant au début de la descente ; la voix dit le numéro de la
  répétition si `countReps`. L'anneau montre le temps restant de la série et le
  compteur « 4 / 10 ».
- **Répétitions sans rythme** (`tempo: null`, par exemple pas latéraux) : étape
  `manual` qui attend un appui sur « Fait », avec un chronomètre croissant ; durée
  estimée de 3 s par répétition pour les totaux.

### 5.3 Gestion des côtés

| `SidePlan`        | 3 séries, gauche d'abord | + 1 série à gauche |
| ----------------- | ------------------------ | ------------------ |
| `alternate`       | G D G D G D              | G D G D G D **G**  |
| `sequential`      | G G G D D D              | G G G **G** D D D  |
| `single` (gauche) | G G G                    | sans objet         |

Le changement de côté utilise `switchSide`, le repos sur le même côté `rest`.
En alternance, la tenue d'un côté sert de repos à l'autre, comme dans le
prototype.

### 5.4 Progression par paliers

- Palier 0 = valeurs de base ; palier k = valeurs de base surchargées par
  `item.stages[k - 1]`.
- `activeStage(program, startedOn, today)` : dernier palier dont la date est
  passée. `day` relatif à `SavedProgram.startedOn` (par défaut le jour de la
  première séance, modifiable) ; `date` absolue.
- L'aperçu et le lecteur affichent un sélecteur de palier (comme le bouton
  30 s / 40 s du prototype), pré-réglé sur le palier actif.

### 5.5 Lecteur (machine à états)

`createPlayer(steps, clock)` avec une horloge injectée (`performance.now` en vrai,
horloge factice en test).

- État : `{ index, elapsedMs, running, finished }` exposé en signals.
- Le temps écoulé est **calculé à partir des timestamps**, pas en comptant des
  ticks : un tick à 100 ms ne dérive pas, et si l'onglet a été masqué, le lecteur
  rattrape les étapes manquées sans jouer leurs signaux.
- Commandes : `start`, `pause`, `toggle`, `next`, `prev` (revient au début de
  l'étape si plus de 2 s écoulées, sinon à l'étape précédente), `restart`,
  `jumpToItem(i)`, `done()` pour une étape `manual`.
- Événements `stepStart`, `second`, `tempoPhase`, `finish` : la couche `cues/`
  s'y abonne (bips, voix, vibration Android) ; le moteur n'en sait rien.
- Wake Lock pris au démarrage, relâché en pause ou à la fin, repris au retour
  de visibilité. `AudioContext` créé au premier geste (exigence iOS).
- Clavier : Espace lecture/pause, ← →, `R` recommencer, Échap ferme les dialogues.

---

## 6. Écrans et navigation

### 6.1 Routes (fragment)

| Route                             | Écran                                                                                                            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `#/`                              | Accueil : reprendre le dernier programme, mes programmes, créer, exemple                                         |
| `#/exercises`, `#/exercises/<id>` | Bibliothèque et fiche d'un exercice                                                                              |
| `#/new`, `#/edit/<payload>`       | Constructeur ; le brouillon est réécrit dans l'URL (`replaceState`, debounce 300 ms)                             |
| `#/p/<payload>`                   | Aperçu : titre, notes, liste, durée, palier, Démarrer, Partager, QR, Imprimer, Calendrier, Modifier, Enregistrer |
| `#/p/<payload>/play`              | Lecteur, puis fin de séance                                                                                      |
| `#/p/<payload>/print`             | Fiche imprimable                                                                                                 |
| `#/programs`                      | Mes programmes                                                                                                   |
| `#/history`                       | Historique, série, courbe                                                                                        |
| `#/settings`                      | Langue, thème, son, voix, export/import, avertissement, licences, version                                        |
| `#/dev/poses`                     | Atelier des poses (build de dev seulement)                                                                       |

Une séance jouée depuis un lien enregistre automatiquement le programme dans
« Mes programmes » (dédoublonné par empreinte du payload), pour rattacher
l'historique. Le programme reste supprimable.

### 6.2 Lecteur, mobile (minuteur en haut)

```text
┌────────────────────────────────┐
│ ←  Genou du soir      2/6  ⋮   │
│ ▓▓▓▓▓▓▓░░░░░░░░░░░  reste 8:12 │
├────────────────────────────────┤
│          ╭────────╮            │
│         │  Tenez   │           │
│         │   24     │           │
│         │ Gauche 2/4│          │
│          ╰────────╯            │
│   (G)(D)(G)(D)(G)(D)(G)        │
│  [◀]  [   Pause   ]  [▶]  [↺]  │
│  Ensuite : jambe droite        │
├────────────────────────────────┤
│ ┌────────────────────────────┐ │
│ │     schéma (diaporama)     │ │
│ └────────────────────────────┘ │
│ Profil · muscle étiré    ▬ ▬   │
├────────────────────────────────┤
│ Ischio-jambiers                │
│ Arrière de la cuisse           │
│ 1. Allongé sur le dos, …       │
│ 2. Monter la jambe tendue …    │
│ ▸ Variante   ▸ Précautions     │
└────────────────────────────────┘
```

### 6.3 Lecteur, ordinateur (deux colonnes)

```text
┌──────────────────────────────────────────────────────────────────────┐
│ kine-routine · Genou du soir                       FR/EN  ☀/☾  ⚙     │
│ [Quadriceps][Ischio ▓▓░][Moyen fessier][Piriforme][Pont][Pas lat.]   │
├───────────────────────────────────────────┬──────────────────────────┤
│ ┌───────────────────────────────────────┐ │        ╭────────╮        │
│ │                                       │ │       │  Tenez   │       │
│ │          schéma (diaporama)           │ │       │   24     │       │
│ │                                       │ │       │Gauche 2/4│       │
│ └───────────────────────────────────────┘ │        ╰────────╯        │
│ Profil · muscle étiré en rouge     ▬ ▬    │ (G)(D)(G)(D)(G)(D)(G)    │
│                                           │ [◀] [  Pause  ] [▶] [↺]  │
│ Ischio-jambiers                           │ ☑ Bips ☑ Voix  reste 8:12│
│ Arrière de la cuisse                      │ Ensuite : jambe droite   │
│ 1. Allongé sur le dos, sangle sous le pied│                          │
│ 2. …                                      │ Note du kiné : …         │
└───────────────────────────────────────────┴──────────────────────────┘
```

### 6.4 Constructeur

Mobile : deux onglets, barre fixe en bas.

```text
┌────────────────────────────────┐
│ [Bibliothèque] [Programme (3)] │
├────────────────────────────────┤
│ 🔍 rechercher…                 │
│ Zone: (genou)(hanche)(dos)…    │
│ Type: (étirement)(renfo.)…     │
│ ┌──────┐ Piriforme       [+]   │
│ │schéma│ hanche · allongé      │
│ └──────┘                       │
│ ┌──────┐ Pont fessier    [+]   │
│ └──────┘                       │
├────────────────────────────────┤
│ ≈ 14 min · 3 exercices [Aperçu]│
└────────────────────────────────┘
```

Ordinateur : bibliothèque à gauche, programme à droite.

```text
┌────────────────────────────┬─────────────────────────────────────────┐
│ 🔍 rechercher…             │ Titre [Genou du soir                  ] │
│ Zone  (genou)(hanche)…     │ Notes [Tension 4-5/10, jamais de douleur]│
│ Type  (étirement)…         │ Paliers [+ ajouter]   Jours [L M M J V S D] 19:30 │
│ Position (debout)(allongé) │ ┌ ≡ 1. Quadriceps debout          ↑ ↓ ✕ ┐│
│ Matériel (sangle)…         │ │ (●) Tenue ( ) Répétitions             ││
│                            │ │ Tenue [30] s  Séries [3] par côté     ││
│ ┌────┐ Quadriceps     [+]  │ │ Côtés [Alternés ▾] début [Gauche ▾]   ││
│ ┌────┐ Ischio-jambiers [+] │ │   + [1] série à [Gauche ▾]            ││
│ ┌────┐ Moyen fessier  [+]  │ │ ▸ Repos 0 s · Mise en place 10 s · …  ││
│ ┌────┐ Piriforme      [+]  │ │ Palier 2 : tenue [40] s     ≈ 4 min   ││
│ ┌────┐ Pont fessier   [+]  │ └───────────────────────────────────────┘│
│ ┌────┐ Pas latéraux   [+]  │ ┌ ≡ 2. Ischio-jambiers …                 ┐│
│                            │ ≈ 18 min      [Aperçu] [Partager] [Enregistrer] │
└────────────────────────────┴─────────────────────────────────────────┘
```

- Recherche insensible aux accents et à la casse, sur le nom FR et EN, la zone
  et les tags. Filtres : ET entre familles, OU dans une famille.
- Réordonnancement : poignée de glisser (pointer events, sans dépendance) **et**
  boutons ↑ ↓ pour le clavier et les lecteurs d'écran.

### 6.5 Fin de séance

```text
        ✦  confettis  ✦
┌──────────────────────────────┐
│           Bravo !            │
│ 6 exercices · 34 séries      │
│ 18 min · série de 5 jours    │
│ Douleur    0 ─────●──── 10   │
│ Difficulté 0 ───●────── 10   │
│ Commentaire [              ] │
│ [Enregistrer]   [Passer]     │
└──────────────────────────────┘
```

### 6.6 Historique

Série de jours consécutifs (sur les jours prévus par `schedule` s'il existe,
sinon jours calendaires ; le jour en cours ne casse pas la série), courbe SVG
douleur et difficulté sur 30 ou 90 jours, liste des séances avec suppression.

---

## 7. i18n, PWA, accessibilité, mouvement réduit

### i18n

- Dictionnaires `fr.ts` (référence) et `en.ts` typé `typeof fr` : une clé
  manquante casse `tsc`. Pluriels via `Intl.PluralRules`, durées et dates via
  `Intl`.
- Langue : réglage, sinon `navigator.languages` (premier `fr*` ou `en*`), sinon
  anglais. `<html lang>` mis à jour. La voix suit la langue de l'interface
  (`fr-FR` ou `en-US`), voix choisie parmi `speechSynthesis.getVoices()`
  (chargées en asynchrone).
- Textes des exercices : `Localized`. Titre et notes d'un programme restent dans
  la langue du kiné (`lang` sert au `lang` HTML de ces blocs).

### PWA

- `vite-plugin-pwa`, `generateSW`, précache de tout le build (JS, CSS, polices,
  icônes) : l'app entière marche hors ligne, liens partagés compris puisque le
  programme est dans le fragment.
- `registerType: 'prompt'` : une nouvelle version s'annonce par un toast
  « Mettre à jour », **jamais rechargée pendant une séance**.
- Manifest : `scope` et `start_url` `/kine-routine/`, `display: standalone`,
  couleurs du thème, icônes 192/512 et maskable.
- `navigator.storage.persist()` demandé au premier enregistrement. Safari efface
  le stockage d'un site non installé après 7 jours sans visite : l'app invite à
  l'installer et à exporter.

### Accessibilité

- Cibles ≥ 44 px, focus visible, contraste AA dans les deux thèmes.
- Dialogues en `<dialog>` natif (piège du focus, Échap).
- Lecteur : zone `aria-live="polite"` qui annonce les changements d'étape, pas
  chaque seconde ; le nombre affiché est `aria-hidden` ; boutons nommés.
- Schémas : `role="img"` + `aria-label` (exercice, vue) ; les instructions texte
  restent la source complète.
- Tout est faisable au clavier, y compris le réordonnancement.

### `prefers-reduced-motion`

Pas de confettis, pas de transition de l'anneau, pas de fondu ni d'avance
automatique du diaporama (vues changées à la main), schéma statique sur la pose
`end` (le rythme reste donné par les bips et le compteur).

### Thèmes

`light-dark()` et tokens CSS repris du prototype ; bandeau du minuteur sombre
dans les deux thèmes ; réglage clair, sombre ou système.

---

## 8. Rendu et animation des schémas

- `Figure` reprend l'ordre de dessin du prototype : props de fond (sol, tapis,
  mur), membres `far` en gris avec articulations, bloc de torse (vue de dessus),
  sangle ou élastique, halo puis trait des membres `near` (torse, jambes, bras),
  marques musculaires en rouge, articulations, points et flèches, tête avec halo.
- Épaisseurs par `part` (torse 11, jambe 10, bras 6,5, sangle 2,5) et couleurs
  par variables CSS : même rendu en clair, en sombre et à l'impression.
- `geometry.ts` : `pointAt(polyline, t)` pour ancrer marques et points ;
  `lerpPose(a, b, t)` interpole point par point (mêmes clés, même nombre de
  points, garanti par la validation) ; easing `easeInOutSine`.
- Animation : `requestAnimationFrame` piloté par le temps du lecteur, pas par une
  boucle indépendante, pour rester synchrone avec les bips.
- Diaporama : vues en fondu toutes les 4 s, pastilles pour choisir ; un choix
  manuel suspend l'avance automatique pendant l'étape en cours.
- Dans la bibliothèque, la fiche et l'impression : pose `end`, plus `start` à
  côté quand la vue est animée.
- Les 4 poses du prototype sont converties au nouveau format (polylignes →
  membres nommés, marques absolues → marques ancrées) ; le pont fessier et les
  pas latéraux sont dessinés avec une pose `start` et une pose `end`.

---

## 9. Tests, lint, CI, déploiement

### Tests Vitest

| Module               | Cas                                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `engine/sides`       | Chaque `SidePlan`, série supplémentaire, bilatéral                                                                                                        |
| `engine/steps`       | Séquence et durées du programme du prototype (56 étapes et durée identiques au prototype), rest à 0 omis, enchaînement d'éléments, exercice inconnu sauté |
| `engine/tempo`       | Phases et numéro de répétition aux bornes, tempo avec paliers à 0                                                                                         |
| `engine/progression` | Palier actif par jour relatif et date absolue, surcharges par élément                                                                                     |
| `engine/player`      | Horloge factice : avance, pause, `prev` < 2 s et > 2 s, rattrapage après masquage, `manual`                                                               |
| `codec`              | Aller-retour, liens figés v1, budget de taille, base64 cassé, JSON invalide, version future, plafond de décompression                                     |
| `exercises`          | Validation de tous les exercices (section 3), cas invalides construits à la main                                                                          |
| `storage`            | Migrations, repli mémoire, import partiel ou corrompu, dédoublonnage                                                                                      |
| `calendar/ics`       | `RRULE` quotidienne et hebdomadaire, échappement, fins de ligne CRLF                                                                                      |
| `figure/geometry`    | `pointAt`, `lerpPose`                                                                                                                                     |

Quelques tests de composants (`happy-dom`) sur le lecteur et le constructeur ;
un smoke test Playwright est prévu après la v1 (roadmap).

### Lint et hooks (prek)

Base commune du dépôt : `pre-commit-hooks`, codespell, yamllint,
markdownlint-cli2, zizmor, committed (`commit-msg`), puis en hooks locaux Biome,
`tsc --noEmit` et `vitest run`. `PLAN.md` (français) exclu de codespell.
`mise run lint` = `prek run --all-files`.

### `mise.toml`

`minimum_release_age = "7d"`, outils `node = "lts"`, `prek`, `zizmor`,
`committed` ; tâches `install` (`npm ci` + `prek install …`), `lint`, `test`,
`dev` (`vite`), `build`, `preview`.

### CI (`ci.yml`)

Sur pull request et push : jobs `Lint` (prek), `Tests` (typecheck, Vitest avec
couverture), `Build` (`vite build`, artefact conservé 7 jours). Job
`dependabot` final qui appelle `Aohzan/.github/.github/workflows/dependabot-merge.yaml`
épinglé par SHA. `permissions: {}`, `timeout-minutes`, `persist-credentials: false`.

### Release et déploiement (`release.yml`)

Sur push de `main` (concurrence sans annulation) :

1. semantic-release (`conventionalcommits`, `tagFormat: v${version}`, changelog,
   exec `scripts/release.sh` qui écrit la version dans `package.json`, git,
   github) avec `RELEASE_TOKEN`.
2. Si une version est publiée : build avec la version injectée
   (`import.meta.env.VITE_APP_VERSION`, affichée dans les réglages),
   `actions/upload-pages-artifact`, puis `actions/deploy-pages` dans un job
   `environment: github-pages` avec `pages: write` et `id-token: write`.
   Pas de release (`docs`, `ci`, `chore`, `build`) = pas de redéploiement.

Réglages GitHub : dépôt public (Pages gratuit), Pages en source « GitHub
Actions », `RELEASE_TOKEN` en secret Actions et Dependabot, auto-merge et
suppression des branches activés, ruleset sur `main` (checks `Lint`, `Tests`,
`Build`).

### Dependabot

`npm` (préfixe `fix` pour les dépendances d'exécution, `build` pour les outils de
dev, `conventional-changelog-conventionalcommits` majeur ignoré) et
`github-actions` (`ci`) ; hebdomadaire, cooldown 7 jours.

---

## 10. Lots livrables et roadmap

Chaque lot = une PR, peu de commits Conventional Commits, rebasée ; chaque lot
fusionné produit une release et un déploiement utilisable.

| Lot                                    | Contenu                                                                                                                                                                                                                         | Livré à la fin                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **0. Socle**                           | Création du dépôt `Aohzan/kine-routine`, commit initial sur `main` ; Vite + Preact + TS, Biome, Vitest, mise, prek, committed, semantic-release, CI, déploiement Pages, README, AGENTS.md, CLAUDE.md, LICENSE ; réglages GitHub | Une page vide déployée, la chaîne complète qui tourne         |
| **1. Domaine et exercices**            | Types, schémas Valibot, `defineExercise`, registre, validation au build, 6 exercices FR/EN, `Figure` statique, diaporama, atelier des poses, i18n, thèmes, bibliothèque et fiche                                                | Bibliothèque consultable avec filtres et schémas              |
| **2. Lien et lecteur**                 | Codec v1, routeur, aperçu, moteur (tenue, côtés), lecteur (anneau, contrôles, clavier, bips, voix, Wake Lock), fin de séance (confettis, Bravo), avertissement médical                                                          | Le programme du prototype jouable via un lien écrit à la main |
| **3. Constructeur et partage**         | Constructeur (recherche, filtres, réglages, réordonnancement, durée), Partager natif ou copie, QR code en dialogue, Mes programmes, enregistrement automatique                                                                  | Un kiné compose et partage un programme                       |
| **4. Historique et ressenti**          | `SessionRecord`, saisie du ressenti, série, courbe, export/import JSON, `storage.persist()`                                                                                                                                     | Suivi dans le temps                                           |
| **5. Répétitions et animation**        | Mode répétitions avec rythme et sans rythme, `tempoPhase`, bips de phase, comptage vocal, interpolation des poses, animation pendant la mise en place                                                                           | Pont fessier et pas latéraux guidés                           |
| **6. Paliers, impression, calendrier** | Paliers relatifs et absolus, sélecteur de palier, fiche imprimable A4 avec schémas, notes et QR code, export `.ics` avec `RRULE`                                                                                                | Le kit complet pour le kiné                                   |
| **7. PWA et finitions**                | Service worker, manifest, icônes, toast de mise à jour, audit accessibilité et Lighthouse, CONTRIBUTING finalisé                                                                                                                | Fin du périmètre v1                                           |

Note : semantic-release démarre à `1.0.0` dès le premier `feat` (lot 1). La
« v1 » désigne ici le périmètre fonctionnel, pas un numéro de version.

### Roadmap après la v1

1. Contenu
   1. a. Plus d'exercices (genou, dos, épaule, cheville), revus par un kiné.
   1. b. Programmes types par zone, à copier dans le constructeur.
   1. c. Schéma en miroir pour le côté droit.
2. Suivi
   2. a. Ressenti par côté (gauche/droite).
   2. b. Rapport d'observance imprimable ou PDF pour le rendez-vous chez le kiné.
3. Qualité
   3. a. Smoke tests Playwright (lien → lecture → fin) sur Chromium et WebKit.
   3. b. Lighthouse CI avec budget de taille du bundle.
4. Ouverture
   4. a. Autres langues (structure i18n déjà prête).
   4. b. Synchronisation entre appareils sans serveur (fichier, ou gist optionnel).

---

## 11. Décisions et questions ouvertes

### Décidé

1. **Ressenti** : deux échelles optionnelles de 0 à 10, douleur et difficulté,
   plus un commentaire ; une courbe par échelle dans l'historique.
2. **Répétitions sans rythme** : étape `manual` avec bouton « Fait » et
   chronomètre croissant ; 3 s par répétition pour l'estimation de durée.
3. **Déploiement** : seulement quand semantic-release publie une version.
4. **Licences** : code sous MIT ; schémas et textes des exercices sous
   **CC BY-NC-SA 4.0** (attribution, pas d'usage commercial, dérivés sous la même
   licence) dans `LICENSE-CONTENT.md`. Copyright « (c) 2026 Matthieu » dans les
   deux, comme tes autres dépôts. Le README et `CONTRIBUTING.md` précisent qu'une
   contribution d'exercice est acceptée sous ces deux licences. L'app affiche les
   licences et le copyright dans les réglages et en pied de la fiche imprimable.

### Choix par défaut, appliqués sauf avis contraire

1. Ids d'exercices en anglais kebab-case (`hamstring-stretch-strap`).
2. Paliers définis par élément (le pont fessier reste à 10 s quand les
   étirements passent à 40 s).
3. Un lien joué s'enregistre automatiquement dans « Mes programmes ».
4. Valeurs par défaut à faire confirmer par ton kiné : pont fessier 5 tenues de
   10 s par jambe en alternance ; pas latéraux 1 série de 5 allers-retours.
5. Polices du prototype (Barlow Condensed, Inter) auto-hébergées.
6. Dépôt public dès le lot 0 (nécessaire pour Pages sur un compte gratuit).
7. Outillage : Biome pour le lint et le format, Valibot, `uqr`, routeur et i18n
   maison, stockage en `localStorage` versionné.
