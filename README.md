# kine-routine

Build a physiotherapy exercise program, share it by link or QR code, and follow
it with a guided timer: beeps, voice, animated figures, the screen kept awake.

**<https://aohzan.github.io/kine-routine/>**

Work in progress: the app is being built, see [PLAN.md](PLAN.md) (in French).

> [!IMPORTANT]
> kine-routine does not replace a health professional. Follow the program your
> physiotherapist gave you, and stop an exercise that causes pain.

## Features

- Exercise library with tags (body area, type, position, equipment), in French
  and English.
- Program builder: holds or repetitions with a rhythm, sets, sides, rest.
- Guided timer with beeps, voice and animated figures.
- Sharing by link, native share sheet or QR code.
- Local history with pain and difficulty ratings, JSON export.
- Installable and usable offline (PWA), printable program sheet, calendar
  reminder (`.ics`).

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
mise run build     # type-check and build in dist/
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
semantic-release publishes a version and deploys the site on each `feat` or
`fix` merged into `main`.

## License

- Code: [MIT](LICENSE).
- Exercise texts and figures: [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).
