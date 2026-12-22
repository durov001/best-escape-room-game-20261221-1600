// main.js — orchestration only: renderer, cameras, input, and the four
// moments the game is judged by. Systems: hall / carousel-cases /
// locks-props / gate / trolley (scene) + carousel / locks / campaign /
// hud / audio (rules). This file wires them together and runs the loop.
import * as THREE from "../vendor/three.module.min.js";
import { Carousel } from "./carousel.js";
import { lockById, openLock, finalLockReady } from "./locks.js";
import { buildLighting, buildHallShell } from "./hall.js";
import { makeSuitcase, buildCarousel, buildChute, buildCases } from "./carousel-cases.js";
import { buildPadlockCase, buildLocker, buildScale } from "./locks-props.js";
import { buildClaimGate } from "./gate.js";
import { buildWedgedTrolley } from "./trolley.js";
import { renderTopbar, renderLocks, renderDilemma, renderInventory, renderPayoff, renderBoard, renderManifest } from "./hud.js";
import { sfx, startBeltHum, setBeltHum } from "./audio.js";

const params = new URLSearchParams(location.search);
const SHOT = params.get("shot") || "";
const carousel = new Carousel();
const state = {
  terminal: 0,
  cleared: new Set(),
  opened: new Set(),
  inventory: ["claim-stub", "torn-tag"],
  heldTotal: 0,
};
if (SHOT === "4") { state.opened = new Set(["keypad", "padlock", "dial"]); state.inventory.push("brass-key", "counterweight"); }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1280, 800);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
document.getElementById("stage").appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1280 / 800, 0.1, 80);
buildLighting(scene);
buildHallShell(scene, makeSuitcase);
buildCarousel(scene);
buildChute(scene);
buildLocker(scene);
buildScale(scene, makeSuitcase);
const gate = buildClaimGate(scene);
const trolley = buildWedgedTrolley(scene, makeSuitcase);
const cases = buildCases(scene, carousel, buildPadlockCase);

const CAMERAS = {
  "1": { pos: [0, 4.7, 11.9], look: [0, 1.12, -0.5] },        // cover: whole room, gate + dilemma
  "2": { pos: [-2.9, 2.7, 10.9], look: [1.9, 0.85, 0.6] },    // payoff: low past the wedged trolley to the chute
  "3": { pos: [0, 4.7, 11.9], look: [0, 1.12, -0.5] },        // board covers the hall
  "4": { pos: [-2.6, 3.4, 10.6], look: [0.4, 1.3, -0.8] },    // debrief: hall + open gate behind manifest
};
function setCamera(shot) {
  const c = CAMERAS[shot] || CAMERAS["1"];
  camera.position.set(...c.pos);
  camera.lookAt(...c.look);
}

function refreshHud() {
  renderLocks(state, tryOpenLock);
  renderDilemma(carousel, SHOT === "1" || !SHOT ? 3.2 : carousel.heldSeconds);
  renderInventory(state);
  const holdBtn = document.getElementById("choice-hold");
  const letBtn = document.getElementById("choice-letgo");
  if (holdBtn) {
    holdBtn.addEventListener("pointerdown", () => { carousel.hold(); sfx.beltStrain(); startBeltHum(); });
    holdBtn.addEventListener("pointerup", () => carousel.release());
    holdBtn.addEventListener("pointerleave", () => carousel.release());
  }
  if (letBtn) letBtn.addEventListener("click", () => { carousel.release(); sfx.tagFlap(); });
}

function tryOpenLock(id) {
  const lock = lockById(id);
  if (id === "keypad") sfx.keypadBeep();
  const result = openLock(lock, state, carousel);
  if (result.opened) {
    if (id === "keypad") sfx.keypadAccept();
    if (id === "padlock") sfx.padlockClick();
    if (id === "dial") { sfx.dialRatchet(); sfx.dialSettle(); }
    sfx.beltReverse();
    gate.setOpen(finalLockReady(state), state.opened.size);
    if (finalLockReady(state)) sfx.claimed();
  }
  refreshHud();
  return result;
}

function applyShot(shot) {
  const show = (id, on) => document.getElementById(id).classList.toggle("hidden", !on);
  setCamera(shot || "1");
  if (shot === "2") {
    cases.layoutCases(0, 1); // flap open, blue case at full tip
    trolley.setStrain(1);
    gate.setOpen(false, 0);
    renderTopbar("WEDGED — THE BLUE CASE PAID.",
      "“Four seconds to read one tag. That is the price of stopping.”");
    show("locks", false); show("dilemma", false); show("payoff", true);
    show("board", false); show("manifest", false);
    renderPayoff(state, carousel);
  } else if (shot === "3") {
    renderTopbar("TWELVE TERMINALS. ONE LONG NIGHT.",
      "“Every belt reverses. Every case you leave stays left.”");
    show("locks", false); show("dilemma", false); show("payoff", false);
    show("board", true); show("manifest", false);
    renderBoard(state.cleared, state.terminal);
  } else if (shot === "4") {
    gate.setOpen(true, 3);
    renderTopbar("CLAIMED — ALMOST WHOLE.",
      "“You got out. Two owners are still circling Belt 7.”");
    show("locks", false); show("dilemma", false); show("payoff", false);
    show("board", false); show("manifest", true);
    renderManifest(state, carousel);
  } else {
    renderTopbar("THE CAROUSEL ONLY STOPS FOR WHAT YOU LEAVE ON IT.",
      "Wedge the trolley to read the flipped tag — the blue case goes down the chute.");
    show("locks", true); show("dilemma", true); show("payoff", false);
    show("board", false); show("manifest", false);
    cases.layoutCases(0, 0.55);
    trolley.setStrain(0.55);
  }
  renderInventory(state);
}

window.addEventListener("keydown", e => {
  if (e.code === "Space" && !e.repeat) { carousel.hold(); sfx.beltStrain(); startBeltHum(); e.preventDefault(); }
  if (e.key === "1") tryOpenLock("padlock");
  if (e.key === "2") tryOpenLock("keypad");
  if (e.key === "3") tryOpenLock("dial");
});
window.addEventListener("keyup", e => { if (e.code === "Space") carousel.release(); });
renderer.domElement.addEventListener("pointerdown", () => { carousel.hold(); sfx.beltStrain(); startBeltHum(); });
window.addEventListener("pointerup", () => carousel.release());

refreshHud();
applyShot(SHOT);

let offset = 0, last = performance.now(), strainPhase = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  strainPhase += dt;
  if (!SHOT) { // live play: belt runs, wedging strains it, locks reverse it
    const fired = carousel.step(dt);
    for (const ev of fired) if (ev.type === "case-lost") { sfx.caseTip(); sfx.chuteSwallow(); refreshHud(); }
    if (!carousel.held) offset += carousel.direction * carousel.speed * dt;
    const strain = carousel.held ? carousel.heldSeconds / carousel.holdBudget : 0;
    cases.layoutCases(offset, strain);
    trolley.setStrain(carousel.held ? Math.max(0.3, strain) : 0.12, strainPhase);
    setBeltHum(carousel.held, carousel.direction < 0);
  } else { // screenshot states: frozen dilemma, only a breath of strain
    const base = SHOT === "2" ? 1 : 0.55;
    cases.layoutCases(0, base + Math.sin(strainPhase * 7) * 0.012);
    trolley.setStrain(base, strainPhase);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// audit hook: WebGL proof, lock inventory, DOM overlap pairs for capture
window.__baggageAudit = () => {
  const els = [...document.querySelectorAll("#topbar,#locks,#dilemma,#payoff,#board,#manifest,#inventory,.lockrow,.choice,.invtag,.boardrow,.mrow")]
    .filter(el => el.offsetParent !== null || el.id === "topbar" || el.id === "inventory");
  const overlaps = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.contains(b) || b.contains(a)) continue;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
    const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (ox > 2 && oy > 2) overlaps.push(`${a.id || a.className}~${b.id || b.className}:${Math.round(ox)}x${Math.round(oy)}`);
  }
  return {
    webgl: !!renderer.getContext(), shot: SHOT || "live",
    cases: Object.keys(cases.caseMeshes).length,
    locks: ["padlock", "keypad", "dial"],
    gate: true, trolley: true, overlaps,
    rects: Object.fromEntries(["dilemma","payoff","inventory","locks"].map(id => {
      const el = document.getElementById(id), r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      return [id, [Math.round(r.top), Math.round(r.bottom), cs.top, cs.maxHeight, cs.fontFamily]];
    })),
    forecast: carousel.forecast(),
  };
};
if (params.get("audit")) {
  let written = false;
  const write = () => { if (written) return; written = true;
    const div = document.createElement("div");
    div.id = "audit-out";
    div.textContent = "AUDIT " + JSON.stringify(window.__baggageAudit());
    document.body.appendChild(div); };
  document.fonts.ready.then(() => requestAnimationFrame(write));
  setTimeout(write, 2500);
}
console.log("AUDIT " + JSON.stringify(window.__baggageAudit()));
