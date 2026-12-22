// Simple silhouette icons (SVG strings), one visual language everywhere.
const P = {
  coat: '<path d="M22 4 L14 8 L8 26 L14 28 L14 44 L30 44 L30 28 L36 26 L30 8 Z M19 4 a3.4 3.4 0 0 0 6 0 Z"/>',
  chair: '<path d="M13 4 h5 v20 h16 v5 H18 v15 h-5 Z M30 29 h5 v15 h-5 Z M18 13 h16 v4 H18 Z"/>',
  bed: '<path d="M4 12 h5 v14 h31 v6 h5 v12 h-5 v-6 H9 v6 H4 Z M11 18 a5 5 0 1 1 10 0 Z M23 21 h17 v5 H23 Z"/>',
  jug: '<path d="M17 6 h11 l-1.5 6 c6 2.5 9 8 9 14 a13.5 13.5 0 1 1 -27 0 c0-6 3-11.5 9-14 Z M35 17 c6-1 8 8 1 11 l-1.6-3.4 c3.4-1.6 2.6-4.6-.4-4.2 Z"/>',
  table: '<path d="M4 13 a18 5.5 0 0 0 36 0 a18 5.5 0 0 0 -36 0 Z M19.5 19 h5 l2 17 h9 v5 H8.5 v-5 h9 Z"/>',
  rail: '<path d="M3 8 h38 v5 H3 Z M6 13 h4 v30 h-4 Z M14 13 h4 v30 h-4 Z M22 13 h4 v30 h-4 Z M30 13 h4 v30 h-4 Z M36 13 h4 v30 h-4 Z"/>',
  kettle: '<path d="M15 18 h15 l3 22 H12 Z M17 18 a6 6 0 0 1 11 0 l-2.4 0 a3.8 3.8 0 0 0 -6.2 0 Z M33 22 l9-6 2 3.4 -8 7 Z M12 24 L4 20 l1.6-3.6 7.4 3.4 Z"/>',
  lantern: '<path d="M16 4 h12 v4 h-12 Z M14 10 h16 l3 26 H11 Z M18 16 h8 l1.4 14 h-10.8 Z M11 38 h22 v5 H11 Z"/>',
  handle: '<path d="M6 8 h9 v32 H6 Z M13 15 h26 a4.5 4.5 0 0 1 0 9 H13 Z"/>',
  stone: '<path d="M6 34 L12 16 L26 9 L38 18 L36 36 L18 40 Z"/>',
};
export function icon(name, color = '#26221a', size = 40) {
  return `<svg viewBox="0 0 44 48" width="${size}" height="${size * 48 / 44}" fill="${color}" aria-label="${name}">${P[name] || ''}</svg>`;
}
export const ICON_PATHS = P;
