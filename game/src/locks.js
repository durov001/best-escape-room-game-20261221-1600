// locks.js — three physical locks, one chain you can work out, and the rule
// that makes the room an escape room: every lock you open reverses the belt,
// so the clue case you need comes past exactly once, going the other way.
export const LOCKS = [
  {
    id: "keypad", no: 2, kind: "KEYPAD", where: "LOCKER 7",
    title: "Locker 7 keypad",
    clue: "The flipped tag shows 4-1-? — wedge the belt 4s and the flap falls open.",
    code: "417", gives: "brass-key",
    givesLabel: "BRASS KEY + TORN STUB",
    verb: "Punch the tag code while it is still in reach",
  },
  {
    id: "padlock", no: 1, kind: "PADLOCK", where: "STEEL CASE",
    title: "Padlock on the steel case",
    clue: "The brass key from Locker 7 fits. The case rides the far curve.",
    needs: "brass-key", gives: "counterweight",
    givesLabel: "COUNTERWEIGHT 23 KG",
    verb: "Unlock it before the curve takes it round",
  },
  {
    id: "dial", no: 3, kind: "DIAL", where: "SCALE",
    title: "Dial on the weighing scale",
    clue: "The counterweight is stamped 23. Set the dial to 23.0, no more.",
    needs: "counterweight", code: "23.0", gives: "claim-gate",
    givesLabel: "CLAIM GATE RELEASED",
    verb: "Turn the dial to 23.0 and hold it there",
  },
];

export const ITEMS = {
  "claim-stub":   { label: "CLAIM STUB",   sub: "BC 417 · SEAT 14A", icon: "▭" },
  "torn-tag":     { label: "TORN TAG 4-1-?", sub: "RED CASE", icon: "🏷" },
  "brass-key":    { label: "BRASS KEY",    sub: "FROM LOCKER 7",     icon: "⚿" },
  "counterweight":{ label: "COUNTERWEIGHT",sub: "STAMPED 23 KG",     icon: "⬢" },
  "padlock-open": { label: "OPEN PADLOCK", sub: "STEEL CASE",        icon: "🔓" },
};

export function lockById(id) { return LOCKS.find(l => l.id === id); }

export function canOpen(lock, state) {
  if (state.opened.has(lock.id)) return { ok: false, why: "already open" };
  if (lock.needs && !state.inventory.includes(lock.needs))
    return { ok: false, why: `needs ${ITEMS[lock.needs].label.toLowerCase()}` };
  return { ok: true, why: lock.verb };
}

// Opening a lock is never free: the belt stops, shudders, and runs backwards.
// Whatever was about to reach you now leaves; whatever left, returns once.
export function openLock(lock, state, carousel) {
  const gate = canOpen(lock, state);
  if (!gate.ok) return { opened: false, why: gate.why };
  state.opened.add(lock.id);
  if (lock.gives && ITEMS[lock.gives]) state.inventory.push(lock.gives);
  const reversal = carousel.reverse(`lock:${lock.id}`);
  return {
    opened: true,
    gave: lock.givesLabel,
    reversal,
    line: `${lock.kind} OPEN — BELT REVERSES. ${lock.givesLabel}.`,
  };
}

export function chainSummary(state) {
  return LOCKS.map(l => ({
    no: l.no, kind: l.kind, where: l.where,
    done: state.opened.has(l.id),
    ready: canOpen(l, state).ok,
    why: canOpen(l, state).why,
  }));
}

export function finalLockReady(state) {
  return LOCKS.every(l => state.opened.has(l.id));
}
