// SIGNAL v15 revision — campaign board + debrief, authored fresh.
// campaign.js — twelve signal boxes board + escaped debrief. Each box card is
// its own little painting: mill wheel, harbour boat, tunnel mouth, snow, fog.
import { icRoute, icGraph, icKey, icSemaphore, icPadlock } from './icons.js';
import { wallSVG } from './cabin-scene.js';

const BOXES = [
 ['DAWN JUNCTION','A','0:31',3],['MILL CROSSING','A','0:28',3],['HARBOUR SIDING','B','0:19',3],['QUARRY GATE','A','0:34',3],
 ['FOGGY HALT','B','0:12',3],['NIGHT MAIL','A','0:26',3],['47 SECONDS','—','YOU ARE HERE',2],['EMBER TUNNEL','LOCK','—',0],
 ['FLOOD BRIDGE','LOCK','—',0],['LAST FERRY','LOCK','—',0],['WINTER POINTS','LOCK','—',0],['MIDNIGHT EXPRESS','LOCK','—',0]];

// One distinct scene per box (twelve paintings). Common grammar: sky, hill, cabin, signal.
function mini(i, locked) {
  const skies = [['#f7b267','#ffe9b0'],['#7fb069','#e8f3c8'],['#5aa7b8','#d8f0e8'],['#e9c46a','#fff3d6'],
                 ['#9db8ad','#e6efe9'],['#1d3557','#4a6b8a'],['#f4a259','#ffcf87'],['#4a3a52','#8a6b7c'],
                 ['#5a8ab8','#cfe4f2'],['#e88a5a','#ffe0b8'],['#a8c8e0','#eef6fc'],['#141c33','#33456e']][i];
  const night = i === 5 || i === 11;
  const cabin = `<g stroke="#3a2412" stroke-width="2.6" stroke-linejoin="round">
    <rect x="12" y="26" width="32" height="26" rx="3.4" fill="#8a5a2b"/>
    <path d="M12 34h32M12 42h32" stroke="#5e3a10" stroke-width="2"/>
    <path d="M8 28 L28 13 L48 28Z" fill="#7c2d12"/>
    <rect x="22" y="35" width="12" height="11" fill="#ffd166"/>
    <path d="M24 37 L32 44" stroke="#ffffff" stroke-width="2.6" opacity=".5"/></g>`;
  const signal = (armCol, ang = 0) => `<g stroke="#3a2412" stroke-width="2.4">
    <path d="M92 56 V16" stroke="#f5f0e1" stroke-width="4.4"/>
    <g transform="rotate(${ang} 92 20)"><rect x="92" y="16.6" width="22" height="6.8" rx="2" fill="${armCol}"/>
    <rect x="107" y="16.6" width="6" height="6.8" fill="#fff8ec" stroke="none"/></g>
    <rect x="87.4" y="28" width="9.2" height="11" rx="2" fill="#292524"/>
    <circle cx="92" cy="33.5" r="3" fill="${armCol === '#178a4c' ? '#22c55e' : '#ef4444'}" stroke="none"/></g>`;
  const extra = [
    // 0 dawn: sun with rays over the junction
    `<circle cx="88" cy="18" r="11" fill="#ffdf8e"/><g stroke="#ffb703" stroke-width="3" stroke-linecap="round">
      <path d="M88 2v5M72 8l4 4M104 8l-4 4M70 20h6M100 20h6"/></g>`,
    // 1 mill: waterwheel + stream
    `<g stroke="#5e3a10" stroke-width="3"><circle cx="66" cy="34" r="15" fill="none"/>
      ${[0,45,90,135].map(a=>`<path d="M66 34 L${66+14*Math.cos(a*Math.PI/180)} ${34+14*Math.sin(a*Math.PI/180)} M66 34 L${66-14*Math.cos(a*Math.PI/180)} ${34-14*Math.sin(a*Math.PI/180)}"/>`).join('')}
      <circle cx="66" cy="34" r="4" fill="#8a5a2b"/></g>
     <path d="M48 56 Q66 48 84 56 T118 54" fill="none" stroke="#5aa7b8" stroke-width="5"/>`,
    // 2 harbour: boat + water + gulls
    `<path d="M0 50 Q20 44 40 50 T80 50 T118 50 L118 62 L0 62Z" fill="#2a7a9c"/>
     <g stroke="#3a2412" stroke-width="2.4"><path d="M56 48 L92 48 L84 56 L62 56Z" fill="#8c2f22"/>
     <path d="M74 48 V22" stroke="#5e3a10" stroke-width="3.4"/><path d="M74 24 L92 44 L74 44Z" fill="#fff8ec"/></g>
     <path d="M18 14 q5 -5 10 0 q5 -5 10 0 M44 8 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#2b3a3a" stroke-width="2.2"/>`,
    // 3 quarry: rock face + crane hook + stone blocks
    `<path d="M52 62 L64 22 L92 14 L118 30 L118 62Z" fill="#8a7a68"/>
     <path d="M64 22 L80 40 L70 62 M92 14 L96 38 L118 44" fill="none" stroke="#5e5040" stroke-width="3"/>
     <path d="M58 8 H104 M96 8 V24" stroke="#44403c" stroke-width="3.6"/>
     <rect x="86" y="24" width="20" height="13" fill="#a89a86" stroke="#5e5040" stroke-width="2.6"/>`,
    // 4 fog: layered mist bands, signal lamp glowing through
    `<g fill="#ffffff"><ellipse cx="34" cy="24" rx="42" ry="10" opacity=".75"/>
      <ellipse cx="84" cy="38" rx="48" ry="11" opacity=".85"/><ellipse cx="30" cy="50" rx="52" ry="10" opacity=".9"/></g>
     <circle cx="92" cy="33" r="13" fill="#f87171" opacity=".5"/>`,
    // 5 night mail: moon, stars, lit van window
    `<circle cx="96" cy="15" r="10" fill="#fff3c4"/><circle cx="91" cy="12" r="8.4" fill="#1d3557"/>
     <g fill="#fff8ec">${[[18,10],[40,16],[62,8],[78,20],[30,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.9"/>`).join('')}</g>
     <rect x="52" y="38" width="34" height="16" rx="3" fill="#8c2f22" stroke="#3a2412" stroke-width="2.4"/>
     <rect x="58" y="42" width="9" height="8" fill="#ffd166"/><rect x="71" y="42" width="9" height="8" fill="#ffe9b0"/>`,
    // 6 47 seconds: the express head-on, lamp blazing
    `<g stroke="#3a2412" stroke-width="2.6"><circle cx="74" cy="38" r="19" fill="#1f6f4a"/>
      <circle cx="74" cy="38" r="13" fill="#292524"/><circle cx="74" cy="30" r="6.4" fill="#fff7cc"/>
      <path d="M62 22 L66 8 H82 L86 22Z" fill="#292524"/><ellipse cx="74" cy="52" rx="9" ry="5.4" fill="#d92b1f"/>
      <text x="74" y="55.4" text-anchor="middle" font-family="Display" font-size="8.4" fill="#fff3d6" stroke="none">47</text></g>
     <circle cx="74" cy="30" r="13" fill="#ffec99" opacity=".55"/>`,
    // 7 ember tunnel: arch mouth, ember glow, rails in
    `<path d="M48 62 V34 Q48 12 78 12 Q108 12 108 34 V62Z" fill="#4a4038"/>
     <path d="M58 62 V38 Q58 22 78 22 Q98 22 98 38 V62Z" fill="#171210"/>
     <ellipse cx="78" cy="56" rx="13" ry="6" fill="#e86a00" opacity=".85"/>
     <ellipse cx="78" cy="57" rx="7" ry="3.4" fill="#ffb703"/>
     <path d="M64 62 L74 50 M92 62 L82 50" stroke="#d6d3d1" stroke-width="3"/>`,
    // 8 flood bridge: arch over risen water
    `<path d="M0 48 Q30 42 59 48 T118 48 L118 62 L0 62Z" fill="#3a7ab8"/>
     <path d="M6 48 Q59 22 112 48" fill="none" stroke="#8a5a2b" stroke-width="7"/>
     <path d="M30 40 V52 M59 33 V52 M88 40 V52" stroke="#5e3a10" stroke-width="4"/>
     <path d="M14 56 q10 -4 20 0 M70 58 q10 -4 20 0" fill="none" stroke="#cfe4f2" stroke-width="3"/>`,
    // 9 last ferry: paddle boat at dusk
    `<path d="M0 52 Q24 46 48 52 T96 52 T118 50 L118 62 L0 62Z" fill="#2a6b8c"/>
     <g stroke="#3a2412" stroke-width="2.4"><path d="M44 50 L104 50 L94 58 L54 58Z" fill="#5e4630"/>
     <rect x="56" y="36" width="34" height="14" rx="3" fill="#f3e2c2"/>
     ${[61,70,79].map(x=>`<rect x="${x}" y="40" width="6" height="7" fill="#ffd166" stroke="none"/>`).join('')}
     <path d="M88 36 V22 h7 v14" fill="#292524"/><circle cx="92" cy="17" r="5" fill="#fff8ec" opacity=".85" stroke="none"/></g>`,
    // 10 winter: snow ground, snowy pine, falling flakes
    `<path d="M0 50 Q40 42 118 48 L118 62 L0 62Z" fill="#ffffff"/>
     <g><path d="M70 52 L84 20 L98 52Z" fill="#2a5f4a"/><path d="M76 36 L84 20 L92 36Z" fill="#ffffff" opacity=".85"/>
     <rect x="81" y="50" width="6" height="9" fill="#5e2f0c"/></g>
     <g fill="#ffffff">${[[16,12],[38,20],[56,10],[104,16],[94,30],[26,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>`,
    // 11 midnight express: side train under moon
    `<circle cx="104" cy="13" r="8.6" fill="#fff3c4"/><circle cx="100" cy="10.6" r="7.2" fill="#141c33"/>
     <g fill="#fff8ec">${[[14,9],[34,15],[54,8],[72,17]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>
     <g stroke="#3a2412" stroke-width="2.4"><rect x="46" y="38" width="52" height="14" rx="6" fill="#17603a"/>
     <rect x="92" y="34" width="14" height="18" rx="4" fill="#292524"/>
     <path d="M94 34 L96 24 h7 l2 10Z" fill="#292524"/>
     ${[56,68,80].map(x=>`<rect x="${x}" y="42" width="7" height="7" fill="#ffd166" stroke="none"/>`).join('')}
     <circle cx="58" cy="55" r="6" fill="#7c1d12"/><circle cx="82" cy="55" r="6" fill="#7c1d12"/>
     <circle cx="108" cy="43" r="4.4" fill="#fff7cc"/></g>
     <circle cx="110" cy="43" r="10" fill="#ffec99" opacity=".5"/>`,
  ][i];
  return `<svg width="132" height="70" viewBox="0 0 118 62" class="mini">
   <defs><linearGradient id="m${i}sky" x1="0" y1="0" x2="0" y2="1">
     <stop offset="0" stop-color="${skies[0]}"/><stop offset="1" stop-color="${skies[1]}"/></linearGradient>
    <clipPath id="m${i}clip"><rect width="118" height="62" rx="9"/></clipPath></defs>
   <g clip-path="url(#m${i}clip)">
    <rect width="118" height="62" fill="url(#m${i}sky)"/>
    <path d="M0 46 Q40 32 118 42 L118 62 L0 62Z" fill="${night ? '#1e3a2a' : i === 10 ? '#dfeef8' : '#2f6339'}"/>
    <path d="M0 52 Q50 44 118 50 L118 62 L0 62Z" fill="${night ? '#14301c' : i === 10 ? '#ffffff' : '#1e4d2a'}" opacity=".8"/>
    ${extra}${cabin}${i === 6 ? '' : signal(i % 3 === 0 ? '#178a4c' : '#d92b1f', i % 3 === 0 ? -34 : 0)}
    <path d="M0 58 H118" stroke="#5e2f0c" stroke-width="4.6"/>
    <path d="M0 58 H118" stroke="#d6d3d1" stroke-width="1.8" stroke-dasharray="7 6"/>
    ${locked ? '<rect width="118" height="62" fill="#3a4a4a" opacity=".34"/>' : ''}
   </g>
   <rect width="118" height="62" rx="9" fill="none" stroke="#4a2c17" stroke-width="3"/></svg>`;
}

export function campaignHTML(s) {
  return `${wallSVG()}
  <section class="panel" id="camphead"><div class="display">TWELVE SIGNAL BOXES</div>
   <div class="meta">36 LOCKS · ONE LINE<br><span class="orange" style="font-size:26px">18 / 36 OPEN</span><br>BOX 7: 47 SECONDS</div></section>
  <div id="campgrid">${BOXES.map(([name, grade, best, locks], i) => {
    const locked = grade === 'LOCK';
    return `<button class="panel boxcard ${locked ? 'locked' : ''} ${i === 6 ? 'here' : ''}" data-act="${i === 6 ? 'play' : 'noop'}">
     <span class="no">${String(i + 1).padStart(2, '0')}</span><h4>${name}</h4>
     <div class="cardrow">${mini(i, locked)}
     <div><div class="locks">${'<span style="color:#178a4c">●</span>'.repeat(locks)}${'<span style="color:#a8a29e">○</span>'.repeat(3 - locks)}</div>
     <div class="best">${locked ? 'LOCKED' : i === 6 ? 'BEST —' : 'BEST ' + best}</div>
     ${locked ? `<div class="lockic">${icPadlock(false, 26)}</div>` : ''}</div></div>
     ${!locked && grade !== '—' ? `<span class="stamp">${grade}</span>` : ''}
     ${i === 6 ? '<span class="stamp play">PLAY ▶</span>' : ''}
    </button>`; }).join('')}</div>
  <section class="panel" id="route"><h3 class="h3ic">${icRoute(24)} THE LINE HOME — EVERY BOX, THREE LOCKS, ONE DEPARTING TRAIN</h3>
   <svg width="1196" height="78" viewBox="0 0 1196 78">
    <path d="M30 48 Q300 14 598 48 T1166 48" fill="none" stroke="#5e2f0c" stroke-width="10"/>
    <path d="M30 48 Q300 14 598 48 T1166 48" fill="none" stroke="#d6d3d1" stroke-width="3.4" stroke-dasharray="14 10"/>
    ${BOXES.map((b, i) => { const x = 30 + i * 103, y = 48 - Math.sin(i / 11 * Math.PI) * 17;
      return `<circle cx="${x}" cy="${y}" r="${i === 6 ? 18 : 13}" fill="${i < 6 ? '#178a4c' : i === 6 ? '#d92b1f' : '#a8a29e'}" stroke="#4a2c17" stroke-width="4"/>
      <circle cx="${x-4}" cy="${y-5}" r="3.4" fill="#ffffff" opacity=".65"/>
      <text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Mono" font-size="13" fill="#fff">${i + 1}</text>`; }).join('')}
    <text x="648" y="77" text-anchor="middle" font-family="Cond" font-size="16" fill="#b91c0d">▲ YOU ARE HERE — 47 SECONDS</text>
   </svg></section>`;
}

export function debriefHTML(s) {
  const rows = [
    ['Timetable code read in plain sight', '+120'],
    ['Keypad 4–7–0, padlock sprung', '+180'],
    ['Semaphore dial → SIDING', '+200'],
    ['LAST SIGNAL ×8 — diverted at 12 m', '+150'],
    [s.hasKey ? 'Mail key saved, door unlocked' : 'Mail key lost with the van', s.hasKey ? '+250' : '+0'],
    [`Time to spare · ${s.seconds} s`, `+${s.seconds * 10}`]];
  const total = 120 + 180 + 200 + 150 + (s.hasKey ? 250 : 0) + s.seconds * 10;
  const grade = s.hasKey && s.seconds >= 8 ? 'A' : s.hasKey ? 'B' : 'C';
  const pts = [[70,58],[180,120],[300,196],[420,286],[520,372],[596,428],[640,442]];
  const line = `M${pts.map(p=>p.join(' ')).join(' L')}`;
  return `${wallSVG()}
  <section class="panel" id="debriefL"><div class="display">ESCAPED!</div>
   <div class="gradestamp">${grade}</div>
   <p style="font-family:Voice;font-size:20px;color:#7a3b12">“Knew you had it in you, lad.” — Old Tom</p>
   <table class="tally">${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
   <tr class="total"><td>TOTAL</td><td>${total.toLocaleString('en-US')}</td></tr></table>
   <p style="margin-top:12px;font-size:17px;color:#6b4a24;max-width:372px">The express took the siding at <b>12 metres</b>. The cabin still stands. So do you.</p>
  </section>
  <section class="panel" id="graph"><h3 class="h3ic">${icGraph(26)} HOW CLOSE IT CAME</h3>
   <svg width="624" height="430" viewBox="0 0 680 470">
    <defs><linearGradient id="garea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d92b1f" stop-opacity=".34"/>
      <stop offset="1" stop-color="#ffb703" stop-opacity=".06"/></linearGradient></defs>
    ${[0,1,2,3,4].map(i=>`<path d="M70 ${58+i*96} H640" stroke="#c9a35f" stroke-width="2" stroke-dasharray="6 7"/>
      <text x="60" y="${64+i*96}" text-anchor="end" font-family="Mono" font-size="17" fill="#7a4a1a">${180-i*42} m</text>`).join('')}
    <path d="${line} L640 442 L70 442Z" fill="url(#garea)"/>
    <path d="M70 442 H640" stroke="#4a2c17" stroke-width="5"/>
    <path d="${line}" fill="none" stroke="#7c130c" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".35" transform="translate(0 4)"/>
    <path d="${line}" fill="none" stroke="#d92b1f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M640 442 Q668 430 672 396" fill="none" stroke="#178a4c" stroke-width="8" stroke-linecap="round"/>
    ${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.6" fill="#ffb703" stroke="#4a2c17" stroke-width="3.5"/>
      <circle cx="${x-2.6}" cy="${y-2.8}" r="2.6" fill="#ffffff"/>`).join('')}
    <g font-family="Cond" font-size="18"><text x="86" y="46" fill="#b91c0d">180 m · 0:47 — LOCKED IN</text>
    <text x="300" y="178" fill="#7a4a1a">60 m · CODE READ</text>
    <text x="428" y="268" fill="#7a4a1a">24 m · DIAL SET</text>
    <text x="392" y="468" fill="#178a4c" font-size="21">12 m · LAST SIGNAL ×8 → SIDING</text></g>
    <!-- the express, drawn, swerving past the cabin at the foot of the graph -->
    <g transform="translate(536 394)" stroke="#3a2412" stroke-width="3" stroke-linejoin="round">
     <rect x="-62" y="-26" width="62" height="32" rx="10" fill="#1f6f4a"/>
     <rect x="-62" y="-26" width="62" height="10" rx="5" fill="#57b87e" stroke="none"/>
     <path d="M-44 -26 A11 13 0 0 1 -22 -26Z" fill="#e8a83c"/>
     <rect x="-64" y="-34" width="20" height="28" rx="5" fill="#14532d"/>
     <rect x="-60" y="-30" width="12" height="13" fill="#bfe8e2"/>
     <rect x="-2" y="-30" width="24" height="36" rx="7" fill="#292524"/>
     <path d="M2 -30 L5 -44 h13 l3 14Z" fill="#292524"/>
     <circle cx="12" cy="-12" r="6.4" fill="#fff7cc"/>
     <circle cx="-40" cy="12" r="10" fill="#7c1d12"/><circle cx="-12" cy="12" r="10" fill="#7c1d12"/>
     <path d="M-40 12 H-12" stroke="#e7e5e4" stroke-width="4.4"/>
     <circle cx="-30" cy="-38" r="8" fill="#fff8ec" opacity=".9" stroke="none"/>
     <circle cx="-16" cy="-48" r="6" fill="#fff8ec" opacity=".8" stroke="none"/></g>
    <g transform="translate(618 442)" stroke="#3a2412" stroke-width="3.5" stroke-linejoin="round">
     <rect x="-4" y="-44" width="34" height="44" rx="4" fill="#8a5a2b"/>
     <path d="M-4 -30h34M-4 -16h34" stroke="#5e3a10" stroke-width="2.4"/>
     <path d="M-9 -42 L13 -62 L35 -42Z" fill="#7c2d12"/>
     <rect x="6" y="-34" width="14" height="14" fill="#ffd166"/>
     <path d="M8 -32 L18 -22" stroke="#ffffff" stroke-width="3" opacity=".5"/></g>
   </svg>
   <div class="cap">Distance to the cabin, second by second. Twelve metres of mercy.</div>
  </section>
  <div id="favours">
   <section class="panel favour"><h4 class="h3ic">${icKey(24)} THE MAIL KEY</h4><p>${s.hasKey ? 'Saved from the van. The door opened like it was never locked.' : 'Rode away on the siding. The window was… snug.'}</p></section>
   <section class="panel favour"><h4 class="h3ic">${icSemaphore(true, 24)} OLD TOM APPROVES</h4><p>“Points set clean, lever pulled true. Tea’s on me, lad.”</p></section>
   <button class="panel favour" data-act="campaign"><h4>▶ NEXT SIGNAL BOX</h4><p>Box 8 · Ember Tunnel — three new locks, one departing train.</p></button>
  </div>
  <section class="panel" id="choices">
   <button class="choice" data-act="play"><span class="num">↻</span>
     <span><b>PLAY AGAIN</b><span>Beat 9 seconds to spare</span></span>
     <span class="price">box 7<br>47 s</span></button>
   <button class="choice" data-act="campaign"><span class="num">▦</span>
     <span><b>12 SIGNAL BOXES</b><span>36 locks along the line home</span></span>
     <span class="price">18 / 36<br>open</span></button>
   <div class="score"><div class="v orange">${s.score.toLocaleString('en-US')}</div><div class="c">SCORE</div></div>
  </section>`;
}
