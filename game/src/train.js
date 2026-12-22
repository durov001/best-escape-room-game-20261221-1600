// SIGNAL v15 rev1: train.js authored rewrite (functional/visual identical).
// SIGNAL v15 rev2: verified no layout change.
// train.js — the express, painted: layered gradients, rivets, handrails, spoked
// wheels, valve gear, a driver with a scarf, and steam with shadowed undersides.
import { keyGlyph } from './icons.js';
const O = '#3a2412';

export function steam(cx, cy, s = 1, flip = 1) {
  const puffs = [[0,0,36],[-40,-24,28],[38,-28,30],[-74,-54,23],[70,-62,25],
                 [-10,-70,31],[108,-92,19],[-108,-88,18],[34,-104,20],[-52,-108,16]];
  return `<g class="steam" stroke="none">
   <defs><linearGradient id="smokeU" gradientUnits="userSpaceOnUse"
     x1="${cx}" y1="${cy - 132*s}" x2="${cx}" y2="${cy + 42*s}">
     <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff3e0"/>
     <stop offset=".85" stop-color="#f2dcbc"/><stop offset="1" stop-color="#e3c69c"/>
    </linearGradient></defs>
   <ellipse cx="${cx}" cy="${cy + 26*s}" rx="${86*s}" ry="${17*s}" fill="#c98d54" opacity=".28"/>
   <path d="M${cx-96*s*flip} ${cy-58*s} Q${cx-70*s*flip} ${cy-118*s} ${cx} ${cy-122*s}
     Q${cx+76*s*flip} ${cy-118*s} ${cx+98*s*flip} ${cy-56*s} Q${cx+70*s*flip} ${cy+6*s} ${cx} ${cy+10*s}
     Q${cx-72*s*flip} ${cy+6*s} ${cx-96*s*flip} ${cy-58*s}Z" fill="url(#smokeU)"/>
   ${puffs.map(([x,y,r]) =>
     `<circle cx="${cx + x*.84*s*flip}" cy="${cy + y*.92*s}" r="${r*1.14*s}" fill="url(#smokeU)"/>`).join('')}
   <ellipse cx="${cx - 30*s*flip}" cy="${cy - 78*s}" rx="${52*s}" ry="${15*s}" fill="#ffffff" opacity=".5"/>
   <ellipse cx="${cx + 44*s*flip}" cy="${cy - 34*s}" rx="${40*s}" ry="${12*s}" fill="#ffffff" opacity=".38"/>
   <path d="M${cx-122*s*flip} ${cy-66*s} q${-36*s*flip} ${-15*s} ${-60*s*flip} ${-5*s}" fill="none" stroke="#fff8ec" stroke-width="${7*s}" stroke-linecap="round" opacity=".5"/>
   <path d="M${cx+128*s*flip} ${cy-80*s} q${38*s*flip} ${-17*s} ${64*s*flip} ${-7*s}" fill="none" stroke="#fff8ec" stroke-width="${6*s}" stroke-linecap="round" opacity=".45"/></g>`;
}

function rivets(cx, cy, r, n, col = '#c9b896', rr = 4.6) {
  return `<g fill="${col}" stroke="none">${Array.from({length:n},(_,i)=>{
    const a = i / n * Math.PI * 2;
    return `<circle cx="${cx+Math.cos(a)*r}" cy="${cy+Math.sin(a)*r}" r="${rr}"/>
            <circle cx="${cx+Math.cos(a)*r-1.4}" cy="${cy+Math.sin(a)*r-1.4}" r="${rr*.38}" fill="#fff8ec"/>`;
  }).join('')}</g>`;
}

function driverFront(cx) {
  return `<g stroke="${O}" stroke-width="4.6" stroke-linejoin="round">
   <path d="M${cx+118} 402 Q${cx+128} 352 ${cx+152} 340 Q${cx+182} 352 ${cx+190} 402 Z" fill="url(#coat)"/>
   <path d="M${cx+140} 402 Q${cx+146} 366 ${cx+154} 348" fill="none" stroke="#0f2440" stroke-width="4"/>
   <path d="M${cx+132} 344 Q${cx+96} 330 ${cx+70} 348 Q${cx+98} 356 ${cx+126} 362 Z" fill="#d92b1f"/>
   <path d="M${cx+84} 344 l-8 14 M${cx+98} 348 l-6 13" stroke="#8c1a10" stroke-width="3.4"/>
   <path d="M${cx+180} 378 Q${cx+224} 356 ${cx+236} 314" fill="none" stroke="#1f3a5f" stroke-width="19" stroke-linecap="round"/>
   <path d="M${cx+184} 370 Q${cx+220} 350 ${cx+230} 318" fill="none" stroke="#3d6396" stroke-width="6" stroke-linecap="round"/>
   <circle cx="${cx+238}" cy="306" r="13" fill="url(#skin)"/>
   <path d="M${cx+230} 300 q8 -5 15 0 M${cx+231} 308 q7 -4 14 0" fill="none" stroke="#b97a4e" stroke-width="2.6"/>
   <circle cx="${cx+152}" cy="312" r="28" fill="url(#skin)"/>
   <circle cx="${cx+125}" cy="316" r="6.5" fill="url(#skin)"/><circle cx="${cx+179}" cy="316" r="6.5" fill="url(#skin)"/>
   <path d="M${cx+124} 302 Q${cx+152} 268 ${cx+182} 302 L${cx+188} 290 Q${cx+152} 272 ${cx+118} 290 Z" fill="url(#coat)"/>
   <rect x="${cx+116}" y="296" width="74" height="9" rx="4.5" fill="#12283f"/>
   <circle cx="${cx+152}" cy="284" r="5" fill="#ffb703" stroke-width="3"/>
   <path d="M${cx+134} 306 q7 -5 13 -1 M${cx+158} 305 q7 -4 13 1" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>
   <circle cx="${cx+141}" cy="313" r="4.2" fill="${O}" stroke="none"/>
   <circle cx="${cx+164}" cy="313" r="4.2" fill="${O}" stroke="none"/>
   <path d="M${cx+152} 314 q4 7 -1 11" fill="none" stroke="#b97a4e" stroke-width="3" stroke-linecap="round"/>
   <path d="M${cx+134} 330 Q${cx+152} 322 ${cx+171} 330 Q${cx+164} 340 ${cx+152} 339 Q${cx+141} 340 ${cx+134} 330Z" fill="#5b3a22" stroke="none"/>
   <ellipse cx="${cx+152}" cy="337" rx="8.5" ry="10" fill="#7c1d12"/>
   <circle cx="${cx+130}" cy="326" r="6" fill="#e88a5a" opacity=".55" stroke="none"/>
   <circle cx="${cx+175}" cy="326" r="6" fill="#e88a5a" opacity=".55" stroke="none"/>
  </g>`;
}

function mailVanFront() {
  return `<g stroke="${O}" stroke-width="5" stroke-linejoin="round">
   <path d="M470 540 L470 352 Q470 338 486 338 L640 338 L640 540 Z" fill="url(#mail)"/>
   ${[0,1,2,3,4,5].map(i=>`<path d="M${496+i*26} 366 V536" stroke="#5e1f16" stroke-width="3" opacity=".55"/>`).join('')}
   <path d="M462 352 Q555 322 648 352 L640 372 Q555 348 470 372 Z" fill="url(#roof)"/>
   <rect x="470" y="366" width="170" height="30" fill="#5e1f16" opacity=".85" stroke="none"/>
   <text x="512" y="390" text-anchor="middle" font-family="Cond" font-size="25" letter-spacing="7" fill="#ffe9b0" stroke="none">MAIL</text>
   <g><rect x="486" y="408" width="58" height="70" rx="8" fill="url(#lampwin)"/>
     <path d="M490 478 Q500 442 516 452 Q530 438 540 478 Z" fill="#8a6b42" stroke-width="3.4"/>
     <path d="M506 452 q9 -12 18 0" fill="none" stroke="#5e4630" stroke-width="3.4"/>
     <path d="M492 414 L528 472" stroke="#ffffff" stroke-width="7" opacity=".35"/></g>
   <g><rect x="560" y="408" width="58" height="70" rx="8" fill="url(#lampwin)"/>
     <path d="M564 478 Q576 448 592 456 Q606 446 614 478 Z" fill="#77603e" stroke-width="3.4"/>
     <path d="M566 414 L600 470" stroke="#ffffff" stroke-width="7" opacity=".3"/></g>
   <path d="M478 500 H632" stroke="#2b2b2b" stroke-width="6"/>
   ${[492,532,572,612].map(x=>`<circle cx="${x}" cy="500" r="5" fill="#a8a29e" stroke-width="3"/>`).join('')}
   <rect x="618" y="508" width="10" height="30" rx="5" fill="#292524"/>
   <path d="M470 536 H640" stroke="#3f130c" stroke-width="8"/>
   <circle cx="508" cy="556" r="25" fill="url(#tyre)"/><circle cx="508" cy="556" r="10" fill="#57534e"/>
   <circle cx="604" cy="556" r="25" fill="url(#tyre)"/><circle cx="604" cy="556" r="10" fill="#57534e"/>
   ${keyGlyph(630, 424, 1.05)}
  </g>`;
}

export function trainFront(cx = 822, base = 606, dist = 180) {
  const scale = 1 + Math.max(0, 180 - dist) / 168 * .16;
  return `<g id="trainfront" style="transform-origin:${cx}px ${base}px;transform:scale(${scale})">
  <ellipse cx="${cx}" cy="${base - 4}" rx="252" ry="20" fill="#1a2e1a" opacity=".38"/>
  ${mailVanFront()}
  <g stroke="${O}" stroke-width="5" stroke-linejoin="round">
  <path d="M${cx-198} ${base-52} L${cx-198} 272 Q${cx-198} 228 ${cx-152} 228 L${cx+152} 228 Q${cx+198} 228 ${cx+198} 272 L${cx+198} ${base-52} Z" fill="url(#cab)"/>
  ${[-186,-168,168,186].map(dx=>`<path d="M${cx+dx} 250 V${base-60}" stroke="#0a2e1a" stroke-width="3.4" opacity=".6"/>`).join('')}
  <path d="M${cx-216} 240 Q${cx} 196 ${cx+216} 240 L${cx+198} 266 Q${cx} 228 ${cx-198} 266 Z" fill="url(#roof)"/>
  <path d="M${cx-216} 240 Q${cx} 196 ${cx+216} 240" fill="none" stroke="#e8a37c" stroke-width="4" opacity=".7"/>
  <g><rect x="${cx-174}" y="274" width="98" height="106" rx="13" fill="url(#glass)"/>
     <path d="M${cx-166} 282 L${cx-104} 372 M${cx-140} 282 L${cx-92} 348" stroke="#ffffff" stroke-width="9" opacity=".4"/>
     <path d="M${cx-174} 352 Q${cx-125} 330 ${cx-76} 352 L${cx-76} 380 L${cx-174} 380Z" fill="#0d3b26" opacity=".55" stroke="none"/></g>
  <rect x="${cx+76}" y="274" width="98" height="106" rx="13" fill="url(#glass)"/>
  <path d="M${cx+84} 282 L${cx+140} 366" stroke="#ffffff" stroke-width="8" opacity=".35"/>
  ${driverFront(cx)}
  <path d="M${cx-198} 430 h44 v96 h-44Z M${cx+154} 430 h44 v96 h-44Z" fill="url(#cab)"/>
  <circle cx="${cx-176}" cy="478" r="17" fill="url(#steel)"/><circle cx="${cx+176}" cy="478" r="17" fill="url(#steel)"/>
  <circle cx="${cx}" cy="410" r="146" fill="url(#boiler)"/>
  <circle cx="${cx}" cy="410" r="146" fill="none" stroke="#0a2e1a" stroke-width="13"/>
  <circle cx="${cx}" cy="410" r="132" fill="none" stroke="#57b87e" stroke-width="4" opacity=".65"/>
  <circle cx="${cx}" cy="410" r="118" fill="none" stroke="#0d3b26" stroke-width="5" opacity=".8"/>
  <circle cx="${cx}" cy="410" r="106" fill="url(#smokebox)"/>
  <circle cx="${cx}" cy="410" r="106" fill="none" stroke="#171412" stroke-width="7"/>
  <circle cx="${cx}" cy="410" r="92" fill="none" stroke="#6b6560" stroke-width="3.4" opacity=".8"/>
  ${rivets(cx, 410, 98, 16)}
  <path d="M${cx+96} 372 h20 v26 h-20Z M${cx+96} 428 h20 v26 h-20Z" fill="#44403c"/>
  <circle cx="${cx}" cy="410" r="27" fill="url(#steel)"/>
  <path d="M${cx-34} 410 H${cx+34} M${cx} 376 V444" stroke="#292524" stroke-width="9" stroke-linecap="round"/>
  <circle cx="${cx}" cy="410" r="11" fill="#d6d3d1"/>
  <path d="M${cx-146} 372 Q${cx-108} 316 ${cx-40} 300 M${cx+146} 372 Q${cx+108} 316 ${cx+40} 300" fill="none" stroke="#e7c26a" stroke-width="5" stroke-linecap="round"/>
  ${[-128,-92,92,128].map(dx=>`<circle cx="${cx+dx}" cy="338" r="6" fill="#b45309"/>`).join('')}
  <path d="M${cx-36} 286 L${cx-25} 208 L${cx+25} 208 L${cx+36} 286 Z" fill="url(#chimney)"/>
  <path d="M${cx-46} 212 Q${cx} 190 ${cx+46} 212 L${cx+40} 232 Q${cx} 216 ${cx-40} 232Z" fill="#44403c"/>
  <ellipse cx="${cx}" cy="205" rx="34" ry="9" fill="#171412"/>
  <path d="M${cx-14} 286 L${cx-8} 216" stroke="#8a8580" stroke-width="6" opacity=".7"/>
  <path d="M${cx+58} 302 v-30 M${cx+70} 302 v-22" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>
  <polygon points="${cx-26},318 ${cx-360},470 ${cx-330},606 ${cx-4},400" fill="url(#beam)" stroke="none"/>
  <circle cx="${cx}" cy="324" r="64" fill="#ffec99" opacity=".5" stroke="none" class="lampglow"/>
  <rect x="${cx-8}" y="356" width="16" height="26" fill="#292524"/>
  <rect x="${cx-38}" y="288" width="76" height="72" rx="15" fill="url(#lampcase)"/>
  <circle cx="${cx}" cy="324" r="29" fill="url(#lens)"/>
  <circle cx="${cx}" cy="324" r="29" fill="none" stroke="#7c2d12" stroke-width="5"/>
  <circle cx="${cx-9}" cy="315" r="8" fill="#ffffff" stroke="none"/>
  <ellipse cx="${cx}" cy="502" rx="46" ry="28" fill="url(#plate)"/>
  <ellipse cx="${cx}" cy="502" rx="46" ry="28" fill="none" stroke="#ffe9b0" stroke-width="3" opacity=".7"/>
  <text x="${cx}" y="515" text-anchor="middle" font-family="Display" font-size="35" fill="#fff3d6" stroke="none">47</text>
  <rect x="${cx-212}" y="540" width="424" height="36" rx="10" fill="url(#beamred)"/>
  ${[-196,-120,120,196].map(dx=>`<circle cx="${cx+dx}" cy="558" r="6" fill="#5e130c" stroke="none"/>`).join('')}
  <circle cx="${cx-160}" cy="558" r="18" fill="url(#steel)"/><circle cx="${cx+160}" cy="558" r="18" fill="url(#steel)"/>
  <circle cx="${cx-160}" cy="558" r="8" fill="#292524"/><circle cx="${cx+160}" cy="558" r="8" fill="#292524"/>
  <path d="M${cx-192} 576 L${cx+192} 576 L${cx+98} ${base+2} L${cx-98} ${base+2} Z" fill="url(#cow)"/>
  ${[-150,-100,-50,0,50,100,150].map(x=>`<path d="M${cx+x} 578 L${cx+x*.52} ${base}" stroke="#4a2408" stroke-width="7"/>`).join('')}
  <path d="M${cx-192} 576 L${cx+192} 576" stroke="#e8a37c" stroke-width="4" opacity=".6"/>
  </g>${steam(cx, 176, .94)}</g>`;
}

function wheel(x, r, cy) {
  const spokes = Array.from({length:12},(_,i)=>{
    const a = i / 12 * Math.PI * 2;
    return `<path d="M${x} ${cy} L${x+Math.cos(a)*(r-9)} ${cy+Math.sin(a)*(r-9)}" stroke="#a8321f" stroke-width="7"/>`;
  }).join('');
  return `<g class="wheel" style="transform-origin:${x}px ${cy}px">
   <circle cx="${x}" cy="${cy}" r="${r}" fill="#3d0f08" stroke="${O}" stroke-width="5"/>
   <circle cx="${x}" cy="${cy}" r="${r-6}" fill="none" stroke="#d6d3d1" stroke-width="5"/>
   <circle cx="${x}" cy="${cy}" r="${r-13}" fill="#571a0e"/>
   ${spokes}
   <path d="M${x-r+16} ${cy+10} A${r-16} ${r-16} 0 0 0 ${x+r-16} ${cy+10} L${x+r-30} ${cy+22} A${r-30} ${r-30} 0 0 1 ${x-r+30} ${cy+22}Z" fill="#7c1d12"/>
   <circle cx="${x}" cy="${cy}" r="15" fill="url(#steel)" stroke="${O}" stroke-width="4"/>
   <circle cx="${x}" cy="${cy}" r="6" fill="#292524"/></g>`;
}

export function trainSide() {
  return `<g id="trainside" stroke="${O}" stroke-width="5" stroke-linejoin="round">
  <ellipse cx="770" cy="596" rx="430" ry="17" fill="#14301c" opacity=".42" stroke="none"/>
  <g stroke="#fff3d6" stroke-width="6" stroke-linecap="round" opacity=".55" class="speedlines">
   <path d="M252 372 H356 M228 420 H352 M262 468 H358 M300 330 H368"/></g>
  <g>
    <path d="M392 498 L392 344 Q392 330 408 330 L632 330 Q648 330 648 346 L648 498 Z" fill="url(#mail)"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${424+i*30} 362 V494" stroke="#5e1f16" stroke-width="3" opacity=".5"/>`).join('')}
    <path d="M380 348 Q520 316 660 348 L648 368 Q520 342 392 368 Z" fill="url(#roof)"/>
    <path d="M380 348 Q520 316 660 348" fill="none" stroke="#e8a37c" stroke-width="4" opacity=".65"/>
    <rect x="392" y="368" width="256" height="10" fill="#5e1f16" opacity=".8" stroke="none"/>
    <g><rect x="416" y="390" width="64" height="72" rx="8" fill="url(#lampwin)"/>
      <path d="M420 462 Q432 424 450 434 Q466 420 476 462Z" fill="#8a6b42" stroke-width="3.4"/>
      <path d="M422 396 L462 456" stroke="#ffffff" stroke-width="7" opacity=".35"/></g>
    <g><rect x="498" y="390" width="64" height="72" rx="8" fill="url(#lampwin)"/>
      <path d="M502 462 Q514 430 532 438 Q548 428 558 462Z" fill="#77603e" stroke-width="3.4"/>
      <path d="M504 396 L544 454" stroke="#ffffff" stroke-width="7" opacity=".3"/></g>
    <text x="488" y="490" text-anchor="middle" font-family="Cond" font-size="29" letter-spacing="8" fill="#ffe9b0" stroke="none">MAIL</text>
    <path d="M400 472 H640" stroke="#2b2b2b" stroke-width="5"/>
    ${keyGlyph(612, 408, 1.12)}
    ${wheel(452, 31, 531)}${wheel(588, 31, 531)}
    <path d="M648 452 h26" stroke="#292524" stroke-width="10"/>
  </g>
  <g>
    <path d="M812 398 L1058 398 Q1104 398 1104 444 Q1104 492 1058 492 L812 492 Z" fill="url(#boilerSide)"/>
    ${[852,916,980].map(x=>`<path d="M${x} 400 V490" stroke="#0a2e1a" stroke-width="7" opacity=".75"/>
      <path d="M${x+5} 402 V488" stroke="#e7c26a" stroke-width="2.6" opacity=".8"/>`).join('')}
    <path d="M820 416 H1096" stroke="#7fd6a4" stroke-width="5" opacity=".55"/>
    <path d="M820 476 H1096" stroke="#08281a" stroke-width="7" opacity=".7"/>
    <path d="M1046 392 L1108 392 Q1132 392 1132 444 Q1132 496 1108 496 L1046 496 Z" fill="url(#smokeboxSide)"/>
    <ellipse cx="1106" cy="444" rx="17" ry="40" fill="#3a3633"/>
    ${[-26,0,26].map(dy=>`<circle cx="1092" cy="${444+dy}" r="4.4" fill="#c9b896" stroke="none"/>`).join('')}
    <circle cx="1106" cy="444" r="8" fill="#d6d3d1"/>
    <path d="M1022 398 L1034 306 L1080 306 L1092 398 Z" fill="url(#chimney)"/>
    <path d="M1024 312 Q1057 292 1090 312 L1084 330 Q1057 316 1030 330Z" fill="#44403c"/>
    <ellipse cx="1057" cy="304" rx="27" ry="7.5" fill="#171412"/>
    <path d="M1038 398 L1046 322" stroke="#8a8580" stroke-width="6" opacity=".65"/>
    <path d="M878 400 A34 38 0 0 1 946 400Z" fill="url(#brass)"/>
    <path d="M898 390 A18 38 0 0 1 912 356" fill="none" stroke="#ffe9b0" stroke-width="5" opacity=".85"/>
    <rect x="874" y="394" width="76" height="12" rx="5" fill="#92400e"/>
    <path d="M796 400 Q812 356 830 400Z" fill="url(#brass)"/>
    <path d="M852 398 v-30 M864 398 v-22" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>
    <path d="M826 428 H1098" stroke="#e7c26a" stroke-width="4.6"/>
    ${[852,916,980,1040].map(x=>`<circle cx="${x}" cy="428" r="5.4" fill="#b45309"/>`).join('')}
    <path d="M674 496 L674 306 Q674 280 702 280 L800 280 Q828 280 828 308 L828 496 Z" fill="url(#cab)"/>
    <path d="M656 296 Q751 260 846 296 L828 320 Q751 292 674 320 Z" fill="url(#roof)"/>
    <path d="M656 296 Q751 260 846 296" fill="none" stroke="#e8a37c" stroke-width="4" opacity=".65"/>
    <rect x="692" y="322" width="104" height="96" rx="13" fill="url(#glass)"/>
    <path d="M700 330 L752 410" stroke="#ffffff" stroke-width="9" opacity=".38"/>
    <path d="M716 418 Q722 378 748 372 Q776 378 782 418Z" fill="url(#coat)"/>
    <path d="M724 380 Q696 368 678 382 Q700 392 720 394Z" fill="#d92b1f"/>
    <circle cx="750" cy="352" r="23" fill="url(#skin)"/>
    <path d="M728 344 Q750 318 774 344 L778 334 Q750 316 724 334Z" fill="url(#coat)"/>
    <rect x="722" y="340" width="58" height="8" rx="4" fill="#12283f"/>
    <circle cx="759" cy="350" r="3.6" fill="${O}" stroke="none"/>
    <path d="M752 342 q7 -3 12 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <path d="M770 354 q6 4 1 9" fill="none" stroke="#b97a4e" stroke-width="3" stroke-linecap="round"/>
    <path d="M748 368 Q760 362 772 368 Q766 376 758 375 Q751 375 748 368Z" fill="#5b3a22" stroke="none"/>
    <path d="M754 376 q8 5 16 1" fill="none" stroke="#7c1d12" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M776 402 Q800 396 812 378" fill="none" stroke="#1f3a5f" stroke-width="15" stroke-linecap="round"/>
    <circle cx="814" cy="374" r="10" fill="url(#skin)"/>
    <ellipse cx="751" cy="460" rx="41" ry="25" fill="url(#plate)"/>
    <text x="751" y="472" text-anchor="middle" font-family="Display" font-size="31" fill="#fff3d6" stroke="none">47</text>
    <path d="M686 496 V330 M816 496 V330" stroke="#e7c26a" stroke-width="3" opacity=".7"/>
    <rect x="662" y="492" width="488" height="24" rx="9" fill="url(#beamred)"/>
    <path d="M846 492 Q880 448 914 492 M1006 492 Q1036 456 1066 492" fill="url(#cab)"/>
    <polygon points="1150,424 1278,458 1278,540 1150,482" fill="url(#beam)" stroke="none"/>
    <circle cx="1148" cy="452" r="42" fill="#ffec99" opacity=".5" stroke="none" class="lampglow"/>
    <rect x="1128" y="420" width="42" height="58" rx="11" fill="url(#lampcase)"/>
    <circle cx="1149" cy="449" r="18" fill="url(#lens)"/>
    <circle cx="1143" cy="443" r="5.5" fill="#ffffff" stroke="none"/>
    <path d="M1112 516 L1196 588 L1112 588Z" fill="url(#cow)"/>
    ${[0,1,2,3].map(i=>`<path d="M1116 ${528+i*15} L${1180-i*16} 586" stroke="#4a2408" stroke-width="6"/>`).join('')}
    <rect x="1040" y="512" width="86" height="44" rx="16" fill="url(#steelDark)"/>
    <path d="M1040 534 H952" stroke="#d6d3d1" stroke-width="8"/>
    <rect x="934" y="522" width="30" height="24" rx="5" fill="#57534e"/>
    <path d="M949 546 L896 576 M949 522 L1024 500" stroke="#a8a29e" stroke-width="6" fill="none"/>
    ${wheel(716, 57, 537)}${wheel(880, 57, 537)}${wheel(1028, 43, 551)}
    <g class="rod"><path d="M716 551 L880 551 L1028 562" fill="none" stroke="#e7e5e4" stroke-width="12" stroke-linecap="round"/>
     <path d="M716 547 L880 547 L1028 558" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
     ${[[716,551],[880,551],[1028,562]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="url(#steel)" stroke="${O}" stroke-width="3.6"/>`).join('')}</g>
    <g stroke="#ffb703" stroke-width="4" stroke-linecap="round" class="sparks">
     <path d="M700 592 l-26 10 M724 596 l-14 14 M884 594 l24 10 M858 596 l12 14"/></g>
  </g>${steam(1052, 292, .9, -1)}</g>`;
}

export function semaphore(x, y, green, s = 1, flip = 1) {
  const arm = green ? -38 : 0;
  return `<g transform="translate(${x} ${y}) scale(${s*flip} ${s})" stroke="${O}" stroke-width="5" stroke-linejoin="round">
    <ellipse cx="0" cy="256" rx="46" ry="9" fill="#14301c" opacity=".35" stroke="none"/>
    <rect x="-7" y="-6" width="14" height="258" fill="url(#post)"/>
    ${[30,90,150,210].map(yy=>`<rect x="-7" y="${yy}" width="14" height="26" fill="#292524" stroke="none"/>`).join('')}
    <circle cx="0" cy="-14" r="9" fill="url(#brass)"/>
    <path d="M-22 252 V96 M-36 252 V96" stroke="#57534e" stroke-width="4.4"/>
    ${[0,1,2,3,4,5].map(i=>`<path d="M-36 ${118+i*24} H-22" stroke="#57534e" stroke-width="4"/>`).join('')}
    <path d="M-38 252 L38 252 L20 216 L-20 216Z" fill="url(#stone)"/>
    <g transform="rotate(${arm} 0 26)">
      <rect x="-34" y="18" width="26" height="17" rx="6" fill="#44403c"/>
      <rect x="-8" y="13" width="112" height="26" rx="7" fill="${green ? 'url(#armGreen)' : 'url(#armRed)'}"/>
      <rect x="68" y="13" width="24" height="26" fill="#fff8ec" stroke="none"/>
      <circle cx="0" cy="26" r="14" fill="url(#steel)"/>
      <circle cx="0" cy="26" r="5.5" fill="#292524"/>
    </g>
    <circle cx="0" cy="68" r="38" fill="${green ? '#4ade80' : '#f87171'}" opacity=".45" stroke="none" class="lampglow"/>
    <rect x="-18" y="46" width="36" height="46" rx="9" fill="url(#lampcase)"/>
    <circle cx="0" cy="69" r="13" fill="${green ? 'url(#lensGreen)' : 'url(#lensRed)'}"/>
    <circle cx="-4" cy="64" r="4" fill="#ffffff" stroke="none"/>
    <rect x="-31" y="104" width="62" height="31" rx="7" fill="url(#plateCream)"/>
    <text transform="scale(${flip} 1)" y="127" text-anchor="middle" font-family="Cond" font-size="19" fill="${green ? '#178a4c' : '#b91c0d'}" stroke="none">${green ? 'SIDING' : 'MAIN'}</text>
  </g>`;
}
