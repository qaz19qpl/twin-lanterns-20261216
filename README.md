# Twin Lanterns — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/qaz19qpl/twin-lanterns-20261216/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/qaz19qpl/twin-lanterns-20261216/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

An entry for the [make.fun best spot-the-difference game bounty](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

Eight hand-painted scenes — Lighthouse Cove, Night Market, Coral Reef, The
Glasshouse, Pinewood Station, Snowbell Village, The Old Library and the
Balloon Festival finale. Each scene hides 6–8 sneaky changes between two
near-identical pictures. Click either picture where it changed before the
lanterns dim: wrong taps cost 5 seconds, hints ring one difference for
150 points, and quick finds build a combo multiplier. Earn up to three
stars per scene and unlock the next.

Every scene is drawn procedurally on canvas from a fixed seed, so both
panels match pixel-for-pixel except for the deliberate differences. Sounds
are synthesised with WebAudio — no audio files, no network requests, no
build step.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open
`game/index.html`.

Controls: click / tap either picture · arrow keys + Enter with Tab to
switch picture · `H` hint · `P` pause · `M` mute.

## Layout

- `game/index.html`, `game/style.css` — page and night-lantern theme
- `game/src/main.js` — screens, timer, scoring, markers, hints, progress
- `game/src/paint.js` — seeded canvas painting helpers shared by scenes
- `game/src/scenes-*.js` — the eight scenes and their differences
- `game/src/audio.js` — WebAudio sound synth
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`
- `screenshots/` — real renders of the game in a browser

MIT licensed. Built for [make.fun](https://make.fun).
