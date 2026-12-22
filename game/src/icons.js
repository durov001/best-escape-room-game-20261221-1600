// SIGNAL v15 revision — enamel-plate icon set, authored fresh.
// icons.js — hand-drawn SVG icons in the game's own brass-and-enamel language.
// No emoji anywhere: every glyph is a little enamelled plate from the cabin wall.
const O = '#4a2c17';
const wrap = (inner, s = 22) =>
  `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;

export const icPadlock = (open = false, s = 22) => wrap(`
  <path d="M7 11V8a5 5 0 0 1 10 0${open ? '' : 'v3'}" fill="none" stroke="#57534e" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="4.5" y="11" width="15" height="10" rx="2.6" fill="#f59e0b" stroke="${O}" stroke-width="1.8"/>
  <rect x="4.5" y="11" width="15" height="3.4" rx="1.7" fill="#fbbf24"/>
  <circle cx="12" cy="15.4" r="2" fill="${O}"/><rect x="11.1" y="15.4" width="1.8" height="3.6" rx=".9" fill="${O}"/>`, s);

export const icKeypad = (s = 22) => wrap(`
  <rect x="3" y="3" width="18" height="18" rx="3" fill="#173f3a" stroke="${O}" stroke-width="1.8"/>
  <rect x="5.5" y="5.5" width="13" height="4" rx="1.4" fill="#7dffb0"/>
  ${[0,1,2].map(r => [0,1,2].map(c =>
    `<rect x="${5.5 + c * 4.6}" y="${11.4 + r * 3.1}" width="3.6" height="2.4" rx=".8" fill="#ffd98a"/>`).join('')).join('')}`, s);

export const icSemaphore = (green = false, s = 22) => wrap(`
  <rect x="10.8" y="6" width="2.6" height="15" fill="#f5f0e1" stroke="${O}" stroke-width="1.2"/>
  <g transform="rotate(${green ? -34 : 0} 12 7.5)">
    <rect x="11" y="5.6" width="11" height="3.8" rx="1" fill="${green ? '#178a4c' : '#d92b1f'}" stroke="${O}" stroke-width="1.2"/>
    <rect x="18.6" y="5.6" width="3" height="3.8" fill="#fff8ec"/></g>
  <rect x="8.6" y="12" width="6.8" height="7.6" rx="1.6" fill="#292524" stroke="${O}" stroke-width="1.2"/>
  <circle cx="12" cy="15.8" r="2.1" fill="${green ? '#22c55e' : '#ef4444'}"/>
  <path d="M7 21.6h10l-1.6-2.4H8.6Z" fill="#78716c" stroke="${O}" stroke-width="1.2"/>`, s);

export const icTimetable = (s = 22) => wrap(`
  <rect x="5" y="3.4" width="14" height="17.6" rx="2" fill="#fff8e2" stroke="${O}" stroke-width="1.8"/>
  <rect x="8.6" y="1.8" width="6.8" height="3.6" rx="1.4" fill="#b45309" stroke="${O}" stroke-width="1.4"/>
  ${[8.6, 12, 15.4].map(y => `<path d="M7.6 ${y}h8.8" stroke="#c9a35f" stroke-width="1.7" stroke-dasharray="3 2"/>`).join('')}
  <circle cx="16.4" cy="12" r="2.5" fill="none" stroke="#d92b1f" stroke-width="1.7"/>`, s);

export const icKey = (s = 22, col = '#d97706') => wrap(`
  <circle cx="7.4" cy="14.6" r="4.6" fill="none" stroke="${col}" stroke-width="2.8"/>
  <circle cx="7.4" cy="14.6" r="1.5" fill="${O}"/>
  <path d="M10.8 11.2 20 2.6" stroke="${col}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M16.4 5.8l3 1.2M13.8 8.4l2.8 1.1" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`, s);

export const icOil = (s = 22) => wrap(`
  <path d="M9 8h7v11a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2Z" fill="#2563eb" stroke="${O}" stroke-width="1.8"/>
  <path d="M11 8 7 3.4" stroke="#57534e" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="10.4" y="5.4" width="4.4" height="2.8" rx="1" fill="#f59e0b" stroke="${O}" stroke-width="1.3"/>
  <path d="M11 12.4h3.4M11 15.4h3.4" stroke="#bfdbfe" stroke-width="1.8" stroke-linecap="round"/>`, s);

export const icTrain = (s = 22) => wrap(`
  <rect x="4" y="8.4" width="13" height="7.4" rx="3.4" fill="#1f6f4a" stroke="${O}" stroke-width="1.7"/>
  <rect x="14.6" y="6.4" width="5.4" height="9.4" rx="2" fill="#292524" stroke="${O}" stroke-width="1.7"/>
  <path d="M15.6 6.4 16.4 2.6h2.6l.8 3.8" fill="#44403c" stroke="${O}" stroke-width="1.4"/>
  <rect x="5.6" y="4.8" width="6.4" height="5" rx="1.2" fill="#14532d" stroke="${O}" stroke-width="1.6"/>
  <rect x="7" y="6" width="3.6" height="3.2" fill="#bfe8e2"/>
  <circle cx="8" cy="18.4" r="2.7" fill="#7c1d12" stroke="${O}" stroke-width="1.4"/>
  <circle cx="14.6" cy="18.4" r="2.7" fill="#7c1d12" stroke="${O}" stroke-width="1.4"/>
  <path d="M2.6 21.6h18.8" stroke="#5e2f0c" stroke-width="2" stroke-linecap="round"/>`, s);

export const icRoute = (s = 22) => wrap(`
  <path d="M3 17 Q9 8 13 12 T21 7" fill="none" stroke="#5e2f0c" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M3 17 Q9 8 13 12 T21 7" fill="none" stroke="#d6d3d1" stroke-width="1.1" stroke-dasharray="3 2.4"/>
  <circle cx="3.6" cy="16.6" r="2.4" fill="#178a4c" stroke="${O}" stroke-width="1.3"/>
  <circle cx="12.6" cy="12.2" r="2.4" fill="#d92b1f" stroke="${O}" stroke-width="1.3"/>
  <circle cx="20.4" cy="7.4" r="2.4" fill="#a8a29e" stroke="${O}" stroke-width="1.3"/>`, s);

export const icGraph = (s = 22) => wrap(`
  <rect x="3" y="3" width="18" height="18" rx="2.6" fill="#fff8e2" stroke="${O}" stroke-width="1.8"/>
  <path d="M5.6 6.4 10 10l3.4 3.6 4.8 4.6" fill="none" stroke="#d92b1f" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M15 18.4q3-.4 3.4-3.4" fill="none" stroke="#178a4c" stroke-width="2.2" stroke-linecap="round"/>
  ${[[5.6,6.4],[10,10],[13.4,13.6],[18.2,18.2]].map(([x,y]) =>
    `<circle cx="${x}" cy="${y}" r="1.7" fill="#ffb703" stroke="${O}" stroke-width="1.1"/>`).join('')}`, s);

export const icPhone = (s = 22) => wrap(`
  <rect x="3.4" y="9.4" width="17.2" height="10.6" rx="3" fill="#292524" stroke="${O}" stroke-width="1.8"/>
  <path d="M5.6 9.6Q12 2.6 18.4 9.6" fill="none" stroke="#292524" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="12" cy="14.8" r="3.4" fill="#f59e0b" stroke="${O}" stroke-width="1.4"/>
  <circle cx="12" cy="14.8" r="1.3" fill="#fff3d6"/>`, s);

// A drawn brass key hanging in the world (mail van, door tag) — drawn, never an emoji.
export function keyGlyph(x, y, s = 1, glow = true) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
   ${glow ? `<circle r="21" fill="#ffec99" opacity=".55" class="lampglow"/><circle r="15" fill="#ffb703" stroke="${O}" stroke-width="3.4"/>` : ''}
   <g transform="rotate(38)" stroke="${O}" stroke-width="2.6" stroke-linecap="round">
     <circle cx="-5.5" cy="5.5" r="4.6" fill="none" stroke="#7c4a03" stroke-width="3.4"/>
     <path d="M-2 2 8.5 -8.5" stroke="#7c4a03" stroke-width="3.6"/>
     <path d="M4.6 -4.6l3.4 1.2M1.8 -1.8l3.2 1.1" stroke="#7c4a03" stroke-width="2.8"/>
   </g></g>`;
}
