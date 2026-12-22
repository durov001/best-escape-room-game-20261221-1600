// SIGNAL v15 — authored revision (rev 2: render loop).
// main.js — render loop + the dilemma: pull now and lose the key, or read first.
import { freshState, shotState, CODE } from './state.js';
import { cabinSVG, divertSVG } from './cabin-scene.js';
import { checklist, timetable, keypad, dial, phone } from './locks.js';
import { title, stateList, choices, payoffBar, payoff } from './hud.js';
import { campaignHTML, debriefHTML } from './campaign.js';
import { sfx } from './audio.js';

const stage = document.getElementById('stage');
const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
let s = shot ? shotState(shot) : freshState();
let timer = null;      // rAF handle for the approaching train
let deadline = null;   // performance.now() when the express reaches the cabin

function scene1() {
  return `${cabinSVG(s)}${checklist(s)}${title()}${stateList(s)}
   ${timetable(s)}${keypad(s)}${dial(s)}${phone(s)}
   <div class="bubble" style="left:888px;top:92px;width:192px">BRAKES<br>WON'T HOLD!</div>
   <button id="leverhit" data-act="lever" aria-label="Pull the signal lever"></button>
   ${choices(s)}${s.toast ? `<div class="toast">${s.toast}</div>` : ''}`;
}
function scene2() {
  return `${divertSVG(s)}${checklist(s)}${stateList(s)}${payoff(s)}
   <div class="bubble" style="left:24px;top:200px;width:252px;color:#178a4c">THAT'S MY LAD!<br>CLEAN AS A WHISTLE!</div>
   ${payoffBar(s)}`;
}
function render() {
  stage.innerHTML = s.scene === 1 ? scene1() : s.scene === 2 ? scene2()
    : s.scene === 3 ? campaignHTML(s) : debriefHTML(s);
}
function toast(msg) { s.toast = msg; render(); setTimeout(() => { if (s.toast === msg) { s.toast = ''; render(); } }, 2600); }
// The train really approaches: every animation frame it grows in the window,
// the distance board counts down in metres, and under 70 m the whole frame
// starts to shudder. Full re-render only when the clock second changes.
function startClock() {
  if (shot || timer || s.scene !== 1) return;
  deadline = performance.now() + s.seconds * 1000;
  const tick = () => {
    if (s.scene !== 1) { timer = null; deadline = null; return; }
    const left = Math.max(0, (deadline - performance.now()) / 1000);
    s.dist = Math.max(12, Math.round(12 + 168 * left / 47));
    const whole = Math.ceil(left);
    if (whole !== s.seconds) { s.seconds = whole; render(); }
    const train = document.getElementById('trainfront');
    if (train) {
      const scale = 1 + Math.max(0, 180 - s.dist) / 168 * .16;
      const amp = s.dist < 70 ? (70 - s.dist) / 70 * 3.2 : 0;
      const now = performance.now();
      train.style.transform =
        `translate(${Math.sin(now / 27) * amp}px,${Math.cos(now / 33) * amp * .6}px) scale(${scale})`;
    }
    const board = document.getElementById('disttext');
    if (board) board.textContent = `${s.dist} m`;
    const price = document.querySelector('.choice .price');
    if (price) price.innerHTML = `train<br>${s.dist} m`;
    if (left <= 0) {
      timer = null; deadline = null; sfx.whistle(); s.seconds = 0;
      toast('TOO LATE — the express took the cabin. Press R to retry.'); render(); return;
    }
    timer = requestAnimationFrame(tick);
  };
  timer = requestAnimationFrame(tick);
}
function divert(forced) {
  if (timer) cancelAnimationFrame(timer);
  timer = null; deadline = null;
  s.pulled = true; s.trainState = 2; s.dist = 12; s.scene = 2;
  s.hasKey = !forced && s.codeKnown;
  s.score += 150; sfx.lever(); setTimeout(() => sfx.whistle(), 350); render();
}
const actions = {
  read() {
    if (s.codeKnown) return toast('Code 4–7–0 — keypad, bottom left!');
    s.started = true; s.codeKnown = true; s.seconds = Math.max(1, s.seconds - 8);
    if (deadline) deadline -= 8000;
    s.dist = Math.max(12, Math.round(12 + 168 * s.seconds / 47)); s.trainState = 1; s.phoneLine = 'There it is, circled red! 4–7–0!';
    sfx.good(); startClock(); toast('Code found: 4–7–0 — but −8 s — the express is closing!'); render();
  },
  pullnow() {
    if (s.pulled) return;
    s.forced = true; s.padlockOpen = true; s.dialSiding = true;
    s.phoneLine = 'The mail key, lad! It rode away!';
    divert(true);
  },
  key(el) {
    const k = el.dataset.k; s.started = true; startClock();
    if (s.padlockOpen) return;
    if (k === 'C') s.entry = '';
    else if (k === '⏎') return submitCode();
    else if (s.entry.length < 3) { s.entry += k; sfx.key(); if (s.entry.length === 3) return submitCode(); }
    render();
  },
  dial() {
    s.started = true; startClock();
    if (!s.padlockOpen) { sfx.bad(); return toast('The dial is chained to the padlock — keypad first.'); }
    s.dialSiding = !s.dialSiding; sfx.clank();
    s.phoneLine = s.dialSiding ? 'Points set! Now the red lever!' : 'Back to MAIN?! Lad…';
    render();
  },
  lever() {
    s.started = true; startClock();
    if (!s.padlockOpen) { sfx.bad(); return toast('Padlocked! Read the timetable, keypad 4–7–0.'); }
    if (!s.dialSiding) { sfx.bad(); return toast('Dial still on MAIN — swing it to SIDING first!'); }
    divert(false);
  },
  escape() { s.trainState = 3; s.scene = 4; sfx.good(); render(); },
  campaign() { s.scene = 3; render(); },
  play() { s = freshState(); render(); },
  noop() { toast('Finish box 7 first, lad.'); },
};
function submitCode() {
  if (s.entry === CODE) {
    s.padlockOpen = true; s.entry = ''; sfx.clank(); setTimeout(() => sfx.good(), 150);
    s.phoneLine = 'Padlock sprung! Dial to SIDING, quick!';
    toast('Padlock open! Turn the semaphore dial → SIDING.');
  } else { s.entry = ''; sfx.bad(); toast(s.codeKnown ? '✗ Wrong code — the timetable says 4–7–0.' : '✗ Wrong. The clue is in plain sight…'); }
  render();
}
stage.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
});
addEventListener('keydown', e => {
  if (e.key === 'r' || e.key === 'R') { s = freshState(); render(); return; }
  if (s.scene !== 1) return;
  if (e.key === '1') actions.pullnow();
  else if (e.key === '2') actions.read();
  else if (/^[0-9]$/.test(e.key)) actions.key({ dataset: { k: e.key } });
});
document.fonts.ready.then(render);
render();
