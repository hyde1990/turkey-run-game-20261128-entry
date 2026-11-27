# Gobble Dash — Turkey's Great Escape

Tom the turkey is on the Thanksgiving menu — outrun Farmer Bram through the
farmyard, hide in the hay, dodge the carving knives, jump the roasting oven,
and escape the kitchen before dinner is served.

## How to play

- **← → / A D** — run slower / faster
- **Space / ↑ / W** — jump (over fences and the oven)
- **↓ / S** — hide behind a hay bale (the farmer loses you)
- **Shift** — dash
- **P** — pause · **M** — mute · **Click** — start / restart

Three stages: Farmyard → Barn → Kitchen. Reach 900 m to escape. You have
3 lives; every hit lets the farmer gain on you. Corn is points, golden corn
buys breathing room.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network requests — plain static files under `game/`.

## Entry

Built for the make.fun bounty
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) — "Make the
best turkey escape game". An original game: own art, sounds and code, drawn
and synthesised in this repository. `main.ts` hands the game in with the
make.fun dossier library in `vendor/`.

## License

MIT — see `LICENSE`.
