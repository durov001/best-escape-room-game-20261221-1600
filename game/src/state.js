// SIGNAL v15 — authored revision (rev 2: state).
// state.js — one room, three locks, forty-seven seconds.
export const CODE = '470';
export function freshState() {
  return { scene: 1, seconds: 47, dist: 180, score: 12480, trainState: 0,
    codeKnown: false, entry: '', padlockOpen: false, dialSiding: false,
    pulled: false, hasKey: false, forced: false, started: false,
    phoneLine: 'Pull it, lad! But mind the mail key!', toast: '' };
}
export function shotState(n) {
  const s = freshState();
  if (n === 1) return s;
  if (n === 2) return { ...s, scene: 2, seconds: 9, dist: 12, trainState: 2,
    codeKnown: true, padlockOpen: true, dialSiding: true, pulled: true, hasKey: true,
    score: 12630, phoneLine: "That's my lad! Clean as a whistle!" };
  if (n === 3) return { ...s, scene: 3 };
  return { ...s, scene: 4, seconds: 9, dist: 12, trainState: 3, codeKnown: true,
    padlockOpen: true, dialSiding: true, pulled: true, hasKey: true, score: 12630 };
}
