import { icon } from './icons.js';

// Frame III (codex): half-warmth decay by material. Wet hand reads double.
const CARDS = [
  { icon: 'coat', name: 'Coat', hand: 'bare hand', temp: '+14.8°', min: '20 min' },
  { icon: 'chair', name: 'Chair', hand: "the maid's", temp: '+24°', min: '', struck: true },
  { icon: 'bed', name: 'Bed', hand: 'bare hand', temp: '+13.8°', min: '29 min' },
  { icon: 'jug', name: 'Jug', hand: 'wet hand', temp: '+32°', min: '6 min' },
  { icon: 'table', name: 'Table', hand: 'wet hand', temp: '+29°', min: '14 min' },
  { icon: 'rail', name: 'Bed Rail', hand: 'wet hand', temp: '+16.0°', min: '4 min' },
];
const MATERIALS = [
  ['Feather', 24], ['Wool', 16], ['Wood', 12], ['China', 6], ['Stone', 4], ['Iron', 2],
];
const NODES = [ // order they left in: minutes ago, reading, icon
  { min: 29, temp: 13.8, icon: 'bed', n: 1 },
  { min: 20, temp: 14.8, icon: 'coat', n: 2 },
  { min: 14, temp: 29, icon: 'table', n: 3 },
  { min: 6, temp: 32, icon: 'jug', n: 4 },
  { min: 4, temp: 16, icon: 'rail', n: 5 },
];

export function buildGraph() {
  const cardsEl = document.getElementById('gcards');
  CARDS.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'gcard' + (c.struck ? ' struck' : '');
    d.style.top = (104 + i * 86) + 'px';
    d.innerHTML = `${icon(c.icon, c.struck ? '#8a8271' : '#26221a', 42)}
      <div><div class="gn">${c.name}</div><div class="gw">${c.hand}</div></div>
      <div class="gt"><div class="v">${c.temp}</div><div class="m">${c.min}</div></div>`;
    cardsEl.appendChild(d);
  });

  const W = 692, H = 512, L = 26, R = 636, T = 18, B = 452;
  const X = min => L + (60 - min) / 60 * (R - L);
  const Y = temp => B - Math.log2(Math.max(temp, 1)) / 6 * (B - T);
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Sans,sans-serif">`;
  // grid
  for (const t of [1, 2, 4, 8, 16, 32, 64]) {
    s += `<line x1="${L}" y1="${Y(t)}" x2="${R}" y2="${Y(t)}" stroke="#c9c0a8" stroke-width="1"/>
          <text x="${R + 8}" y="${Y(t) + 5}" font-size="15" fill="#3d382c">+${t}</text>`;
  }
  for (const m of [60, 50, 40, 30, 20, 10, 0]) {
    s += `<line x1="${X(m)}" y1="${T}" x2="${X(m)}" y2="${B}" stroke="#d8d0ba" stroke-width="1"/>
          <text x="${X(m)}" y="${B + 24}" font-size="15" fill="#3d382c" text-anchor="middle">${m}</text>`;
  }
  s += `<text x="${(L + R) / 2}" y="${B + 48}" font-size="14.5" fill="#5a5443" text-anchor="middle">minutes before you came in</text>`;
  s += `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="none" stroke="#a89e84" stroke-width="1.5"/>`;
  // material decay lines (bare hand solid, wet hand dashed double)
  for (const [name, half] of MATERIALS) {
    for (const [mult, dash, wdt] of [[1, '', 2.6], [2, 'stroke-dasharray="3 5"', 1.4]]) {
      let pts = '';
      for (let min = 60; min >= 0; min -= 1.5) {
        const t = 32 * mult * Math.pow(2, -min / half);
        if (t < 0.95) continue;
        pts += `${X(min).toFixed(1)},${Y(Math.min(t, 64)).toFixed(1)} `;
      }
      s += `<polyline points="${pts}" fill="none" stroke="#26221a" stroke-width="${wdt}" ${dash} opacity="${mult === 1 ? 1 : 0.45}"/>`;
    }
    // label along the line
    const lm = { Feather: 43, Wool: 44, Wood: 40, China: 24, Stone: 15.5, Iron: 8.5 }[name];
    const lt = 32 * Math.pow(2, -lm / half);
    const ang = Math.atan2(Y(32 * Math.pow(2, -(lm - 6) / half)) - Y(lt), X(lm - 6) - X(lm)) * 180 / Math.PI;
    s += `<text x="${X(lm)}" y="${Y(lt) - 7}" font-size="19" font-style="italic" font-family="SerifI,serif"
      fill="#26221a" transform="rotate(${ang.toFixed(1)} ${X(lm)} ${Y(lt) - 7})">${name}</text>`;
  }
  // reading nodes + drops to order numbers
  for (const nd of NODES) {
    const x = X(nd.min), y = Y(nd.temp);
    s += `<line x1="${x}" y1="${y + 30}" x2="${x}" y2="${B - 4}" stroke="#e85d0c" stroke-width="1.8" stroke-dasharray="4 5"/>
          <circle cx="${x}" cy="${y}" r="29" fill="#f26d16" stroke="#26221a" stroke-width="2.4"/>
          <g transform="translate(${x - 19},${y - 21}) scale(0.86)">${icon(nd.icon, '#26221a', 44).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
          <circle cx="${x}" cy="${B - 2}" r="17" fill="#1c1a16"/>
          <text x="${x}" y="${B + 4}" font-size="17" font-weight="600" fill="#f2eee4" text-anchor="middle">${nd.n}</text>`;
  }
  s += '</svg>';
  document.getElementById('graph').innerHTML = s;
}
