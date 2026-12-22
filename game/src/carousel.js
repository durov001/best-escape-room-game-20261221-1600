// BAGGAGE CLAIM — the carousel itself.
//
// One oval belt, nine cases, one rule: the belt only stops for what you
// leave on it. Wedging the trolley against the belt holds it still long
// enough to read a flipped tag, but a full four-second hold is paid for
// with the blue case, which tips down the chute. Every lock you open
// reverses the belt, so the case you were watching comes back from the
// other side. This module is pure logic — no DOM, no three.js — so the
// HUD can quote an exact forecast and the scene can just draw the state.

export const HOLD_SECONDS = 4.0;
export const BELT_RX = 4.6; // oval half-width  (x)
export const BELT_RZ = 2.25; // oval half-depth (z)
export const BELT_SPEED = 0.22; // radians per second at full run

// The nine cases on Belt 7. `angle` is where each one starts on the oval;
// `fate` is what the manifest will eventually say about it.
export const CASE_DEFS = [
  { id: 'priority', code: 'BC 417', owner: 'M. OKAFOR', kg: 18.4, colorName: 'red', color: 0xb7372a, css: '#b7372a', angle: 2.55, tag: '4-1-?', note: 'Priority. The flipped tag.' },
  { id: 'blue', code: 'BC 208', owner: 'J. LINDQVIST', kg: 21.0, colorName: 'blue', color: 0x3d6ea5, css: '#3d6ea5', angle: 0.55, tag: 'BC 208', note: 'The case the chute takes first.' },
  { id: 'cream', code: 'BC 551', owner: 'A. RAHMAN', kg: 14.2, colorName: 'cream', color: 0xe6dcc4, css: '#e6dcc4', angle: 0.95, tag: '1 · PADLOCK', note: 'Carries the padlock.' },
  { id: 'crew', code: 'BC 090', owner: 'CREW', kg: 26.5, colorName: 'brown', color: 0x4a3423, css: '#4a3423', angle: 1.75, tag: 'CREW ONLY', note: 'Heavier than it looks.' },
  { id: 'green', code: 'BC 733', owner: 'P. NOVAK', kg: 16.8, colorName: 'green', color: 0x5d7a3a, css: '#5d7a3a', angle: 1.35, tag: 'BC 733', note: 'Soft shell, hard corners.' },
  { id: 'yellow', code: 'BC 316', owner: 'S. IBRAHIM', kg: 12.6, colorName: 'yellow', color: 0xc9a83c, css: '#c9a83c', angle: 1.15, tag: 'FRAGILE', note: 'Fragile, allegedly.' },
  { id: 'pink', code: 'BC 664', owner: 'T. WATANABE', kg: 19.9, colorName: 'pink', color: 0xc46a7d, css: '#c46a7d', angle: 3.35, tag: 'TRANSFER', note: 'Transfer. Never transferred.' },
  { id: 'olive', code: 'BC 845', owner: 'R. DUARTE', kg: 23.0, colorName: 'olive', color: 0x6b6b3f, css: '#6b6b3f', angle: 4.35, tag: 'NIGHT MAIL', note: 'Night mail, wrong night.' },
  { id: 'unknown', code: 'BC 127', owner: 'UNKNOWN', kg: 9.3, colorName: 'grey', color: 0x8a8d90, css: '#8a8d90', angle: 5.35, tag: 'UNCLAIMED', note: 'No owner. Still circling.' },
];

const TAU = Math.PI * 2;
const wrap = (a) => ((a % TAU) + TAU) % TAU;

export class Carousel {
  constructor(cases = CASE_DEFS) {
    this.cases = cases.map((def, i) => ({
      ...def,
      index: i,
      fate: def.fate ?? 'on-belt',
      lost: false,
      claimed: false,
      onBelt: true,
      x: 0,
      y: 0,
      z: 0,
      rotation: 0,
    }));
    this.angle = 0; // how far the belt itself has travelled
    this.direction = 1; // +1 forward, -1 reversed; every lock flips it
    this.reversed = false;
    this.reversals = 0;
    this.held = false; // trolley wedged against the belt
    this.heldSeconds = 0; // current hold, counting toward HOLD_SECONDS
    this.totalHeldSeconds = 0;
    this.holdPaid = false; // has this hold already taken its case?
    this.events = [];
    this.speed = BELT_SPEED;
    this.syncCounts();
    this.placeCases();
  }

  syncCounts() {
    this.remaining = this.cases.filter((c) => c.onBelt).length;
    this.count = this.remaining;
    this.lostCount = this.cases.filter((c) => c.lost).length;
    this.claimedCount = this.cases.filter((c) => c.claimed).length;
  }

  caseById(id) {
    if (id == null) return null;
    const key = String(id).toLowerCase().replace(/\s+/g, '');
    return (
      this.cases.find(
        (c) =>
          c.id.toLowerCase() === key ||
          c.code.toLowerCase().replace(/\s+/g, '') === key ||
          c.colorName.toLowerCase() === key ||
          c.owner.toLowerCase().replace(/\s+/g, '') === key,
      ) ?? null
    );
  }

  // The case the chute takes next: the blue one while it is still here,
  // otherwise whichever remaining case is nearest the chute mouth.
  nextToFall() {
    const blue = this.caseById('blue');
    if (blue && blue.onBelt) return blue;
    const chute = 0.55; // angle of the chute mouth on the oval
    let best = null;
    let bestDist = Infinity;
    for (const c of this.cases) {
      if (!c.onBelt) continue;
      const d = Math.abs(wrap(c.angle + this.angle - chute + Math.PI) - Math.PI);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  hold() {
    if (this.held) return false;
    this.held = true;
    this.heldSeconds = 0;
    this.holdPaid = false;
    this.events.push({ type: 'hold', at: this.angle, direction: this.direction });
    return true;
  }

  release() {
    if (!this.held) return false;
    this.held = false;
    this.events.push({
      type: 'release',
      heldSeconds: this.heldSeconds,
      paid: this.holdPaid,
      remaining: this.remaining,
    });
    this.heldSeconds = 0;
    this.holdPaid = false;
    return true;
  }

  // Every opened lock reverses the belt: +1 -> -1 -> +1 -> -1 ...
  reverse(why = 'lock') {
    this.direction = this.direction < 0 ? 1 : -1;
    this.reversed = this.direction < 0;
    this.reversals += 1;
    this.events.push({ type: 'reverse', why, direction: this.direction, reversals: this.reversals });
    return this.direction;
  }

  // The price of a full hold. Returns the case that went down the chute.
  sacrifice() {
    const victim = this.nextToFall();
    if (!victim) return null;
    victim.fate = 'lost';
    victim.lost = true;
    victim.gone = true;
    victim.sacrificed = true;
    victim.onBelt = false;
    this.holdPaid = true;
    this.syncCounts();
    this.events.push({
      type: 'sacrifice',
      caseId: victim.id,
      code: victim.code,
      remaining: this.remaining,
    });
    return victim;
  }

  placeCases() {
    for (const c of this.cases) {
      const a = c.angle + this.angle;
      c.x = Math.cos(a) * BELT_RX;
      c.z = Math.sin(a) * BELT_RZ;
      c.y = c.onBelt ? 0 : -1.2;
      // Tangent of the oval, so cases face the way they travel.
      c.rotation = Math.atan2(-Math.cos(a) * BELT_RZ, -Math.sin(a) * BELT_RX) + Math.PI / 2;
      c.beltAngle = wrap(a);
    }
  }

  step(dt) {
    if (!(dt > 0)) return this;
    if (this.held) {
      this.heldSeconds += dt;
      this.totalHeldSeconds += dt;
      // The belt creeps a hair against the trolley, then gives up its case.
      this.angle += this.direction * this.speed * dt * 0.04;
      if (this.heldSeconds >= HOLD_SECONDS && !this.holdPaid) {
        this.sacrifice();
      }
    } else {
      this.angle = wrap(this.angle + this.direction * this.speed * dt);
    }
    this.placeCases();
    return this;
  }

  // Exact, quotable consequences of wedging the trolley right now.
  forecast() {
    const victim = this.nextToFall();
    const before = this.remaining;
    const after = victim ? before - 1 : before;
    return {
      holdSeconds: HOLD_SECONDS,
      heldSeconds: this.heldSeconds,
      casesBefore: before,
      casesAfter: after,
      before,
      after,
      sacrifice: victim,
      nextToFall: victim,
      victim,
      sacrificeId: victim?.id ?? null,
      sacrificeCode: victim?.code ?? null,
      sacrificeColor: victim?.colorName ?? null,
      direction: this.direction,
      reversed: this.reversed,
      nextDirection: this.direction < 0 ? 1 : -1,
      text: victim
        ? `Hold ${HOLD_SECONDS.toFixed(1)}s: the ${victim.colorName} case falls, ${before} -> ${after} cases.`
        : 'Nothing left for the chute to take.',
    };
  }
}

export default Carousel;
