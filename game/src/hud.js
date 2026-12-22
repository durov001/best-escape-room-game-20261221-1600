// BAGGAGE CLAIM — HUD panels.
//
// Every renderer returns its HTML string and, when its panel already
// exists in the page, mounts into it too — so the scene code can either
// take the string or just call and forget. Panel language is the airport
// itself: navy boards, gold rules, cream paper tags, one red stamp.

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function mount(selectors, html) {
  if (typeof document === 'undefined') return html;
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) {
      el.innerHTML = html;
      el.hidden = false;
      return html;
    }
  }
  return html;
}

const DEFAULT_LOCKS = [
  { id: 'keypad', n: 2, name: 'KEYPAD', status: 'READY' },
  { id: 'padlock', n: 1, name: 'PADLOCK', status: 'LOCKED' },
  { id: 'dial', n: 3, name: 'DIAL', status: 'LOCKED' },
];

const DEFAULT_ITEMS = [
  { label: 'CLAIM STUB', icon: '▭', held: true },
  { label: 'TORN TAG 4-1-?', icon: '✂', held: true },
  { label: 'BRASS KEY', icon: '?', held: false },
  { label: 'COUNTERWEIGHT', icon: '?', held: false },
];

const TERMINALS = [
  ['BC 417', 'BELT 7 — ARRIVALS', 9],
  ['BC 208', 'BELT 9 — OVERSIZE', 10],
  ['BC 551', 'BELT 2 — DOMESTIC', 8],
  ['BC 090', 'BELT 5 — CREW ONLY', 11],
  ['BC 733', 'BELT 1 — RECLAIM', 9],
  ['BC 316', 'BELT 4 — FRAGILE', 12],
  ['BC 664', 'BELT 3 — TRANSFER', 10],
  ['BC 127', 'BELT 8 — UNCLAIMED', 13],
  ['BC 845', 'BELT 6 — NIGHT MAIL', 9],
  ['BC 902', 'BELT 9 — LAST IN', 11],
  ['BC 118', 'BELT 2 — SILENT', 8],
  ['BC 001', 'BELT 7 — DEPARTURE', 14],
];

function lockStatus(lock) {
  if (lock.open || lock.solved || lock.unlocked) return 'OPEN';
  const raw = String(lock.status ?? lock.state ?? '').toUpperCase();
  if (raw) return raw;
  return lock.ready ? 'READY' : 'LOCKED';
}

function locksOf(state) {
  const raw = state?.locks ?? state?.lockList ?? null;
  if (Array.isArray(raw) && raw.length) {
    return raw.map((lock, i) => ({
      id: lock.id ?? lock.name ?? `lock-${i}`,
      n: lock.n ?? lock.order ?? lock.number ?? i + 1,
      name: String(lock.name ?? lock.type ?? lock.id ?? `LOCK ${i + 1}`).toUpperCase(),
      status: lockStatus(lock),
      detail: lock.detail ?? lock.hint ?? '',
    }));
  }
  return DEFAULT_LOCKS;
}

function itemsOf(state) {
  const raw = state?.inventory ?? state?.items ?? null;
  if (Array.isArray(raw) && raw.length) {
    return raw.map((item) => {
      if (typeof item === 'string') return { label: item.toUpperCase(), icon: '▭', held: true };
      const held = item.held ?? item.owned ?? item.have ?? item.known ?? true;
      return {
        label: String(item.label ?? item.name ?? item.id ?? 'ITEM').toUpperCase(),
        icon: item.icon ?? (held ? '▭' : '?'),
        held: Boolean(held),
      };
    });
  }
  return DEFAULT_ITEMS;
}

export function renderTopbar(thesis, sub) {
  const html = `
    <div class="brand">
      <div class="brand-title">BAGGAGE <span>CLAIM</span></div>
      <div class="brand-sub">BELT 7</div>
    </div>
    <div class="thesis">
      <div class="thesis-main">${esc(thesis ?? 'THE CAROUSEL ONLY STOPS FOR WHAT YOU LEAVE ON IT.')}</div>
      <div class="thesis-sub">${esc(sub ?? 'Wedge the trolley to read the flipped tag — the blue case goes down the chute.')}</div>
    </div>
    <div class="clock">
      <div class="clock-time">03:12</div>
      <div class="clock-gate">GATE 04:00</div>
    </div>`;
  return mount(['#topbar'], html);
}

export function renderLocks(state, onOpen) {
  const locks = locksOf(state);
  const rows = locks
    .map((lock) => {
      const cls = lock.status === 'READY' ? 'ready' : lock.status === 'OPEN' ? 'open' : 'locked';
      return `
      <button type="button" class="lock-row ${cls}" data-lock-id="${esc(lock.id)}" ${cls === 'locked' ? 'disabled' : ''}>
        <span class="lock-n">${esc(lock.n)}</span>
        <span class="lock-name">${esc(lock.name)}</span>
        <span class="lock-status">${esc(lock.status)}</span>
      </button>`;
    })
    .join('');
  const html = `
    <div class="panel-head">THREE LOCKS <span class="arrow">→</span> EXIT</div>
    <div class="lock-list">${rows}</div>
    <p class="panel-note">Every lock <strong>reverses the belt.</strong></p>`;
  mount(['#locks', '#locks-panel'], html);
  if (typeof document !== 'undefined' && typeof onOpen === 'function') {
    document.querySelectorAll('[data-lock-id]').forEach((btn) => {
      btn.addEventListener('click', () => onOpen(btn.dataset.lockId));
    });
  }
  return html;
}

export function renderDilemma(carousel, heldSeconds = 3.2) {
  const f = carousel?.forecast ? carousel.forecast() : null;
  const before = f?.casesBefore ?? carousel?.remaining ?? 9;
  const after = f?.casesAfter ?? before - 1;
  const color = (f?.sacrificeColor ?? 'blue').toUpperCase();
  const held = Number(heldSeconds ?? 3.2);
  const html = `
    <div class="panel-head red">WEDGE THE TROLLEY?</div>
    <div class="dilemma-nums">
      <div><div class="big-num">${esc(before)}</div><div class="num-label">CASES</div></div>
      <div class="dilemma-time"><div class="big-num">${held.toFixed(1)}<small>s</small></div><div class="num-label">OF 4.0s</div></div>
    </div>
    <div class="dilemma-fall">${esc(color)} CASE FALLS <span>↓</span></div>
    <button type="button" id="choice-hold" class="choice choice-hold">
      <span class="choice-title">WEDGE IT</span>
      <span class="choice-sub">Read tag, lose ${esc(color.toLowerCase())} case</span>
    </button>
    <button type="button" id="choice-letgo" class="choice choice-letgo">
      <span class="choice-title">LET GO</span>
      <span class="choice-sub">Keep ${esc(before)} cases, tag unread</span>
    </button>
    <div class="dilemma-exact">${esc(before)} → ${esc(after)} cases · exact, no luck in it</div>`;
  return mount(['#dilemma', '#dilemma-panel'], html);
}

export function renderInventory(state) {
  const items = itemsOf(state);
  const chips = items
    .map(
      (item) => `
      <div class="inv-chip ${item.held ? 'held' : 'missing'}">
        <span class="inv-icon">${esc(item.icon)}</span>
        <span class="inv-label">${esc(item.label)}</span>
      </div>`,
    )
    .join('');
  const html = `
    <div class="inv-title">INVENTORY</div>
    <div class="inv-chips">${chips}</div>
    <div class="inv-meta">12 TERMINALS × 36 LOCKS × 124 CASES</div>`;
  return mount(['#inventory', '#inventory-bar'], html);
}

export function renderPayoff(state, carousel) {
  const lost = carousel?.lostCount ?? state?.lost ?? 1;
  const left = carousel?.remaining ?? state?.left ?? 8;
  const tag = state?.tagRead ?? state?.tag ?? '4-1-7';
  const locker = state?.locker ?? 'LOCKER 7';
  const html = `
    <div class="panel-head red">THE TROLLEY HELD — AND PAID</div>
    <div class="payoff-title">WEDGED<br>THE BELT</div>
    <div class="payoff-mult">×8</div>
    <p class="payoff-quote">“Four seconds to read one tag. The blue case paid for every one of them.”</p>
    <div class="payoff-nums">
      <div><div class="big-num">4.0<small>s</small></div><div class="num-label">WEDGED</div></div>
      <div><div class="big-num">${esc(lost)}</div><div class="num-label">LOST</div></div>
      <div><div class="big-num">${esc(left)}</div><div class="num-label">LEFT</div></div>
    </div>
    <div class="payoff-tag">TAG READ: <strong>${esc(tag)}</strong> → ${esc(locker)}</div>
    <p class="panel-note">Opening it reverses the belt.</p>`;
  return mount(['#payoff', '#payoff-panel'], html);
}

export function renderBoard(cleared, current) {
  const clearedSet = new Set(
    Array.isArray(cleared) ? cleared.map(String) : Array.from({ length: Number(cleared) || 0 }, (_, i) => String(i)),
  );
  const currentKey = current == null ? '0' : String(current?.id ?? current?.index ?? current);
  const rows = TERMINALS.map(([code, name, cases], i) => {
    const isCurrent = currentKey === String(i) || currentKey === code || currentKey === name;
    const isCleared = clearedSet.has(String(i)) || clearedSet.has(code);
    const status = isCurrent ? 'BELT MOVING' : isCleared ? 'CLAIMED ✓' : 'AWAITING';
    return `
      <div class="board-row ${isCurrent ? 'current' : ''} ${isCleared ? 'cleared' : ''}">
        <span class="board-code">${esc(code)}</span>
        <span class="board-name">${esc(name)}</span>
        <span class="board-cases">${esc(cases)} CASES</span>
        <span class="board-status">${esc(status)}</span>
      </div>`;
  }).join('');
  const html = `
    <div class="board-top">
      <div class="board-title">DEPARTURES — THE LONG NIGHT</div>
      <div class="board-clock">03:12 · GATE 04:00</div>
    </div>
    <div class="board-sub">12 TERMINALS · 36 LOCKS · 124 CASES</div>
    <div class="board-rows">${rows}</div>
    <p class="board-quote">“The carousel only stops for what you leave on it.”</p>`;
  return mount(['#board', '#board-panel'], html);
}

function fateLabel(c) {
  const fate = String(c.fate ?? '').toLowerCase();
  if (c.claimed || fate === 'claimed' || fate === 'saved' || fate === 'kept') return ['CLAIMED ✓', 'claimed'];
  if (c.lost || fate === 'lost' || fate === 'left' || fate === 'sacrificed' || fate === 'gone') {
    return ['LEFT ON THE BELT ↓', 'left'];
  }
  return ['STILL CIRCLING', 'circling'];
}

export function renderManifest(state, carousel) {
  const cases = carousel?.cases ?? state?.cases ?? [];
  const rows = cases
    .map((c) => {
      const [label, cls] = fateLabel(c);
      return `
      <div class="manifest-row ${cls}">
        <span>${esc(c.code ?? c.id ?? '')}</span>
        <span>${esc(c.owner ?? '')}</span>
        <span>${esc(Number(c.kg ?? 0).toFixed(1))} KG</span>
        <span>${esc(label)}</span>
      </div>`;
    })
    .join('');
  const claimed = cases.filter((c) => fateLabel(c)[1] === 'claimed').length || state?.claimed || 7;
  const left = cases.filter((c) => fateLabel(c)[1] === 'left').length || state?.left || 2;
  const grade = state?.grade ?? 'A−';
  const html = `
    <div class="manifest-debrief">
      <div class="panel-head">BELT 7 — DEBRIEF</div>
      <div class="grade">${esc(grade)}</div>
      <div class="grade-title">CLAIMED, ALMOST WHOLE</div>
      <div class="payoff-nums">
        <div><div class="big-num">${esc(claimed)}</div><div class="num-label">CLAIMED</div></div>
        <div><div class="big-num">${esc(left)}</div><div class="num-label">LEFT</div></div>
        <div><div class="big-num">3</div><div class="num-label">LOCKS</div></div>
      </div>
      <p class="payoff-quote">“Out through the claim gate. Two owners are still circling.”</p>
      <div class="manifest-next">NEXT: BELT 9 — KEYPAD FIRST</div>
    </div>
    <div class="manifest-paper">
      <div class="manifest-head"><span>MANIFEST — BC 417</span><span>03:58</span></div>
      <div class="manifest-rows">${rows}</div>
      <div class="manifest-stamp">CLAIMED</div>
    </div>`;
  return mount(['#manifest', '#manifest-panel'], html);
}
