// SIGNAL v15 — authored revision (rev 2: hud).
// hud.js — title, train-state list, numbered choices with exact prices.
import { icTrain, icKey } from './icons.js';
export function title() {
  return `<div id="title" class="display">SIGNAL AT 47 SECONDS<small>ESCAPE THE SIGNAL CABIN</small></div>`;
}
export function stateList(s) {
  const states = [['APPROACHING', ''], ['BRAKING', ''], ['DIVERTED', 'good'], ['STOPPED', 'good']];
  return `<section class="panel" id="state"><h3 class="h3ic">${icTrain(24)} THE EXPRESS</h3>
   ${states.map(([n, c], i) => `<div class="staterow ${c} ${s.trainState === i ? 'on' : ''}"><span class="dot"></span>${n}</div>`).join('')}
  </section>`;
}
export function choices(s) {
  return `<section class="panel" id="choices">
   <button class="choice" data-act="pullnow"><span class="num">1</span>
     <span><b>PULL NOW</b><span>Force the lever — mail key lost</span></span>
     <span class="price">train<br>${s.dist} m</span></button>
   <button class="choice" data-act="read"><span class="num">2</span>
     <span><b>READ TIMETABLE</b><span>Find the keypad code first</span></span>
     <span class="price">−8 s<br>train 151 m</span></button>
   <div class="score"><div class="v orange">${s.score.toLocaleString('en-US')}</div><div class="c">SCORE</div></div>
  </section>`;
}
export function payoffBar(s) {
  return `<section class="panel" id="choices">
   <button class="choice" data-act="escape"><span class="num">➜</span>
     <span><b>${s.hasKey ? 'UNLOCK THE DOOR' : 'CLIMB OUT THE WINDOW'}</b><span>${s.hasKey ? 'Mail key in hand — walk out free' : 'No key. Squeeze past the lever frame'}</span></span>
     <span class="price">${s.seconds} s<br>to spare</span></button>
   <button class="choice" data-act="campaign"><span class="num">▦</span>
     <span><b>12 SIGNAL BOXES</b><span>See the whole line · 36 locks</span></span>
     <span class="price">box<br>7 / 12</span></button>
   <div class="score"><div class="v orange">${s.score.toLocaleString('en-US')}</div><div class="c">SCORE</div></div>
  </section>`;
}
export function payoff(s) {
  return `<div id="payoff"><div class="big display">LAST SIGNAL ×8</div>
   <div class="chips"><span class="chip">DIVERTED AT <b>12 m</b></span>
   <span class="chip">BONUS <b>+150</b></span>
   <span class="chip h3ic">${icKey(22)} ${s.hasKey ? 'MAIL KEY SAVED' : 'MAIL KEY LOST'}</span></div></div>`;
}
