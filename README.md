# Lantern Yard — Shape-the-Move Soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/mamulokan/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/mamulokan/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete 7v7 soccer game for the desktop browser: Ember Athletic vs Tidal Rovers at Lantern Yard. Shape a move with mouse-aimed passes and through-passes into space, press in packs, charge rising shots, and manage per-player stamina across two halves to full time.

## Play

Serve the `game/` folder with any static server, or run:

```sh
node serve.ts
```

Then open the local address it prints in desktop Chrome. The game runs fully offline from its own files.

## Controls

- WASD / Arrows — move
- Mouse — aim reticle
- J / Click — pass to reticle
- K — through-pass into space
- Hold L / Right-click — charge shot, release to shoot
- Space — press / tackle
- Shift — sprint (defend) / focus time (attack)
- Q — switch player · P — pause · R — restart
- 1 / 2 / 3 — difficulty · T — match length (menu) · M — mute

## Structure

- `game/src/pitch.js` — pitch geometry, markings and goals
- `game/src/players.js` — squads, formations and kit rendering
- `game/src/ball-physics.js` — ball travel, rising shots and goal detection
- `game/src/ai-pressing.js` — pressing traps, shape and AI decisions
- `game/src/stamina.js` — per-player stamina economy
- `game/src/crowd.js` — fans, confetti and excitement
- `game/src/scoreboard.js` — scoreboard, clock, banners and panels
- `game/src/match-clock.js` — halves and match minute
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized WebAudio sound
- `game/src/shots.js` — staged screenshot scenes
- `game/src/main.js` — match loop orchestration

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All team names, the stadium and art are original to this entry.
