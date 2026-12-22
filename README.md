![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/durov001/best-escape-room-game-20261221-1600/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/durov001/best-escape-room-game-20261221-1600/reward.svg)

# BAGGAGE CLAIM — the carousel only stops for what you leave on it

An escape room game for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

One baggage hall at night, one giant carousel, three locks, one claim gate.
Every lock you open reverses the belt. The red tag with the locker code
passes once — wedge the trolley into the belt to hold it still and read the
tag, and the blue case falls down the chute and is gone.

- The tag reads 4-1-? — the last digit hides under the flap until the belt
  is held the full four seconds.
- Locker 7 keypad takes the tag code and gives the brass key.
- The steel case padlock takes the key and gives the counterweight.
- The scale dial wants 23.0 kg, then the claim gate opens.
- 12 terminals · 36 locks · 124 cases. Every terminal, the belt only stops
  for what you leave on it.

## Play

Serve `game/` with any static file server and open `index.html` in desktop
Chrome. Real Three.js WebGL, no network.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to the
output and writes `dossier.json` with the kit's canonical `buildDossier`.

Built for make.fun by @pemula. MIT licensed.
