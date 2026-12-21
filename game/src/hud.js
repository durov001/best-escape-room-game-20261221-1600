// hud.js — renders the forecast panel, teeth chart, room plan, inventory and
// campaign board. The forecast is the heart of RE-CUT: every lock states, in
// exact numbers, what it will do to the key before the player touches it, the
// same way champion entries state the price of every choice. Panels speak the
// room's own language: brass plaque borders, oxblood numerals, serif thesis.

import { ROOMS, roomLocks, profileCode, profileSum } from "./campaign.js";
import { forecastLock } from "./key-profile.js";

const $ = (id) => document.getElementById(id);

export const ITEMS = {
  key: { icon: "⚷", name: "Brass key" },
  note: { icon: "✎", name: "Locksmith note" },
  file: { icon: "⌁", name: "Tooth file" },
  wax: { icon: "◉", name: "Wax blank" },
  crank: { icon: "✜", name: "Dial crank" },
};

export function renderForecast(state, onChoose) {
  const box = $("choices");
  box.innerHTML = "";
  state.locks.forEach((lock, i) => {
    const f = forecastLock(lock, state.profile, state.opened.has(lock.id));
    const btn = document.createElement("button");
    btn.className = "choice" + (f.state === "done" ? " done" : "");
    btn.innerHTML =
      `<span class="num">${i + 1}</span><b>${lock.title}</b>` +
      `<small>${lock.verb}. ${f.line}</small>`;
    btn.addEventListener("click", () => onChoose(lock.id));
    box.appendChild(btn);
  });
}

export function renderTeeth(state) {
  const teeth = $("teeth");
  teeth.innerHTML = "";
  state.profile.forEach((h, i) => {
    const d = document.createElement("div");
    d.className = "tooth" + (state.lastCut === i ? " cut" : "");
    d.style.height = `${18 + h * 17}px`;
    d.innerHTML = `<span>${h}</span>`;
    teeth.appendChild(d);
  });
  $("profileline").innerHTML =
    `profile <b>${profileCode(state.profile)}</b> · sum <b>${profileSum(state.profile)}</b>` +
    (state.lastCut >= 0 ? ` · tooth ${state.lastCut + 1} just cut` : " · uncut");
}

export function renderPlan(state) {
  const map = $("planmap");
  map.innerHTML = "";
  const marks = [
    ["cabinet", "CABINET", 12, 30], ["painting", "CLUE", 38, 22],
    ["safe", "SAFE", 63, 30], ["door", "DOOR", 88, 26], ["you", "YOU + KEY", 50, 76],
  ];
  marks.forEach(([id, label, x, y]) => {
    const m = document.createElement("div");
    m.className = "planmark" + (state.opened.has(id) ? " open" : "");
    m.style.left = `${x}%`; m.style.top = `${y}%`;
    m.innerHTML = `<i></i>${label}`;
    map.appendChild(m);
  });
}

export function renderInventory(state, onUse) {
  const slots = $("slots");
  slots.innerHTML = "";
  const held = [...state.inventory];
  for (let i = 0; i < 5; i++) {
    const id = held[i];
    const d = document.createElement("div");
    if (id) {
      d.className = "slot" + (state.selected === id ? " sel" : "");
      d.innerHTML = `<div class="ico">${ITEMS[id].icon}</div><div class="nm">${ITEMS[id].name}</div>`;
      d.title = ITEMS[id].name;
      d.addEventListener("click", () => onUse(id));
    } else {
      d.className = "slot empty";
      d.innerHTML = `<div class="ico">·</div><div class="nm">empty</div>`;
    }
    slots.appendChild(d);
  }
}

export function renderStatus(state) {
  const mm = String(Math.floor(state.secondsLeft / 60)).padStart(2, "0");
  const ss = String(state.secondsLeft % 60).padStart(2, "0");
  $("clockline").innerHTML =
    `TIME <b>${mm}:${ss}</b> · LOCKS <b>${state.opened.size}/3</b> · DIAL <b>${state.dial}</b>`;
  $("roomline").textContent =
    `RE-CUT · ROOM ${state.roomIndex + 1} OF 12 · ${ROOMS[state.roomIndex].name.toUpperCase()}`;
}

export function say(text) {
  $("message").textContent = text;
}

export function showPayoff(word, detail) {
  $("payoff-word").textContent = word;
  $("payoff-detail").textContent = detail;
  $("payoff").style.display = "block";
  clearTimeout(showPayoff.timer);
  showPayoff.timer = setTimeout(() => { $("payoff").style.display = "none"; }, 3400);
}

export function showHint(text) {
  const h = $("hintline");
  h.textContent = text;
  h.style.display = "block";
  clearTimeout(showHint.timer);
  showHint.timer = setTimeout(() => { h.style.display = "none"; }, 5200);
}

export function renderBoard(cleared, onPick) {
  const grid = $("roomgrid");
  grid.innerHTML = "";
  ROOMS.forEach((room, i) => {
    const locks = roomLocks(room);
    const card = document.createElement("div");
    card.className = "roomcard" + (cleared.has(i) ? " cleared" : "");
    const mini = room.profile
      .map((h) => `<i style="height:${8 + h * 8}px"></i>`).join("");
    card.innerHTML =
      `<div class="rn">ROOM ${i + 1} OF 12 ${cleared.has(i) ? "· ESCAPED ✓" : ""}</div>` +
      `<div class="rt serif">${room.name}</div>` +
      `<div class="mini">${mini}</div>` +
      `<div class="meta">blank <b>${profileCode(room.profile)}</b> · clue: ${room.clue}<br>` +
      `cuts tooth <b>${room.cuts[0] + 1}</b>, then tooth <b>${room.cuts[1] + 1}</b> · ` +
      `door dial <b>${profileSum(locks[2].needs)}</b></div>`;
    card.addEventListener("click", () => onPick(i));
    grid.appendChild(card);
  });
}

export function renderEscaped(state, grade) {
  const rows = [
    ["Room", `${state.roomIndex + 1} — ${ROOMS[state.roomIndex].name}`],
    ["Time left on the clock", `${Math.floor(state.secondsLeft / 60)}:${String(state.secondsLeft % 60).padStart(2, "0")}`],
    ["Locks opened in order", "cabinet → safe → door"],
    ["Final key profile", profileCode(state.profile)],
    ["Teeth filed by locks", "2 of 5 — the key is the record"],
    ["Jams forced", String(state.jams)],
    ["Hints taken", String(state.hintsUsed)],
    ["Clean cuts", `${state.cleanCuts} · best ×${state.bestCombo}`],
  ];
  $("ledger-table").innerHTML =
    rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("");
  $("grade").textContent = grade;
}
