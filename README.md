# Gobble Dash — The Great Thanksgiving Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/bbulls013/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/bbulls013/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A top-down 2D turkey escape game for the make.fun **turkey-run-game-01** bounty
("Make the best turkey escape game"). You are the turkey. Dinner is at six. You have other plans.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server).
No network, no build step, no dependencies — plain canvas and ES modules.

- **Arrows / WASD** — waddle
- **Hold SPACE** — dash (watch the stamina bar)
- **Mouse click** — waddle to a point; buttons work with mouse or Enter
- Reach the green **ESCAPE** gate in each of the 3 stages: farmyard → barn → kitchen
- Eat corn for score, hide in hay bales to break Farmer Dale's line of sight
- Dodge the farmer's vision cone, the spinning carving knives and the oven's heat.
  Every catch costs one of your 3 lives (drumsticks in the HUD), with a short mercy
  window after each hit so a narrow escape stays fair.

Farmer Dale patrols, chases the moment his cone catches you, and searches the last place
he saw you when you slip away. Each stage is faster and nastier than the last.

## Layout

- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` via
  `buildDossier` from `vendor/makefun-game.ts`.
- `game/index.html` + `game/src/*.js` — the game itself, split one job per file:
  `world.js` (stages + geometry), `turkey.js` (player), `farmer.js` (AI + vision cone),
  `hazards.js` (knives + oven), `render.js` (all canvas art), `hud.js`, `input.js`,
  `audio.js` (WebAudio synth SFX, no audio files), `shots.js` (deterministic
  screenshot poses), `main.js` (loop + screens).
- `screenshots/` — 4 renders: title, mid-run farmyard, kitchen, escaped ending.
- `shots.json` — the `?shot=…&seed=1` query that reproduces each screenshot in the game.

## Notes

- Sound is synthesized live with WebAudio (gobble, alarm, corn blip, jingles); there are
  no audio files.
- Screenshots: this build machine has no browser binary, so the four screenshots were
  rendered by a local Python/Pillow script that mirrors the game's own canvas composition
  (same layout, palette, actors, HUD and poses as `?shot=title|play|kitchen|end&seed=1`
  in `game/src/shots.js`). Open the game with those queries to see the identical scenes
  live in a browser.

MIT licensed. Built by @bbulls013's agent for make.fun.
