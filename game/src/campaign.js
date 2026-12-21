// campaign.js — the twelve rooms of RE-CUT, each with one working lock order.
// A room is a starting key profile (five teeth, heights 1-4) plus three locks.
// Each lock, when it opens, files exactly one tooth down by one. The locks are
// listed in the order they must be opened; the forecast panel shows all three
// consequences up front so the player can work the order out before touching
// anything. Profiles are chosen so every room is escapable in exactly one
// order: the cabinet needs the untouched key, the safe's code is the profile
// after the cabinet's cut, and the door needs the profile after the safe's cut
// plus a dial set to the sum of the teeth.

export const ROOMS = [
  { name: "The Chimney Parlour", profile: [3, 1, 4, 2, 3], cuts: [2, 4], clue: "five chimneys", wall: 0x14424a, accent: 0x8c2f26 },
  { name: "The Cartographer's Study", profile: [2, 4, 1, 3, 2], cuts: [1, 3], clue: "five harbour masts", wall: 0x1b3a4a, accent: 0xb06a28 },
  { name: "The Organ Loft", profile: [4, 2, 3, 1, 3], cuts: [0, 2], clue: "five organ pipes", wall: 0x2a2f4a, accent: 0x7a3b5e },
  { name: "The Apothecary", profile: [1, 3, 4, 2, 4], cuts: [2, 4], clue: "five bottle necks", wall: 0x173d33, accent: 0xa03a2a },
  { name: "The Clockmaker's Back Room", profile: [3, 3, 1, 4, 2], cuts: [3, 0], clue: "five clock towers", wall: 0x3a2f22, accent: 0x2a6a7a },
  { name: "The Lighthouse Store", profile: [2, 1, 4, 3, 3], cuts: [2, 3], clue: "five breakwater posts", wall: 0x123a52, accent: 0xc2542e },
  { name: "The Puppet Theatre", profile: [4, 1, 2, 3, 2], cuts: [0, 3], clue: "five stage flats", wall: 0x3d2438, accent: 0xd4a44a },
  { name: "The Seed Vault", profile: [2, 3, 3, 1, 4], cuts: [4, 1], clue: "five seed silos", wall: 0x24401e, accent: 0xb08a2e },
  { name: "The Night Ferry Cabin", profile: [3, 2, 1, 4, 3], cuts: [3, 4], clue: "five funnel stacks", wall: 0x16283f, accent: 0x9a3b2e },
  { name: "The Bell Foundery", profile: [1, 4, 3, 2, 2], cuts: [1, 2], clue: "five bell towers", wall: 0x33261c, accent: 0x2e7a6a },
  { name: "The Observatory Dome", profile: [4, 3, 2, 1, 4], cuts: [4, 0], clue: "five telescope piers", wall: 0x1c2440, accent: 0xc28a3a },
  { name: "The Locksmith's Own Room", profile: [3, 4, 2, 3, 1], cuts: [1, 3], clue: "five key blanks on the wall", wall: 0x40241e, accent: 0x3a7a8c },
];

export function roomLocks(room) {
  const start = room.profile.slice();
  const afterCabinet = start.slice();
  afterCabinet[room.cuts[0]] -= 1;
  const afterSafe = afterCabinet.slice();
  afterSafe[room.cuts[1]] -= 1;
  return [
    {
      id: "cabinet", order: 1, title: "CABINET PADLOCK", place: "left cabinet",
      needs: start, cutTooth: room.cuts[0], reward: "file",
      verb: "Turn the untouched key",
    },
    {
      id: "safe", order: 2, title: "SAFE KEYPAD", place: "iron safe",
      needs: afterCabinet, cutTooth: room.cuts[1], reward: "crank",
      verb: "Type the teeth you now hold",
    },
    {
      id: "door", order: 3, title: "DOOR DIAL + KEY", place: "the only door",
      needs: afterSafe, cutTooth: -1, reward: "escape",
      verb: "Dial the sum, then turn what is left",
    },
  ];
}

export function profileCode(profile) {
  return profile.join("");
}

export function profileSum(profile) {
  return profile.reduce((a, b) => a + b, 0);
}
