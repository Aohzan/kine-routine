# kine-routine

Build a physiotherapy exercise program, share it by link or QR code, and follow
it with a guided timer: beeps, voice, animated figures, the screen kept awake.

> 🇫🇷 Composez un programme d’exercices de kiné, partagez-le par lien ou QR
> code, et suivez-le avec un minuteur guidé : bips, voix, schémas animés, écran
> maintenu allumé. L’application est en français et en anglais.

**<https://aohzan.github.io/kine-routine/>**

| Program | Session | History | Exercises |
| :-: | :-: | :-: | :-: |
| <img src="docs/screenshots/program.webp" alt="Program overview" width="180"> | <img src="docs/screenshots/session.webp" alt="Guided session" width="180"> | <img src="docs/screenshots/history.webp" alt="History chart" width="180"> | <img src="docs/screenshots/exercises.webp" alt="Exercise library" width="180"> |

> [!IMPORTANT]
> kine-routine does not replace a health professional. Follow the program your
> physiotherapist gave you, and stop an exercise that causes pain.
>
> kine-routine ne remplace pas l’avis d’un professionnel de santé. Suivez le
> programme de votre kiné et arrêtez un exercice qui fait mal.

## Features

- Exercise library with tags (body area, type, position, equipment) and
  illustrated sheets, in French and English.
- Program builder: holds or repetitions, sets, sides (alternate, one after the
  other, a single side), setup and rest times, notes, drag to reorder.
- Guided timer with beeps, voice and figures, the screen kept awake; keyboard
  shortcuts on a computer.
- Sharing by link, native share sheet or QR code; programs saved on the device
  once played.
- Session history with pain and difficulty ratings, streak and chart, JSON
  export and import.
- Installable on the home screen of a phone or tablet.

## Roadmap

1. Repetitions with a rhythm: phase beeps, spoken count, animated figures.
2. Stages: settings that change after a number of days or on a date.
3. Printable program sheet and calendar reminder (`.ics`).
4. Offline use (service worker) with an update notice.
5. More exercises, reviewed by a physiotherapist, and ready-made programs.

## Privacy

There is no server. A program lives in the fragment of its link (the part after
`#`), which browsers never send to GitHub Pages. Saved programs and the session
history stay in the browser storage. A shared link still carries the program,
notes included, through the messaging app used to send it.

## Development

Tools come from [`mise.toml`](mise.toml).

```sh
mise install
mise run install   # npm dependencies and git hooks
mise run dev       # Vite dev server
mise run lint      # every linter, through prek
mise run test      # Vitest
mise run e2e       # Playwright, in its official container image
mise run build     # type-check and build in dist/
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
semantic-release publishes a version and deploys the site on each `feat` or
`fix` merged into `main`.

## License

- Code: [MIT](LICENSE).
- Exercise texts and figures: [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).
