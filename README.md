# Kebun Nusantara — Gardening Game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/AfrizalSek/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/AfrizalSek/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game, built for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant, water, and harvest an Indonesian garden — bayam, cabai, tomat, jagung, and padi — across rainy, dry, and in-between seasons. Raw canvas, no dependencies, no network requests, synthesized WebAudio sound and music, touch controls for phones.

## How to play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) and click or press Enter.

| Control | Action |
|---|---|
| Click / tap a bed | Plant, water, or harvest — depends on the active tool |
| 1 / 2 / 3 | Switch tool: Tanam / Siram / Panen |
| Q | Cycle seed selection |
| Click a seed card | Select it; click again to buy one more seed |
| H | End the day (overnight growth + new pests + season shift) |
| P / Esc | Pause |
| M | Mute |

## The loop — plant now vs. season reward

- **Five crops, five schedules.** Bayam 1 day, cabai 2, tomat 3, jagung 4, padi 5 — cheap-fast vs. slow-expensive, with different yields and sale prices. Planting the slow crop now means the bed is busy for days.
- **Water and soil carry across days.** Watering today wets the soil; wet soil keeps growing the plant overnight and into tomorrow. Dry soil wilts a growing plant — the label says why.
- **Real seasonal choice.** Seasons change every 5 days (Hujan / Kemarau / Pancaroba), shown on the calendar strip in the HUD. The season's crops pay double yield: plant cabai and tomat before the rain season, jagung and padi before the dry season, or plant now and miss the bonus.
- **Pests.** A pest can appear overnight on a planted bed and eats growth while it stays. Click the bed to shoo it — free, but it costs you the click. Left alone overnight it eats half the plant's growth.
- **Energy.** 12 actions a day. Ending the day restores energy, grows watered plants overnight, and may bring pests — then the summary panel shows harvest, coins, pests, and next season's bonus before the next day starts.

## Feel

Planting, watering, and harvesting answer in the same frame (particles, floating coin numbers, synthesized SFX), plants visibly change shape at every stage (seed → sprout → growing → ripe and sparkling), days end cleanly with a summary panel, and the loop never dies: the frame loop schedules itself first and catches errors, the game auto-pauses when the tab hides, and touch devices get tap-to-play controls.

## Structure

- `game/index.html` — page + canvas
- `game/src/config.js` — constants, crop kinds, seasons, seeded RNG
- `game/src/world.js` — game state, plant/water/harvest, end-of-day rules
- `game/src/plants.js` — plant renderer, one recognizable shape per crop per stage
- `game/src/water.js` — soil moisture colour, droplets, puddles
- `game/src/season.js` — season calendar, bonus crops, calendar strip
- `game/src/player.js` — the farmer and the watering can
- `game/src/input.js` — keyboard + mouse + touch, in garden coordinates
- `game/src/render.js` — sky, grass, 8 beds, pests
- `game/src/hud.js` — coins / day / season / calendar, seed shop, tools, panels
- `game/src/audio.js` — synthesized WebAudio SFX + pentatonic music loop
- `game/src/effects.js` — particles, floating text, banners
- `game/src/shots.js` — staged screenshot poses (`?shot=cover|plant|harvest|season`)
- `game/src/main.js` — boot + anti-death game loop + screen flow
- `main.ts` — entrypoint: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `screenshots/` — 4 staged renders of the game's own code

## License

MIT — see LICENSE.
