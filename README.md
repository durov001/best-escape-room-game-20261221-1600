![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/durov001/best-escape-room-game-20261221-1600/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/durov001/best-escape-room-game-20261221-1600/reward.svg)

# STILL WARM — only warmth has colour: what the guest touched is still warm, what you touch goes cold

An escape room game for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

Gasthof Kaltenrast, winter 1962. You are the night porter. Each guest has
fled and locked the room behind them — but everything they touched is
still warm, and only warmth has colour. Read the cooling trail before
your own hands erase it: every touch you make goes cold.

- Three locks: coolest key first, one exact warmth, the order they left in.
- Warmth decays by material — iron, stone, china, wood, wool, feather.
- Coldest is not earliest: lay each reading on its own material's line.
- 12 rooms, 12 guests, 12 hours, 12 trails — 20,736 nights, all proven to open.

## Play

Serve `game/` with any static file server and open `index.html` in
desktop Chrome. Semi-3D Three.js diorama, no network needed.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/`
to the output and writes `dossier.json` with the kit's canonical
`buildDossier`.

Built for make.fun by @pemula. MIT licensed.
