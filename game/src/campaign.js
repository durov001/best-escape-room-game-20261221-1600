// campaign.js — the 12-terminal night: every terminal is one baggage hall,
// one carousel, three locks, and a shrinking row of suitcases you may lose.
export const TERMINALS = [
  { n: 1,  code: "C7",  name: "BELT 7 — ARRIVALS",   flight: "BC 417", cases: 9,  locks: ["padlock", "keypad", "dial"], note: "The red case passes once." },
  { n: 2,  code: "C9",  name: "BELT 9 — OVERSIZE",   flight: "BC 208", cases: 10, locks: ["keypad", "dial", "padlock"], note: "A surfboard rides the curve." },
  { n: 3,  code: "D2",  name: "BELT 2 — DOMESTIC",   flight: "BC 551", cases: 8,  locks: ["dial", "padlock", "keypad"], note: "Two identical black cases." },
  { n: 4,  code: "D5",  name: "BELT 5 — CREW ONLY",  flight: "BC 090", cases: 11, locks: ["padlock", "dial", "keypad"], note: "Crew tags lie about weight." },
  { n: 5,  code: "E1",  name: "BELT 1 — RECLAIM",    flight: "BC 733", cases: 9,  locks: ["keypad", "padlock", "dial"], note: "Yesterday's lost, still circling." },
  { n: 6,  code: "E4",  name: "BELT 4 — FRAGILE",    flight: "BC 316", cases: 12, locks: ["dial", "keypad", "padlock"], note: "Glass ticks inside one case." },
  { n: 7,  code: "F3",  name: "BELT 3 — TRANSFER",   flight: "BC 664", cases: 10, locks: ["padlock", "keypad", "dial"], note: "Half the belt feeds another hall." },
  { n: 8,  code: "F8",  name: "BELT 8 — UNCLAIMED",  flight: "BC 127", cases: 13, locks: ["keypad", "dial", "padlock"], note: "Nobody is coming for these." },
  { n: 9,  code: "G6",  name: "BELT 6 — NIGHT MAIL", flight: "BC 845", cases: 9,  locks: ["dial", "padlock", "keypad"], note: "Mail sacks slump over the rail." },
  { n: 10, code: "G9",  name: "BELT 9 — LAST IN",    flight: "BC 902", cases: 11, locks: ["padlock", "dial", "keypad"], note: "The hall lights dim at 04:00." },
  { n: 11, code: "H2",  name: "BELT 2 — SILENT",     flight: "BC 118", cases: 8,  locks: ["keypad", "padlock", "dial"], note: "No announcements. Read the tags." },
  { n: 12, code: "H7",  name: "BELT 7 — DEPARTURE",  flight: "BC 001", cases: 14, locks: ["dial", "keypad", "padlock"], note: "Your own case is on this belt." },
];

export const CAMPAIGN_TOTALS = {
  terminals: TERMINALS.length,
  locks: TERMINALS.reduce((s, t) => s + t.locks.length, 0),
  cases: TERMINALS.reduce((s, t) => s + t.cases, 0),
  directions: 2, // every lock reverses the belt
};

export function terminalStatus(index, cleared, current) {
  if (cleared.has(index)) return "CLAIMED";
  if (index === current) return "BELT MOVING";
  if (index < current) return "LEFT BEHIND";
  return "AWAITING";
}

export function gradeFor(lost, heldSeconds, locksOpened) {
  // The manifest grade: what you abandoned weighs more than how fast you were.
  const score = 100 - lost * 9 - Math.max(0, heldSeconds - 12) * 0.6 + locksOpened * 2;
  if (score >= 92) return { grade: "S", word: "NOTHING LEFT BEHIND" };
  if (score >= 82) return { grade: "A−", word: "CLAIMED, ALMOST WHOLE" };
  if (score >= 70) return { grade: "B", word: "CLAIMED, LIGHTER" };
  if (score >= 55) return { grade: "C", word: "CLAIMED, HALF EMPTY" };
  return { grade: "D", word: "YOU LEFT MORE THAN YOU TOOK" };
}

export function manifestLine(caseDef, fate) {
  const tag = caseDef.tag.padEnd(7, " ");
  const owner = caseDef.owner.padEnd(16, " ");
  return `${tag} ${owner} ${caseDef.kg.toFixed(1)} KG  ${fate}`;
}
