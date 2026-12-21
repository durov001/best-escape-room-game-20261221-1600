// main.js — RE-CUT game state and wiring.
// One room, three locks, one brass key that every lock re-cuts. The clue chain
// is: painting chimneys give the blank profile, the cabinet padlock takes the
// untouched key and files one tooth, the safe keypad code is the profile you
// now hold and its keyway files another, and the door dial wants the sum of
// what is left. Open them out of order and the forecast panel tells you, in
// exact teeth, why the key no longer fits. A file can shave a tooth by hand
// and a wax blank can copy a profile once — both are ways to recover, both
// cost the clean-cut combo. Twelve rooms, 36 locks, 1,024 key shapes.

import * as THREE from "three";
import { ROOMS, roomLocks, profileCode, profileSum } from "./campaign.js";
import { sameProfile, mismatchTeeth, fileTooth, gradeFor } from "./key-profile.js";
import { buildRoomScene, setKeyProfile } from "./room-scene.js";
import {
  renderForecast, renderTeeth, renderPlan, renderInventory, renderStatus,
  renderBoard, renderEscaped, say, showPayoff, showHint,
} from "./hud.js";
import { sfx } from "./audio.js";

const params = new URLSearchParams(location.search);
const SHOT = params.get("shot") || "";
const cleared = new Set(JSON.parse(localStorage.getItem("recut-cleared") || "[]"));

const state = {
  roomIndex: 0, locks: [], profile: [], opened: new Set(),
  inventory: ["key", "note"], selected: null, waxCopy: null,
  dial: 0, secondsLeft: 720, jams: 0, hintsUsed: 0,
  cleanCuts: 0, bestCombo: 0, combo: 0, lastCut: -1,
  lastProgressAt: Date.now(), hintOffered: false, escaped: false,
  keypadEntry: "",
};

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.getElementById("stage").appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 60);
let built = null;
let sparkUntil = 0;
let mouseX = 0, mouseY = 0;

function loadRoom(index) {
  const room = ROOMS[index];
  state.roomIndex = index;
  state.locks = roomLocks(room);
  state.profile = room.profile.slice();
  state.opened = new Set();
  state.inventory = ["key", "note"];
  state.selected = null;
  state.waxCopy = null;
  state.dial = 0;
  state.secondsLeft = 720;
  state.jams = 0; state.hintsUsed = 0;
  state.cleanCuts = 0; state.combo = 0; state.bestCombo = 0;
  state.lastCut = -1;
  state.escaped = false;
  state.lastProgressAt = Date.now();
  state.hintOffered = false;
  built = buildRoomScene(room, state.profile, state.dial, "·····");
  document.getElementById("board").style.display = "none";
  document.getElementById("escaped").style.display = "none";
  closeKeypad();
  refresh();
  say(`The ${room.clue} are not decoration. Count them.`);
}

function refresh() {
  renderForecast(state, chooseLock);
  renderTeeth(state);
  renderPlan(state);
  renderInventory(state, useItem);
  renderStatus(state);
  if (built) setKeyProfile(built.key, state.profile);
}

function progress() {
  state.lastProgressAt = Date.now();
  state.hintOffered = false;
}

function jam(lock) {
  state.jams += 1;
  state.combo = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - 45);
  sfx.jam();
  const miss = mismatchTeeth(state.profile, lock.needs)
    .map((m) => `tooth ${m.tooth + 1} is ${m.have}, wants ${m.want}`).join("; ");
  say(`Jammed. ${miss}. The noise costs 45 seconds — the order is the puzzle.`);
  if (state.jams >= 3) offerHint();
  refresh();
}

function openLock(lock) {
  state.opened.add(lock.id);
  progress();
  if (lock.cutTooth >= 0) {
    const before = state.profile[lock.cutTooth];
    state.profile = fileTooth(state.profile, lock.cutTooth);
    state.lastCut = lock.cutTooth;
    sparkUntil = performance.now() + 1600;
    sfx.cut();
    state.cleanCuts += 1;
    state.combo += 2;
    state.bestCombo = Math.max(state.bestCombo, state.combo * 2);
    showPayoff(
      `CLEAN CUT ×${Math.max(2, state.combo * 2)}`,
      `Tooth ${lock.cutTooth + 1}: ${before} → ${before - 1}. The key you hold now is ${profileCode(state.profile)}.`,
    );
  } else {
    sfx.unlock();
  }
  if (lock.reward === "file") {
    state.inventory.push("file", "wax");
    say("Cabinet open: a tooth file and a wax blank. The padlock filed your key on the way out.");
    sfx.pickup();
  } else if (lock.reward === "crank") {
    state.inventory.push("crank");
    say("Safe open: the dial crank. Its keyway filed your key again — check the teeth.");
    sfx.pickup();
  } else if (lock.reward === "escape") {
    escapeRoom();
  }
  refresh();
}

function chooseLock(id) {
  if (state.escaped) return;
  const lock = state.locks.find((l) => l.id === id);
  if (!lock || state.opened.has(id)) return;
  sfx.click();
  if (id === "safe") { openKeypad(); return; }
  if (id === "door") {
    if (!sameProfile(state.profile, lock.needs)) { jam(lock); return; }
    const want = profileSum(lock.needs);
    if (state.dial !== want) {
      sfx.dial();
      say(state.inventory.includes("crank")
        ? `The key fits. The dial reads ${state.dial}; the teeth sum to ${want}. Turn it with ← → or click the door.`
        : "The key fits, but the dial has no crank yet. Something in this room turns it.");
      if (state.inventory.includes("crank")) turnDial(1);
      refresh();
      return;
    }
    openLock(lock);
    return;
  }
  if (sameProfile(state.profile, lock.needs)) openLock(lock);
  else jam(lock);
}

function turnDial(step) {
  if (!state.inventory.includes("crank")) {
    say("The dial will not turn by hand. It wants its crank.");
    return;
  }
  state.dial = (state.dial + step + 20) % 20;
  sfx.dial();
  const door = state.locks[2];
  say(`Dial ${state.dial}. The teeth sum to ${profileSum(door.needs)}.`);
  refresh();
}

// --- keypad ---------------------------------------------------------------
function openKeypad() {
  state.keypadEntry = "";
  document.getElementById("keypad").style.display = "block";
  drawKeypad();
  say("Five digits. The code is the key itself, left to right.");
}
function closeKeypad() {
  document.getElementById("keypad").style.display = "none";
}
function drawKeypad() {
  const shown = (state.keypadEntry + "·····").slice(0, 5);
  document.getElementById("keypad-display").textContent = shown;
}
function pressKeypad(digit) {
  sfx.keypad();
  if (digit === "C") state.keypadEntry = "";
  else if (digit === "↵") { submitKeypad(); return; }
  else if (state.keypadEntry.length < 5) state.keypadEntry += digit;
  drawKeypad();
  if (state.keypadEntry.length === 5) submitKeypad();
}
function submitKeypad() {
  const lock = state.locks[1];
  if (state.keypadEntry === profileCode(state.profile) &&
      sameProfile(state.profile, lock.needs)) {
    closeKeypad();
    openLock(lock);
  } else {
    state.keypadEntry = "";
    drawKeypad();
    state.jams += 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - 30);
    sfx.jam();
    say("Wrong code. It is not the blank you started with — it is the key you hold now. −30 s.");
    if (state.jams >= 3) offerHint();
    refresh();
  }
}
{
  const keys = document.getElementById("keypad-keys");
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"].forEach((d) => {
    const b = document.createElement("button");
    b.textContent = d;
    b.addEventListener("click", () => pressKeypad(d));
    keys.appendChild(b);
  });
}

// --- inventory ------------------------------------------------------------
function useItem(id) {
  sfx.click();
  if (id === "note") {
    const room = ROOMS[state.roomIndex];
    showHint(`Locksmith's note: "Count the ${room.clue}. That is the blank. ` +
      `Every lock files one tooth — so the safe's code is written after the cabinet, ` +
      `and the door wants the sum of what survives."`);
    return;
  }
  if (id === "file") {
    state.selected = state.selected === "file" ? null : "file";
    say(state.selected
      ? "File in hand. Press Q W E R T to shave teeth 1–5 by hand. It breaks the clean-cut combo."
      : "File put away.");
    refresh();
    return;
  }
  if (id === "wax") {
    if (!state.waxCopy) {
      state.waxCopy = state.profile.slice();
      say(`Wax blank pressed: profile ${profileCode(state.waxCopy)} copied. Click it again to restore that shape once.`);
    } else {
      state.profile = state.waxCopy.slice();
      state.waxCopy = null;
      state.inventory = state.inventory.filter((x) => x !== "wax");
      state.combo = 0;
      state.lastCut = -1;
      sfx.pickup();
      say(`Wax cast turned: the key is ${profileCode(state.profile)} again. The blank is spent.`);
    }
    refresh();
    return;
  }
  if (id === "crank") { turnDial(1); return; }
  if (id === "key") {
    say(`Brass key, profile ${profileCode(state.profile)}, sum ${profileSum(state.profile)}. ` +
      `It has been re-cut ${state.opened.size} time${state.opened.size === 1 ? "" : "s"}.`);
  }
}

function offerHint() {
  if (state.hintOffered || state.escaped) return;
  state.hintOffered = true;
  showHint("Stalled? Press H for a hint — it costs 60 seconds of grade, only now that the room has stalled.");
}
function takeHint() {
  state.hintsUsed += 1;
  const next = state.locks.find((l) => !state.opened.has(l.id));
  if (!next) return;
  const room = ROOMS[state.roomIndex];
  const lines = {
    cabinet: `Hint: the cabinet wants the untouched blank — the ${room.clue} read ${profileCode(room.profile)}.`,
    safe: `Hint: type the profile you hold right now: ${profileCode(state.profile)}. The cabinet already changed it.`,
    door: `Hint: dial ${profileSum(next.needs)} — the sum of the teeth that survived — then turn the key.`,
  };
  showHint(lines[next.id]);
  progress();
}

// --- escape / board -------------------------------------------------------
function escapeRoom() {
  state.escaped = true;
  sfx.escape();
  cleared.add(state.roomIndex);
  localStorage.setItem("recut-cleared", JSON.stringify([...cleared]));
  const grade = gradeFor(state.secondsLeft, state.jams, state.hintsUsed);
  renderEscaped(state, grade);
  document.getElementById("escaped-sub").textContent =
    `Room ${state.roomIndex + 1} of 12 escaped. The key that opened the last door ` +
    `(${profileCode(state.profile)}) could not have opened the first. Press B for the twelve rooms.`;
  document.getElementById("escaped").style.display = "block";
  showPayoff("ESCAPED", "Cabinet → safe → door. The only order that leaves a key.");
}
function showBoard() {
  renderBoard(cleared, (i) => loadRoom(i));
  document.getElementById("board").style.display = "block";
  document.getElementById("escaped").style.display = "none";
}

// --- input ----------------------------------------------------------------
const raycaster = new THREE.Raycaster();
renderer.domElement.addEventListener("pointerdown", (ev) => {
  if (!built) return;
  const ndc = new THREE.Vector2(
    (ev.clientX / innerWidth) * 2 - 1,
    -(ev.clientY / innerHeight) * 2 + 1,
  );
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(built.scene.children, true)
    .find((h) => ["cabinet", "safe", "door", "painting", "note"].includes(h.object.name));
  if (!hit) return;
  const name = hit.object.name;
  if (name === "painting") {
    const room = ROOMS[state.roomIndex];
    showHint(`The ${room.clue}: ${room.profile.join(" · ")}. Hidden in plain sight — that is the blank profile.`);
    sfx.click();
  } else if (name === "note") useItem("note");
  else chooseLock(name);
});
addEventListener("pointermove", (ev) => {
  mouseX = (ev.clientX / innerWidth - 0.5) * 2;
  mouseY = (ev.clientY / innerHeight - 0.5) * 2;
});
addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (document.getElementById("keypad").style.display === "block") {
    if (/^[0-9]$/.test(k)) pressKeypad(k);
    else if (k === "enter") pressKeypad("↵");
    else if (k === "escape") closeKeypad();
    else if (k === "backspace") { state.keypadEntry = state.keypadEntry.slice(0, -1); drawKeypad(); }
    return;
  }
  if (k === "1" || k === "2" || k === "3") chooseLock(state.locks[Number(k) - 1].id);
  else if (k === "arrowleft") turnDial(-1);
  else if (k === "arrowright") turnDial(1);
  else if (k === "h") takeHint();
  else if (k === "b") showBoard();
  else if (k === "r") loadRoom(state.roomIndex);
  else if (state.selected === "file" && "qwert".includes(k)) {
    const tooth = "qwert".indexOf(k);
    if (state.profile[tooth] > 1) {
      state.profile = fileTooth(state.profile, tooth);
      state.lastCut = tooth;
      state.combo = 0;
      sparkUntil = performance.now() + 1200;
      sfx.cut();
      say(`You shave tooth ${tooth + 1} by hand. Profile ${profileCode(state.profile)} — ` +
        `hope the next lock wanted exactly that.`);
      refresh();
    } else say(`Tooth ${tooth + 1} is already at 1. There is nothing left to file.`);
  }
});
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// --- shot presets (real game states, staged for the dossier) --------------
function stageShot(n) {
  loadRoom(0);
  if (n === 1) {
    // Cover: cabinet already opened and re-cut the key; safe is next.
    state.opened.add("cabinet");
    state.profile = [3, 1, 3, 2, 3];
    state.lastCut = 2;
    state.inventory = ["key", "note", "file", "wax"];
    state.secondsLeft = 641;
    state.cleanCuts = 1; state.combo = 2; state.bestCombo = 4;
    say("The padlock filed tooth 3. Now the safe wants the key you hold — 3·1·3·2·3.");
    refresh();
  } else if (n === 2) {
    // Payoff: safe just opened, second cut sparking, crank in hand.
    state.opened.add("cabinet"); state.opened.add("safe");
    state.profile = [3, 1, 3, 2, 2];
    state.lastCut = 4;
    state.inventory = ["key", "note", "file", "wax", "crank"];
    state.secondsLeft = 588;
    state.cleanCuts = 2; state.combo = 4; state.bestCombo = 8;
    state.dial = 11;
    built = buildRoomScene(ROOMS[0], state.profile, state.dial, "31323");
    sparkUntil = performance.now() + 60000;
    document.getElementById("thesis-title").textContent = "THE SAFE RE-CUT IT AGAIN.";
    document.getElementById("thesis-sub").textContent =
      "Tooth 5 filed 3 → 2. What is left is exactly what the door wants.";
    showPayoff("CLEAN CUT ×8", "Profile 3·1·3·2·2 · sum 11 · the dial is already set.");
    clearTimeout(showPayoff.timer);
    say("Crank in hand, dial at 11 — the sum of the surviving teeth. Turn the key.");
    refresh();
  } else if (n === 3) {
    state.opened.add("cabinet");
    state.profile = [3, 1, 3, 2, 3];
    state.inventory = ["key", "note", "file", "wax"];
    cleared.add(0);
    document.getElementById("thesis-title").textContent = "TWELVE ROOMS. ONE KEY, RE-CUT 36 TIMES.";
    document.getElementById("thesis-sub").textContent =
      "Every room a fresh blank. Every room exactly one order that works.";
    showBoard();
    refresh();
  } else if (n === 4) {
    state.opened = new Set(["cabinet", "safe", "door"]);
    state.profile = [3, 1, 3, 2, 2];
    state.lastCut = 4;
    state.inventory = ["key", "note", "file", "crank"];
    state.secondsLeft = 563;
    state.cleanCuts = 2; state.combo = 4; state.bestCombo = 8;
    state.dial = 11;
    built = buildRoomScene(ROOMS[0], state.profile, state.dial, "31323");
    document.getElementById("thesis-title").textContent = "ESCAPED IN THE ONLY ORDER.";
    document.getElementById("thesis-sub").textContent =
      "The key that opened the last door could not have opened the first.";
    state.escaped = true;
    renderEscaped(state, "S");
    document.getElementById("escaped-sub").textContent =
      "Cabinet filed tooth 3, the safe filed tooth 5, the door took what survived. " +
      "11 more rooms, 33 more locks, one key re-cut every time.";
    document.getElementById("escaped").style.display = "block";
    say("Out. The key is the record of the order you chose.");
    refresh();
  }
}

// --- loop -----------------------------------------------------------------
const clock = new THREE.Clock();
let secondAcc = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (built) {
    built.key.position.y = (SHOT === "2" ? 1.6 : 1.42) + Math.sin(t * 1.4) * 0.045;
    built.key.rotation.z = -0.16 + Math.sin(t * 0.9) * 0.03;
    built.key.rotation.y = -0.14 + Math.sin(t * 0.6) * 0.05;
    const sparking = performance.now() < sparkUntil;
    built.sparks.material.opacity = sparking ? 0.95 : Math.max(0, built.sparks.material.opacity - dt * 2);
    if (sparking) {
      built.sparks.rotation.y += dt * 2.4;
      built.sparks.position.y = 0.75 + Math.sin(t * 9) * 0.08;
    }
    if (state.escaped && built.door) {
      built.door.rotation.y = Math.min(0.85, built.door.rotation.y + dt * 0.7);
    }
  }
  if (SHOT === "2") {
    camera.position.set(2.6, 2.5, 1.6);
    camera.lookAt(2.2, 1.7, -4.4);
  } else if (SHOT === "4") {
    camera.position.set(1.8, 2.9, 3.4);
    camera.lookAt(1.6, 2.0, -4.6);
  } else {
    camera.position.set(mouseX * 0.35, 3.1 - mouseY * 0.18, 6.5);
    camera.lookAt(0, 2.35, -4.6);
  }
  if (!SHOT && !state.escaped) {
    secondAcc += dt;
    if (secondAcc >= 1) {
      secondAcc = 0;
      state.secondsLeft = Math.max(0, state.secondsLeft - 1);
      if (state.secondsLeft === 0) {
        say("Time. The room keeps the key. Press R to take a fresh blank.");
        state.escaped = true;
      }
      if (Date.now() - state.lastProgressAt > 75000) offerHint();
      renderStatus(state);
    }
  }
  if (built) renderer.render(built.scene, camera);
}

if (SHOT) stageShot(Number(SHOT));
else loadRoom(0);
animate();
window.__recut = { state, chooseLock, loadRoom };
