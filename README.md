# turkey-run-game-20261128-entry

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/hyde1990/turkey-run-game-20261128-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/hyde1990/turkey-run-game-20261128-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash — Turkey's Great Escape: Tom the turkey is on the Thanksgiving menu — outrun Farmer Bram through the farmyard, hide in the hay, dodge the carving knives, jump the roasting oven, and escape the kitchen before dinner is served. Three stages: Farmyard → Barn → Kitchen. Reach 900 m to escape. You have 3 lives; every hit lets the farmer gain on you. Corn is points, golden corn buys breathing room. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=./output node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=witty-condor-29&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

## How to play

- **← → / A D** — run slower / faster
- **Space / ↑ / W** — jump (over fences and the oven)
- **↓ / S** — hide behind a hay bale (the farmer loses you)
- **Shift** — dash
- **P** — pause · **M** — mute · **Click** — start / restart

Play it locally with `node serve.ts`, then open http://localhost:8080. No build step, no network requests — plain static files under `game/`.
