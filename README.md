![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/durov001/best-escape-room-game-20261221-1600/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/durov001/best-escape-room-game-20261221-1600/reward.svg)

# RE-CUT — every lock re-cuts your key

An escape room game for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

One room, three locks, one brass key with five teeth. Every lock you open
files one tooth down, so the key that comes out is never the key that went in.
Open them in the wrong order and the last door has no key left.

- The painting's five chimneys are the clue in plain sight: their heights are
  the blank key's profile.
- The cabinet padlock takes the untouched key — and re-cuts it.
- The safe keypad code is the profile you hold after that cut — and its
  keyway re-cuts the key again.
- The door dial wants the sum of the teeth that survived, then the key itself.
- Inventory: brass key, locksmith's note, tooth file, wax blank, dial crank.
  The file shaves a tooth by hand; the wax copies a profile once. Both break
  your clean-cut combo.
- 12 rooms · 36 locks · 60 teeth · 1,024 key shapes · 36 codes. Every room
  has exactly one order that leaves a key for the last door.

## Play

Serve `game/` with any static file server and open `index.html` in desktop
Chrome. Click locks in the room or press 1 · 2 · 3; arrow keys turn the dial
once you hold the crank; H asks for a hint once the room has stalled; B shows
the twelve rooms; R takes a fresh blank. Real Three.js WebGL, no network.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to the
output and writes `dossier.json` with the kit's canonical `buildDossier`.

Built for make.fun by @pemula. MIT licensed.
