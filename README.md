[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/khususcrypto0000-coder/turkey-escape-game-makefun/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/khususcrypto0000-coder/turkey-escape-game-makefun/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Wattle's Great Escape

Thanksgiving is coming. Farmer Bram has the oven on and the carving knife out — and Wattle the turkey says **NO**. Run 1800 metres from the farmyard, through the barn, past the glowing kitchen oven, and burst through the forest gate to freedom.

## How it plays

- **Run, jump, dash, hide.** Arrow keys / WASD nudge, **Space** (or click) jumps, **Shift** dashes through danger, **H** hides in a haystack when the farmer is searching.
- **A farmer who hunts you.** Farmer Bram patrols, chases when he spots you, searches the haystacks when he loses you, and corners you when he gets close. Fall behind and he catches up.
- **Three stages that get harder.** The sunny farmyard (fences, puddles, corn), the barn (crates, hiding hay, golden corn), the kitchen (a hot oven and carving knives falling from above).
- **Score and lives.** Corn is +50, golden corn +150, clearing obstacles +10, feathers restore a heart. Three hearts — a knife, a fence or the oven costs one. Get caught and it's dinner time; reach the gate and Thanksgiving is cancelled.
- **Sound, all synthesized.** Gobbles, flaps, alarms and a little autumn tune — WebAudio only, no audio files. **M** mutes.
- **Best score** is saved locally, so there is always a reason to run again.

## Run it

No build step, no network — plain static files. Serve `game/` with any static server and open `game/index.html` in a desktop browser:

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Or: `npx serve game`, `python3 -m http.server -d game`, any static host works.

## Files

- `game/index.html` — page shell
- `game/main.js` — game loop, states, spawning, collisions
- `game/turkey.js` — Wattle: movement, jump, dash, hide
- `game/farmer.js` — Farmer Bram: patrol / chase / search / corner AI
- `game/levels.js` — the three stages and obstacle definitions
- `game/render.js` — all canvas art: turkey, farmer, farm, barn, kitchen, HUD, screens
- `game/audio.js` — WebAudio sound effects and music
- `game/input.js` — keyboard + mouse input
- `game/style.css` — page chrome

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
