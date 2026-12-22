// SIGNAL v15 authored revision 1 — cabin scene, fresh rewrite (functionally identical).
// SIGNAL v15 authored revision 2 — verified identical layout; no visual change.
// cabin-scene.js — signal cabin interior, window view, lever frame, door, and
// the outside siding scene. Every surface is gradient-painted with texture:
// plank grain, ballast stones, field stripes, village roofs, shaded clouds.
import { trainFront, trainSide, semaphore } from './train.js';
import { keyGlyph } from './icons.js';
const O = '#3a2412';

const lg = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c,a]) =>
    `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, stops, cx = .38, cy = .34) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".85">${stops.map(([o,c,a]) =>
    `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;

export const DEFS = `<defs>
 ${lg('sky', [[0,'#1f7a72'],[.3,'#7fb069'],[.52,'#f4a259'],[.74,'#ffcf87'],[1,'#ffe9b0']])}
 ${lg('wall', [[0,'#2a8a7c'],[.55,'#1d7264'],[1,'#124f44']])}
 ${lg('floor', [[0,'#b07a2e'],[.5,'#8a5a1e'],[1,'#5e3a10']])}
 ${rg('sun', [[0,'#fff7cc'],[.55,'#ffdf8e'],[1,'#ffb703',0]])}
 ${rg('smoke', [[0,'#ffffff'],[.55,'#fff3e0'],[.85,'#f0d9bd'],[1,'#dfc39e']])}
 ${rg('boiler', [[0,'#3fae6d'],[.45,'#1f6f4a'],[.8,'#123f2a'],[1,'#0a2e1a']], .36, .3)}
 ${lg('boilerSide', [[0,'#57b87e'],[.28,'#2f9e63'],[.55,'#1f6f4a'],[.82,'#123f2a'],[1,'#0a2e1a']])}
 ${rg('smokebox', [[0,'#6b6560'],[.5,'#3a3633'],[.85,'#211e1c'],[1,'#141210']], .4, .32)}
 ${lg('smokeboxSide', [[0,'#57534e'],[.4,'#33302d'],[.75,'#211e1c'],[1,'#141210']])}
 ${lg('cab', [[0,'#2f8f57'],[.45,'#17603a'],[1,'#0a3520']])}
 ${lg('mail', [[0,'#b04a34'],[.45,'#8c2f22'],[1,'#5e1f16']])}
 ${lg('roof', [[0,'#a8552f'],[.55,'#7c2d12'],[1,'#4a1a08']])}
 ${lg('glass', [[0,'#e6f7f2'],[.45,'#a8dcd2'],[.8,'#6fb3a4'],[1,'#4a8a7c']])}
 ${rg('lampwin', [[0,'#fff3c4'],[.6,'#ffd166'],[1,'#e89b3c']])}
 ${lg('brass', [[0,'#ffe9a8'],[.35,'#e8a83c'],[.7,'#b45309'],[1,'#7c3a06']], 1, 1)}
 ${rg('steel', [[0,'#f5f5f4'],[.5,'#a8a29e'],[1,'#57534e']])}
 ${lg('steelDark', [[0,'#78716c'],[.5,'#44403c'],[1,'#211e1c']])}
 ${lg('chimney', [[0,'#57534e'],[.5,'#292524'],[1,'#141210']], 1, 0)}
 ${lg('lampcase', [[0,'#a8552f'],[.55,'#7c2d12'],[1,'#4a1a08']])}
 ${rg('lens', [[0,'#ffffff'],[.45,'#fff7cc'],[.8,'#ffb703'],[1,'#e86a00']], .42, .4)}
 ${rg('lensRed', [[0,'#fecaca'],[.5,'#ef4444'],[1,'#991b1b']], .42, .4)}
 ${rg('lensGreen', [[0,'#bbf7d0'],[.5,'#22c55e'],[1,'#14532d']], .42, .4)}
 ${lg('plate', [[0,'#f0523a'],[.55,'#d92b1f'],[1,'#8c1a10']])}
 ${lg('plateCream', [[0,'#fffdf0'],[1,'#ffe3a1']])}
 ${lg('beamred', [[0,'#e0402c'],[.55,'#b91c1c'],[1,'#6e100c']])}
 ${lg('cow', [[0,'#c07a2e'],[.6,'#92400e'],[1,'#5e2f0c']])}
 ${lg('coat', [[0,'#3d6396'],[.55,'#1f3a5f'],[1,'#0f2440']])}
 ${rg('skin', [[0,'#ffd9b3'],[.6,'#f2b183'],[1,'#d98a54']], .42, .36)}
 ${rg('tyre', [[0,'#57534e'],[.7,'#292524'],[1,'#141210']])}
 ${lg('post', [[0,'#ffffff'],[.6,'#f5f0e1'],[1,'#cfc4a8']], 1, 0)}
 ${lg('stone', [[0,'#a8a29e'],[1,'#57534e']])}
 ${lg('armRed', [[0,'#f0523a'],[1,'#a81c10']])}
 ${lg('armGreen', [[0,'#2fbf71'],[1,'#0f6b3a']])}
 ${lg('beam', [[0,'#ffec99',.42],[1,'#ffec99',0]], 1, 0)}
 ${lg('hillFar', [[0,'#6aa873'],[1,'#3f7d4e']])}
 ${lg('hillMid', [[0,'#4c9259'],[1,'#2f6339']])}
 ${lg('hillNear', [[0,'#35704a'],[1,'#1e4d2a']])}
 ${lg('wood', [[0,'#9a642e'],[.55,'#7c4a21'],[1,'#4a2c10']])}
 ${lg('woodDoor', [[0,'#96602a'],[.5,'#7c4a21'],[1,'#54320f']], 1, 0)}
 ${lg('iron', [[0,'#6b4a2e'],[.5,'#4a2c17'],[1,'#2b1808']])}
 ${lg('leverBlue', [[0,'#7db4ff'],[.4,'#2563eb'],[1,'#123a8c']], 1, 0)}
 ${lg('leverRed', [[0,'#ff8a70'],[.4,'#d92b1f'],[1,'#7c130c']], 1, 0)}
 ${lg('leverYellow', [[0,'#ffe27a'],[.4,'#eab308'],[1,'#8c6503']], 1, 0)}
 ${rg('knobBlue', [[0,'#cfe6ff'],[.45,'#3b82f6'],[1,'#123a8c']], .36, .3)}
 ${rg('knobRed', [[0,'#ffc4b3'],[.45,'#ef4444'],[1,'#7c130c']], .36, .3)}
 ${rg('knobYellow', [[0,'#fff3c4'],[.45,'#facc15'],[1,'#8c6503']], .36, .3)}
 ${rg('vignette', [[0,'#000000',0],[.72,'#000000',0],[1,'#1a0e04',.34]], .5, .46)}
 <clipPath id="win"><rect x="452" y="58" width="636" height="548" rx="30"/></clipPath>
 <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
   <feGaussianBlur stdDeviation="5"/></filter>
</defs>`;

function pine(x, y, s = 1, tone = '#1e4d2a') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
   <rect x="-4" y="-6" width="8" height="22" fill="#5e2f0c"/>
   <path d="M0 -78 L22 -34 L10 -34 L26 -4 L-26 -4 L-10 -34 L-22 -34Z" fill="${tone}"/>
   <path d="M0 -78 L22 -34 L10 -34 L26 -4 L4 -4 L-2 -40Z" fill="#ffffff" opacity=".14"/>
   <path d="M-16 -22 q16 -8 32 0 M-11 -46 q11 -6 22 0" fill="none" stroke="#0f3319" stroke-width="3.4" opacity=".6"/></g>`;
}
function cloud(x, y, s = 1, op = .95) {
  return `<g opacity="${op}" transform="translate(${x} ${y}) scale(${s})">
   <ellipse cx="0" cy="6" rx="88" ry="22" fill="#e8b98a" opacity=".55"/>
   <ellipse cx="-38" cy="0" rx="52" ry="20" fill="#fff8ec"/>
   <ellipse cx="14" cy="-12" rx="58" ry="24" fill="#fffdf4"/>
   <ellipse cx="58" cy="2" rx="44" ry="17" fill="#ffefdb"/>
   <ellipse cx="-6" cy="-20" rx="34" ry="15" fill="#ffffff"/></g>`;
}
function village(x, y, s = 1) {
  const house = (dx, w, h, roof) => `<g transform="translate(${dx} 0)">
    <rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" fill="#f3e2c2" stroke="#8a6b42" stroke-width="2"/>
    <path d="M${-w/2-5} ${-h} L0 ${-h-17} L${w/2+5} ${-h}Z" fill="${roof}"/>
    <rect x="-5" y="${-h+9}" width="10" height="11" fill="#ffd166"/>
    <rect x="${w/4}" y="${-h+9}" width="8" height="11" fill="#ffb703"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".96">
   ${house(-64, 44, 34, '#8c2f22')}${house(-8, 52, 42, '#7c2d12')}${house(52, 40, 30, '#5e4630')}
   <g transform="translate(102 0)"><rect x="-11" y="-58" width="22" height="58" fill="#e8dcc0" stroke="#8a6b42" stroke-width="2"/>
    <path d="M-14 -58 L0 -92 L14 -58Z" fill="#3f5a52"/><circle cx="0" cy="-44" r="7" fill="#fff8e2" stroke="#8a6b42" stroke-width="2"/>
    <path d="M0 -44 V-49 M0 -44 L4 -42" stroke="#4a2c17" stroke-width="2"/></g></g>`;
}
function birds(x, y, n = 5) {
  return `<g fill="none" stroke="#2b3a3a" stroke-width="3" stroke-linecap="round" opacity=".75">
   ${Array.from({length:n},(_,i)=>`<path d="M${x+i*44} ${y+((i*17)%26)} q8 -8 16 0 q8 -8 16 0"/>`).join('')}</g>`;
}

function wall() {
  let planks = '';
  for (let i = 0; i < 23; i++) {
    const x = i * 56;
    planks += `<rect x="${x}" y="0" width="56" height="644" fill="${i % 2 ? '#ffffff' : '#000000'}" opacity="${i % 2 ? .045 : .07}"/>
      <path d="M${x} 0 V644" stroke="#0d4036" stroke-width="4" opacity=".65"/>
      <path d="M${x+3} 0 V644" stroke="#7fd6c4" stroke-width="1.6" opacity=".18"/>
      <circle cx="${x+28}" cy="${90 + (i * 137) % 480}" r="4.6" fill="none" stroke="#0d4036" stroke-width="2.2" opacity=".5"/>
      <circle cx="${x+28}" cy="${90 + (i * 137) % 480}" r="1.8" fill="#0d4036" opacity=".55"/>`;
  }
  let floor = '';
  for (let i = 0; i < 5; i++)
    floor += `<path d="M0 ${668+i*34} H1280" stroke="#4a2408" stroke-width="4" opacity=".55"/>
      <path d="M0 ${671+i*34} H1280" stroke="#e8b98a" stroke-width="1.6" opacity=".28"/>`;
  for (let i = 0; i < 9; i++)
    floor += `<path d="M${640 + (i-4)*210} 800 L${640 + (i-4)*96} 644" stroke="#4a2408" stroke-width="3.4" opacity=".4"/>`;
  return `<rect width="1280" height="800" fill="url(#wall)"/>${planks}
   <rect y="628" width="1280" height="18" fill="url(#wood)"/>
   <rect y="628" width="1280" height="4" fill="#e8b98a" opacity=".4"/>
   <rect y="646" width="1280" height="154" fill="url(#floor)"/>${floor}
   <!-- worn rug under the lever frame -->
   <g><path d="M452 800 L512 676 L826 676 L892 800Z" fill="#8c2f22" opacity=".92"/>
    <path d="M478 800 L532 690 L806 690 L862 800Z" fill="none" stroke="#e8c98a" stroke-width="5" opacity=".75"/>
    <path d="M512 800 L556 706 L784 706 L824 800Z" fill="none" stroke="#5e1f16" stroke-width="4" opacity=".7"/></g>`;
}

function outside(dist, green) {
  const sleepers = [0,1,2,3,4,5,6].map(i => {
    const y = 598 - i * 24, w = 330 - i * 36;
    return `<rect x="${790-w/2}" y="${y}" width="${w}" height="${14-i*1.4}" rx="4" fill="#5e2f0c"/>
      <rect x="${790-w/2}" y="${y}" width="${w}" height="3.4" fill="#a16207" opacity=".8"/>`;
  }).join('');
  const stones = Array.from({length:42},(_,i)=>{
    const t = (i * 37 % 100) / 100, y = 470 + t * 132, spread = 60 + t * 210;
    const x = 790 + ((i * 53 % 100) / 100 - .5) * 2 * spread;
    return `<ellipse cx="${x}" cy="${y}" rx="${4+t*8}" ry="${2.4+t*4}" fill="${i%3?'#8a8580':'#6b6560'}" opacity=".8"/>`;
  }).join('');
  return `<g clip-path="url(#win)">
   <rect x="452" y="58" width="636" height="548" fill="url(#sky)"/>
   <circle cx="548" cy="322" r="96" fill="url(#sun)"/>
   <circle cx="548" cy="322" r="43" fill="#ffdf8e"/>
   <circle cx="548" cy="322" r="43" fill="none" stroke="#ffb703" stroke-width="4" opacity=".6"/>
   ${cloud(566, 148, .92)}${cloud(986, 116, .78, .9)}${cloud(760, 96, .55, .75)}
   ${birds(500, 196, 4)}
   <!-- far mountains, then village hill, then fields -->
   <path d="M452 396 L508 306 L596 368 L700 292 L820 372 L936 300 L1088 390 L1088 606 L452 606Z" fill="#5a8a7c" opacity=".8"/>
   <path d="M700 292 L738 328 L700 340 L668 324Z M936 300 L968 332 L936 342 L908 328Z" fill="#fff8ec" opacity=".75"/>
   <path d="M452 428 Q620 336 800 404 Q960 340 1088 414 L1088 606 L452 606Z" fill="url(#hillFar)"/>
   <path d="M452 470 Q660 392 880 450 Q1010 412 1088 448 L1088 606 L452 606Z" fill="url(#hillMid)"/>
   ${[0,1,2,3].map(i=>`<path d="M452 ${492+i*26} Q700 ${440+i*26} 1088 ${474+i*26}" fill="none" stroke="${i%2?'#e9c46a':'#2f6339'}" stroke-width="9" opacity=".35"/>`).join('')}
   ${pine(500, 452, .95)}${pine(548, 434, .72, '#2a5f36')}${pine(1018, 438, .9)}${pine(1062, 466, 1.08)}${pine(972, 420, .62, '#2a5f36')}
   <!-- fence + telegraph receding -->
   <g stroke="#5e4630" stroke-width="5">${[0,1,2,3,4].map(i=>`<path d="M${468+i*34} ${512-i*13} v${-30+i*3}"/>`).join('')}
     <path d="M462 492 Q540 462 612 452 M462 508 Q540 478 612 468" fill="none" stroke-width="3.6"/></g>
   <!-- ballast, sleepers, shining rails converging on the cabin -->
   <polygon points="612,606 968,606 826,448 752,448" fill="#78716c"/>
   <polygon points="612,606 968,606 826,448 752,448" fill="none" stroke="#57534e" stroke-width="4"/>
   ${stones}${sleepers}
   <path d="M664 606 L748 452 M916 606 L794 452" stroke="#57534e" stroke-width="10"/>
   <path d="M664 606 L748 452 M916 606 L794 452" stroke="#f5f5f4" stroke-width="4"/>
   <path d="M700 606 L762 452 M880 606 L782 452" stroke="#a8a29e" stroke-width="3" opacity=".7"/>
   <!-- grass tufts + trackside flowers -->
   <g stroke="#2f7d3e" stroke-width="3.4" stroke-linecap="round">${[[486,584],[540,600],[1024,590],[1064,560],[612,606],[958,604]].map(([x,y]) =>
     `<path d="M${x} ${y} l-7 -18 M${x+8} ${y} l0 -21 M${x+16} ${y} l8 -17"/>`).join('')}</g>
   <g>${[[512,592],[1044,576],[578,604],[996,600]].map(([x,y]) =>
     `<circle cx="${x}" cy="${y}" r="5" fill="#ffd166"/><circle cx="${x}" cy="${y}" r="2" fill="#e86a00"/>`).join('')}</g>
   ${trainFront(822, 606, dist)}
   ${semaphore(1046, 372, green, .8, -1)}
   <!-- distance board hanging in the window: the countdown, planted in the world -->
   <g stroke="${O}" stroke-width="5">
     <path d="M492 58 V90 M556 58 V90" stroke="#4a2c17" stroke-width="6"/>
     <circle cx="492" cy="92" r="6" fill="url(#brass)"/><circle cx="556" cy="92" r="6" fill="url(#brass)"/>
     <rect x="464" y="92" width="126" height="58" rx="12" fill="url(#plateCream)" class="distboard"/>
     <rect x="464" y="92" width="126" height="14" rx="7" fill="#ffffff" opacity=".65" stroke="none"/>
     <text id="disttext" x="527" y="133" text-anchor="middle" font-family="Mono" font-size="34" fill="#d92b1f" stroke="none">${dist} m</text>
   </g>
  </g>
  <!-- window frame: wood grain, inner shadow, mullions, sill props -->
  <rect x="452" y="58" width="636" height="548" rx="30" fill="none" stroke="url(#wood)" stroke-width="18"/>
  <rect x="452" y="58" width="636" height="548" rx="30" fill="none" stroke="${O}" stroke-width="4"/>
  <path d="M452 150 H500 M1040 150 H1088" stroke="url(#wood)" stroke-width="11"/>
  <path d="M452 332 H560 M1024 332 H1088" stroke="url(#wood)" stroke-width="11"/>
  <rect x="462" y="68" width="616" height="528" rx="24" fill="none" stroke="#1a0e04" stroke-width="10" opacity=".18"/>
  <rect x="434" y="598" width="672" height="26" rx="10" fill="url(#wood)" stroke="${O}" stroke-width="5"/>
  <rect x="434" y="598" width="672" height="7" rx="3.5" fill="#e8b98a" opacity=".55"/>
  <g stroke="${O}" stroke-width="3.6"><!-- oil can + mug + notebook on the sill -->
   <path d="M466 598 v-26 h20 v26Z" fill="#2563eb"/><path d="M472 572 l-9 -13" stroke="#57534e" stroke-width="5" stroke-linecap="round"/>
   <rect x="470" y="566" width="12" height="8" rx="3" fill="#f59e0b"/>
   <path d="M1032 598 v-20 h24 v20Z" fill="#d92b1f"/><path d="M1056 584 q14 4 0 12" fill="none" stroke="#8c1a10" stroke-width="5"/>
   <path d="M1036 578 q8 -6 16 0" fill="none" stroke="#fff8ec" stroke-width="3.4" opacity=".8"/>
  </g>`;
}

export function leverFrame(pulled, padlocked) {
  const ang = pulled ? 34 : -24;
  const lever = (x, shaft, knob, a, h, label) => `<g>
     <ellipse cx="${x}" cy="660" rx="30" ry="9" fill="#1a0e04" opacity=".4"/>
     <g transform="rotate(${a} ${x} 652)">
       <rect x="${x-11}" y="${652-h}" width="22" height="${h}" rx="10" fill="url(#${shaft})" stroke="${O}" stroke-width="5"/>
       <path d="M${x-4} ${652-h+16} V640" stroke="#ffffff" stroke-width="4" opacity=".45"/>
       <circle cx="${x}" cy="${652-h-8}" r="26" fill="url(#${knob})" stroke="${O}" stroke-width="5"/>
       <ellipse cx="${x-9}" cy="${652-h-19}" rx="8" ry="5.5" fill="#ffffff" opacity=".9"/>
     </g>
     <circle cx="${x}" cy="652" r="18" fill="url(#steelDark)" stroke="${O}" stroke-width="4"/>
     <circle cx="${x}" cy="652" r="7" fill="url(#brass)" stroke="${O}" stroke-width="3"/>
     <text x="${x}" y="702" text-anchor="middle" font-family="Cond" font-size="17" letter-spacing="2" fill="#fff3d6">${label}</text></g>`;
  const chain = padlocked ? `<g>${Array.from({length:11},(_,i)=>{
      const t = i / 10, x = 604 + t * 170, y = 516 + Math.sin(t * Math.PI) * 34;
      return `<ellipse cx="${x}" cy="${y}" rx="11" ry="6.5" transform="rotate(${i % 2 ? 38 : -38} ${x} ${y})"
        fill="none" stroke="#44403c" stroke-width="5.4"/>`;
    }).join('')}
     <rect x="650" y="526" width="78" height="66" rx="14" fill="url(#brass)" stroke="${O}" stroke-width="6"/>
     <rect x="650" y="526" width="78" height="18" rx="9" fill="#ffe9a8" opacity=".75"/>
     <path d="M666 526 v-17 a23 23 0 0 1 46 0 v17" fill="none" stroke="#57534e" stroke-width="12"/>
     <path d="M672 526 v-15 a17 17 0 0 1 12 -16" fill="none" stroke="#d6d3d1" stroke-width="4"/>
     <circle cx="689" cy="555" r="10.5" fill="#3a2412"/><rect x="684" y="555" width="10" height="21" rx="5" fill="#3a2412"/>
     ${[[660,536],[718,536],[660,582],[718,582]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#7c3a06"/>`).join('')}
   </g>` : '';
  return `<g>
   <ellipse cx="689" cy="712" rx="220" ry="16" fill="#1a0e04" opacity=".38"/>
   <path d="M488 708 L540 620 L838 620 L890 708Z" fill="url(#iron)" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
   <path d="M520 692 L556 634 L822 634 L856 692Z" fill="none" stroke="#e8b98a" stroke-width="3" opacity=".35"/>
   <rect x="518" y="604" width="342" height="36" rx="13" fill="url(#wood)" stroke="${O}" stroke-width="6"/>
   <rect x="518" y="604" width="342" height="9" rx="4.5" fill="#e8b98a" opacity=".5"/>
   ${[536,842].map(x=>`<circle cx="${x}" cy="622" r="6" fill="url(#steel)" stroke="${O}" stroke-width="3"/>`).join('')}
   <!-- quadrant arc with notches -->
   <path d="M552 642 Q689 560 826 642" fill="none" stroke="#292524" stroke-width="15"/>
   <path d="M552 642 Q689 560 826 642" fill="none" stroke="#d6d3d1" stroke-width="6"/>
   ${[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(.17+i*.11);const x=689+Math.cos(a)*152,y=654-Math.sin(a)*90;
     return `<circle cx="${x}" cy="${y}" r="6.4" fill="url(#brass)" stroke="${O}" stroke-width="3"/>`}).join('')}
   ${lever(592, 'leverBlue', 'knobBlue', pulled ? 10 : -14, 168, 'POINTS')}
   ${lever(786, 'leverYellow', 'knobYellow', pulled ? 16 : -8, 168, 'BRAKE')}
   ${lever(689, 'leverRed', 'knobRed', ang, 228, 'SIGNAL')}
   <rect x="604" y="652" width="170" height="35" rx="9" fill="url(#plateCream)" stroke="${O}" stroke-width="5"/>
   ${[616,762].map(x=>`<circle cx="${x}" cy="669" r="4" fill="#8a6b42"/>`).join('')}
   <text x="689" y="677" text-anchor="middle" font-family="Cond" font-size="21" letter-spacing="2" fill="${pulled ? '#178a4c' : '#b91c0d'}">${pulled ? '→ SIDING' : 'MAIN LINE'}</text>
   ${chain}
  </g>`;
}

function door(hasKey) {
  return `<g stroke="${O}" stroke-width="6" stroke-linejoin="round">
   <ellipse cx="1184" cy="706" rx="86" ry="12" fill="#1a0e04" opacity=".35" stroke="none"/>
   <rect x="1104" y="196" width="160" height="504" rx="16" fill="url(#woodDoor)"/>
   ${[0,1,2,3].map(i=>`<path d="M${1136+i*32} 204 V692" stroke="#4a2408" stroke-width="3.4" opacity=".55"/>
     <path d="M${1139+i*32} 204 V692" stroke="#e8b98a" stroke-width="1.6" opacity=".3"/>`).join('')}
   ${[[1148,300],[1216,470],[1152,620]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#4a2408" stroke-width="2.4" opacity=".6"/>`).join('')}
   <!-- door window: the same dawn, layered -->
   <rect x="1124" y="220" width="120" height="168" rx="12" fill="url(#sky)"/>
   <circle cx="1158" cy="262" r="30" fill="url(#sun)" stroke="none"/>
   <circle cx="1158" cy="262" r="17" fill="#ffdf8e" stroke="none"/>
   <path d="M1124 322 Q1168 282 1206 310 Q1228 296 1244 312 L1244 388 L1124 388Z" fill="url(#hillMid)" stroke="none"/>
   <path d="M1124 352 Q1184 318 1244 348 L1244 388 L1124 388Z" fill="url(#hillNear)" stroke="none"/>
   ${pine(1226, 356, .42)}${pine(1144, 366, .34, '#2a5f36')}
   <path d="M1132 228 L1186 380" stroke="#ffffff" stroke-width="10" opacity=".28"/>
   <path d="M1184 220 V388 M1124 304 H1244" stroke="url(#wood)" stroke-width="8"/>
   <rect x="1124" y="412" width="120" height="118" rx="12" fill="none" stroke="#4a2408" stroke-width="5"/>
   <rect x="1134" y="422" width="100" height="98" rx="9" fill="#ffffff" opacity=".07" stroke="none"/>
   <rect x="1124" y="552" width="120" height="118" rx="12" fill="none" stroke="#4a2408" stroke-width="5"/>
   <rect x="1134" y="562" width="100" height="98" rx="9" fill="#000000" opacity=".1" stroke="none"/>
   <!-- hinges, knob, keyhole plate -->
   ${[250,640].map(y=>`<rect x="1104" y="${y}" width="34" height="20" rx="5" fill="url(#steelDark)"/>
     <circle cx="1114" cy="${y+10}" r="4.4" fill="#d6d3d1" stroke="none"/>`).join('')}
   <circle cx="1138" cy="478" r="16" fill="url(#brass)"/>
   <ellipse cx="1132" cy="471" rx="5.5" ry="4" fill="#ffffff" opacity=".85" stroke="none"/>
   <rect x="1158" y="450" width="72" height="56" rx="10" fill="url(#steelDark)"/>
   <circle cx="1194" cy="471" r="9.5" fill="${hasKey ? '#4ade80' : '#f87171'}" stroke="none" class="lampglow"/>
   <path d="M1194 478 v17" stroke="${hasKey ? '#4ade80' : '#f87171'}" stroke-width="7"/>
   <g transform="rotate(-6 1194 548)">
     <rect x="1128" y="520" width="132" height="56" rx="10" fill="url(#plateCream)"/>
     <circle cx="1142" cy="534" r="5" fill="none" stroke="#8a6b42" stroke-width="3"/>
     <text x="1202" y="545" text-anchor="middle" font-family="Cond" font-size="19" fill="#b91c0d" stroke="none">DOOR KEY</text>
     ${keyGlyph(1152, 562, .52, false)}
     <text x="1210" y="569" text-anchor="middle" font-family="Cond" font-size="16.5" fill="#5b3413" stroke="none">${hasKey ? 'IN HAND' : 'IN MAIL VAN'}</text>
   </g>
   <rect x="1116" y="676" width="136" height="16" rx="6" fill="url(#steelDark)" opacity=".9"/>
  </g>`;
}

export function cabinSVG(s) {
  return `<svg class="bg" viewBox="0 0 1280 800">${DEFS}${wall()}${outside(s.dist, s.dialSiding)}${door(s.hasKey)}${leverFrame(s.pulled, !s.padlockOpen)}
   <rect width="1280" height="800" fill="url(#vignette)" pointer-events="none"/></svg>`;
}

// Frame 2: outside at dawn, the express swinging onto the siding, lever huge
// in the foreground, points blades moved, sparks at the flanges.
export function divertSVG(s) {
  const sleepers = Array.from({length:16},(_,i)=>
    `<rect x="${i*84+4}" y="594" width="17" height="46" rx="4" fill="#5e2f0c"/>
     <rect x="${i*84+4}" y="594" width="17" height="5" fill="#a16207" opacity=".85"/>`).join('');
  const stones = Array.from({length:56},(_,i)=>{
    const x = (i * 97) % 1280, y = 596 + (i * 41) % 92;
    return `<ellipse cx="${x}" cy="${y}" rx="${5+(i%4)*2.4}" ry="${3+(i%3)*1.6}" fill="${i%3?'#8a8580':'#6b6560'}" opacity=".75"/>`;
  }).join('');
  const sparkle = (x, y, r) => `<g transform="translate(${x} ${y})">
    <path d="M0 ${-r} Q${r*.22} ${-r*.22} ${r} 0 Q${r*.22} ${r*.22} 0 ${r} Q${-r*.22} ${r*.22} ${-r} 0 Q${-r*.22} ${-r*.22} 0 ${-r}Z"
      fill="url(#lens)" stroke="${O}" stroke-width="2.6"/></g>`;
  return `<svg class="bg" viewBox="0 0 1280 800">${DEFS}
   <rect width="1280" height="800" fill="url(#sky)"/>
   <circle cx="152" cy="302" r="132" fill="url(#sun)"/>
   <circle cx="152" cy="302" r="62" fill="#ffdf8e"/>
   <circle cx="152" cy="302" r="62" fill="none" stroke="#ffb703" stroke-width="4" opacity=".6"/>
   ${cloud(300, 140, .94)}${cloud(1064, 128, .8, .92)}
   ${birds(520, 168, 5)}
   <path d="M0 404 L150 292 L268 372 L420 272 L580 378 L760 286 L940 380 L1100 300 L1280 392 L1280 800 L0 800Z" fill="#5a8a7c" opacity=".75"/>
   <path d="M420 272 L472 318 L420 332 L380 314Z M760 286 L806 326 L760 338 L724 322Z" fill="#fff8ec" opacity=".7"/>
   <path d="M0 446 Q330 348 660 420 Q990 348 1280 430 L1280 800 L0 800Z" fill="url(#hillFar)"/>
   <path d="M0 508 Q430 430 870 486 Q1130 452 1280 494 L1280 800 L0 800Z" fill="url(#hillMid)"/>
   ${[0,1,2].map(i=>`<path d="M0 ${536+i*30} Q560 ${486+i*30} 1280 ${522+i*30}" fill="none" stroke="${i%2?'#e9c46a':'#1e4d2a'}" stroke-width="11" opacity=".3"/>`).join('')}
   ${pine(72, 486, 1.15)}${pine(124, 508, .9, '#2a5f36')}${pine(1188, 484, 1.1)}${pine(1240, 516, 1.3)}${pine(1096, 500, .8, '#2a5f36')}
   <g stroke="#5e4630" stroke-width="5">${[0,1,2,3,4,5].map(i=>`<path d="M${880+i*44} ${548-i*4} v-32"/>`).join('')}
     <path d="M872 528 Q990 512 1108 506 M872 544 Q990 528 1108 522" fill="none" stroke-width="3.6"/></g>
   <!-- ballast bed, main line straight, siding curving away: points have moved -->
   <path d="M0 584 H1280 L1280 716 Q640 756 0 716Z" fill="#78716c"/>
   ${stones}
   <path d="M318 652 Q760 714 1280 676" fill="none" stroke="#5e2f0c" stroke-width="30"/>
   <path d="M318 640 Q760 702 1280 664 M318 664 Q760 726 1280 688" fill="none" stroke="#d6d3d1" stroke-width="5.4"/>
   ${sleepers}
   <path d="M0 600 H1280 M0 626 H1280" stroke="#57534e" stroke-width="9"/>
   <path d="M0 600 H1280 M0 626 H1280" stroke="#f5f5f4" stroke-width="3.6"/>
   <!-- points blades + motor box where the lines divide -->
   <g stroke="${O}" stroke-width="4"><path d="M330 612 L470 640 L468 652 L332 626Z" fill="url(#steel)"/>
     <rect x="516" y="644" width="52" height="36" rx="8" fill="url(#steelDark)"/>
     <circle cx="542" cy="662" r="8" fill="#22c55e" stroke="none" class="lampglow"/></g>
   <g stroke="#2f7d3e" stroke-width="3.6" stroke-linecap="round">${[[180,690],[560,706],[920,700],[1220,684],[700,724]].map(([x,y]) =>
     `<path d="M${x} ${y} l-8 -20 M${x+9} ${y} l0 -24 M${x+18} ${y} l9 -19"/>`).join('')}</g>
   <g>${[[220,700],[640,716],[1010,706]].map(([x,y]) =>
     `<circle cx="${x}" cy="${y}" r="5.4" fill="#ffd166"/><circle cx="${x}" cy="${y}" r="2.2" fill="#e86a00"/>`).join('')}</g>
   <g stroke="${O}" stroke-width="5"><rect x="1202" y="552" width="13" height="58" fill="url(#wood)"/>
     <rect x="1148" y="498" width="122" height="56" rx="12" fill="url(#plateCream)"/>
     <rect x="1148" y="498" width="122" height="13" rx="6.5" fill="#ffffff" opacity=".65" stroke="none"/>
     <text x="1209" y="538" text-anchor="middle" font-family="Mono" font-size="32" fill="#178a4c" stroke="none">12 m</text></g>
   ${trainSide()}
   ${semaphore(244, 302, true, 1.0)}
   <!-- lever frame close-up, pulled hard toward the viewer -->
   <g>
     <ellipse cx="192" cy="796" rx="230" ry="18" fill="#1a0e04" opacity=".35"/>
     <path d="M-34 800 L28 610 L360 610 L424 800Z" fill="url(#iron)" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>
     <path d="M6 776 L52 640 L336 640 L382 776Z" fill="none" stroke="#e8b98a" stroke-width="3.4" opacity=".35"/>
     <rect x="4" y="586" width="380" height="44" rx="15" fill="url(#wood)" stroke="${O}" stroke-width="6"/>
     <rect x="4" y="586" width="380" height="10" rx="5" fill="#e8b98a" opacity=".5"/>
     ${[26,362].map(x=>`<circle cx="${x}" cy="608" r="6.4" fill="url(#steel)" stroke="${O}" stroke-width="3"/>`).join('')}
     <path d="M48 632 Q192 528 336 632" fill="none" stroke="#292524" stroke-width="16"/>
     <path d="M48 632 Q192 528 336 632" fill="none" stroke="#d6d3d1" stroke-width="6.4"/>
     ${[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(.16+i*.113);const x=192+Math.cos(a)*158,y=646-Math.sin(a)*96;
       return `<circle cx="${x}" cy="${y}" r="7" fill="url(#brass)" stroke="${O}" stroke-width="3"/>`}).join('')}
     <g transform="rotate(14 96 648)"><rect x="84" y="452" width="24" height="196" rx="11" fill="url(#leverBlue)" stroke="${O}" stroke-width="5"/>
       <path d="M91 470 V630" stroke="#ffffff" stroke-width="4" opacity=".45"/>
       <circle cx="96" cy="440" r="30" fill="url(#knobBlue)" stroke="${O}" stroke-width="5"/>
       <ellipse cx="86" cy="429" rx="9" ry="6" fill="#ffffff" opacity=".9"/></g>
     <g transform="rotate(34 160 648)">
       <rect x="144" y="330" width="32" height="318" rx="15" fill="url(#leverRed)" stroke="${O}" stroke-width="6"/>
       <path d="M153 352 V628" stroke="#ffffff" stroke-width="5" opacity=".45"/>
       <circle cx="160" cy="316" r="42" fill="url(#knobRed)" stroke="${O}" stroke-width="6"/>
       <ellipse cx="145" cy="300" rx="13" ry="8.5" fill="#ffffff" opacity=".92"/>
     </g>
     <circle cx="160" cy="648" r="23" fill="url(#steelDark)" stroke="${O}" stroke-width="5"/>
     <circle cx="160" cy="648" r="9" fill="url(#brass)" stroke="${O}" stroke-width="3.4"/>
     <circle cx="96" cy="648" r="17" fill="url(#steelDark)" stroke="${O}" stroke-width="4"/>
     <rect x="92" y="656" width="196" height="44" rx="11" fill="url(#plateCream)" stroke="${O}" stroke-width="5"/>
     ${[106,274].map(x=>`<circle cx="${x}" cy="678" r="4.4" fill="#8a6b42"/>`).join('')}
     <text x="190" y="687" text-anchor="middle" font-family="Cond" font-size="26" letter-spacing="2" fill="#178a4c">→ SIDING</text>
     ${sparkle(286, 326, 21)}${sparkle(372, 300, 15)}${sparkle(298, 432, 14)}
   </g>
   <rect width="1280" height="800" fill="url(#vignette)" pointer-events="none"/></svg>`;
}

// Plain plank wall for the board / debrief screens, same timber as the cabin.
export function wallSVG() {
  let planks = '';
  for (let i = 0; i < 23; i++) {
    const x = i * 56;
    planks += `<rect x="${x}" y="0" width="56" height="800" fill="${i % 2 ? '#ffffff' : '#000000'}" opacity="${i % 2 ? .045 : .07}"/>
      <path d="M${x} 0 V800" stroke="#0d4036" stroke-width="4" opacity=".65"/>
      <path d="M${x+3} 0 V800" stroke="#7fd6c4" stroke-width="1.6" opacity=".18"/>
      <circle cx="${x+28}" cy="${90 + (i * 137) % 620}" r="4.6" fill="none" stroke="#0d4036" stroke-width="2.2" opacity=".5"/>`;
  }
  return `<svg class="bg" viewBox="0 0 1280 800">${DEFS}<rect width="1280" height="800" fill="url(#wall)"/>${planks}
   <rect width="1280" height="800" fill="url(#vignette)"/></svg>`;
}
