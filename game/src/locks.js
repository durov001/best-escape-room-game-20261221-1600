// SIGNAL v15 — authored revision (rev 2: locks).
// locks.js — the three locks and their clues, all on the cabin wall.
import { icPadlock, icKeypad, icSemaphore, icTimetable, icKey, icOil } from './icons.js';
export function checklist(s) {
  const row = (done, now, icon, text) =>
    `<div class="lockrow ${done ? 'done' : ''} ${now ? 'now' : ''}"><span class="box">${done ? '✓' : ''}</span><span>${icon} ${text}</span></div>`;
  const mm = `0:${String(Math.max(0, s.seconds)).padStart(2, '0')}`;
  return `<section class="panel" id="check"><h2>ESCAPE PLAN</h2>
   <div class="sub">${s.pulled ? 'All three locks open. Run!' : 'Three locks. One train. No brakes.'}</div>
   ${row(s.padlockOpen, !s.padlockOpen && s.codeKnown, icPadlock(s.padlockOpen), '1 · Lever frame padlock')}
   ${row(s.codeKnown, !s.codeKnown, icKeypad(), '2 · Keypad — timetable code')}
   ${row(s.dialSiding, s.padlockOpen && !s.dialSiding, icSemaphore(s.dialSiding), '3 · Semaphore dial → SIDING')}
   <div class="clockwrap">
     <svg width="62" height="62" viewBox="0 0 62 62"><circle cx="31" cy="31" r="27" fill="#fffdf4" stroke="#4a2c17" stroke-width="5"/>
     ${[0,90,180,270].map(a=>`<circle cx="${31+Math.cos(a*Math.PI/180)*20}" cy="${31+Math.sin(a*Math.PI/180)*20}" r="3" fill="#4a2c17"/>`).join('')}
     <path d="M31 31 L31 14 M31 31 L${31+Math.sin(s.seconds/47*6.28)*17} ${31-Math.cos(s.seconds/47*6.28)*17}" stroke="#d92b1f" stroke-width="5" stroke-linecap="round"/>
     <circle cx="31" cy="31" r="4.5" fill="#4a2c17"/></svg>
     <div class="t orange">${mm}</div><div class="d">${s.pulled ? 'TO SPARE' : 'TO IMPACT'}</div>
   </div></section>`;
}
export function timetable(s) {
  return `<button class="panel" id="timetable" data-act="read" aria-label="Read the timetable">
   <h3><span class="h3ic">${icTimetable(24)} TIMETABLE</span><span>47 SECONDS</span></h3>
   <table>
    <tr><td>06:12</td><td>MILK TRAIN</td><td>PLAT 2</td></tr>
    <tr class="hot"><td>06:47</td><td>EXPRESS No.47</td><td>PLAT <span class="circ">0</span></td></tr>
    <tr><td>07:04</td><td>MAIL VAN</td><td class="keycell">KEY ${icKey(19)}</td></tr>
    <tr><td>07:30</td><td>LOCAL</td><td>PLAT 1</td></tr>
   </table>
   <div class="note">${s.codeKnown ? 'Code circled in red: <b>4 – 7 – 0</b>. Keypad, now!' : 'Someone circled the express in red ink…'}</div>
  </button>`;
}
export function keypad(s) {
  const disp = (s.entry + '___').slice(0, 3).split('').join(' ');
  return `<section class="panel" id="keypad"><h3 class="h3ic">${icKeypad(24)} KEYPAD LOCK</h3>
   <div id="kpdisplay">${s.padlockOpen ? 'OPEN' : disp}</div>
   <div class="kpgrid">${[1,2,3,4,5,6,7,8,9,'C',0,'⏎'].map(k =>
     `<button data-act="key" data-k="${k}" aria-label="Key ${k}">${k}</button>`).join('')}</div></section>`;
}
export function dial(s) {
  const a = s.dialSiding ? 52 : -52;
  return `<button class="panel" id="dialbox" data-act="dial" aria-label="Turn the semaphore dial">
   <h3 class="h3ic" style="justify-content:center">${icSemaphore(s.dialSiding,24)} SEMAPHORE DIAL</h3>
   <svg width="164" height="112" viewBox="0 0 150 96">
     <path d="M18 84 A62 62 0 0 1 132 84" fill="none" stroke="#4a2c17" stroke-width="7"/>
     <path d="M18 84 A62 62 0 0 1 75 22" fill="none" stroke="#d92b1f" stroke-width="13"/>
     <path d="M75 22 A62 62 0 0 1 132 84" fill="none" stroke="#178a4c" stroke-width="13"/>
     <g transform="rotate(${a} 75 84)"><path d="M75 84 L75 34" stroke="#292524" stroke-width="8" stroke-linecap="round"/>
     <circle cx="75" cy="30" r="10" fill="${s.dialSiding ? '#22c55e' : '#ef4444'}" stroke="#4a2c17" stroke-width="4"/></g>
     <circle cx="75" cy="84" r="11" fill="#f59e0b" stroke="#4a2c17" stroke-width="4"/>
     <text x="26" y="96" font-family="Cond" font-size="15" fill="#b91c0d">MAIN</text>
     <text x="96" y="96" font-family="Cond" font-size="15" fill="#178a4c">SIDING</text>
   </svg>
   <div class="hint">${s.dialSiding ? 'Points set. Pull the red lever!' : 'Click to swing the points'}</div>
  </button>`;
}
export function phone(s) {
  return `<section class="panel" id="phone">
   <svg width="86" height="86" viewBox="0 0 86 86"><rect x="14" y="34" width="58" height="40" rx="10" fill="#292524" stroke="#4a2c17" stroke-width="5"/>
   <path d="M20 34 Q43 8 66 34" fill="none" stroke="#292524" stroke-width="13" stroke-linecap="round"/>
   <circle cx="20" cy="38" r="11" fill="#44403c" stroke="#4a2c17" stroke-width="4"/>
   <circle cx="66" cy="38" r="11" fill="#44403c" stroke="#4a2c17" stroke-width="4"/>
   <circle cx="43" cy="54" r="13" fill="#f59e0b" stroke="#4a2c17" stroke-width="4"/>
   <circle cx="43" cy="54" r="5" fill="#fff3d6"/></svg>
   <div><div class="voice">“${s.phoneLine}”</div><div class="who">— OLD TOM, SIGNALMAN · ON THE PHONE</div></div>
   <div class="inv"><div class="items">${icKey(30, s.hasKey ? '#d97706' : '#a8a29e')}${icTimetable(30)}${icOil(30)}</div><div class="cap">IN YOUR POCKETS</div></div>
  </section>`;
}
