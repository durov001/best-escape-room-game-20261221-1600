import * as THREE from 'three';

// All procedural canvas textures. Cold grey-blue world; only warmth is orange.
function cnv(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(1234567);

export const floorTex = () => cnv(512, 512, (g, w, h) => {
  g.fillStyle = '#5a5e66'; g.fillRect(0, 0, w, h);
  const rows = 8;
  for (let i = 0; i < rows; i++) {
    const y = i * h / rows, l = 34 + rnd() * 10;
    g.fillStyle = `hsl(222,7%,${l}%)`; g.fillRect(0, y, w, h / rows - 2);
    for (let k = 0; k < 26; k++) { // grain
      g.strokeStyle = `rgba(20,22,28,${0.08 + rnd() * 0.14})`; g.lineWidth = 1;
      const gy = y + rnd() * h / rows; g.beginPath(); g.moveTo(0, gy);
      g.bezierCurveTo(w * .3, gy + rnd() * 4 - 2, w * .7, gy + rnd() * 4 - 2, w, gy); g.stroke();
    }
    g.fillStyle = 'rgba(10,11,14,.85)'; g.fillRect(0, y + h / rows - 2, w, 2);
    g.fillRect(rnd() * w, y, 2, h / rows - 2);
  }
});

export const wallTex = () => cnv(512, 512, (g, w, h) => {
  g.fillStyle = '#74737a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { // faded stripe wallpaper
    g.fillStyle = x % 64 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.07)'; g.fillRect(x, 0, 16, h * .62);
  }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * .12})`; g.fillRect(rnd() * w, rnd() * h * .62, 2, 2); }
  // wainscot
  g.fillStyle = '#504e54'; g.fillRect(0, h * .62, w, h * .38);
  g.fillStyle = '#6b6870'; g.fillRect(0, h * .62, w, 7);
  for (let x = 14; x < w; x += 86) {
    g.strokeStyle = 'rgba(12,12,14,.8)'; g.lineWidth = 3; g.strokeRect(x, h * .68, 64, h * .26);
    g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 1.5; g.strokeRect(x + 4, h * .68 + 4, 56, h * .26 - 8);
  }
});

export const tileTex = () => cnv(256, 256, (g, w, h) => {
  g.fillStyle = '#8d8578'; g.fillRect(0, 0, w, h);
  const n = 4;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = i * w / n, y = j * h / n, l = 44 + rnd() * 14;
    g.fillStyle = `hsl(36,14%,${l}%)`; g.fillRect(x + 2, y + 2, w / n - 4, h / n - 4);
    g.strokeStyle = 'rgba(90,70,50,.35)'; g.lineWidth = 2;
    g.strokeRect(x + 8, y + 8, w / n - 16, h / n - 16);
    g.beginPath(); g.arc(x + w / n / 2, y + h / n / 2, 7, 0, 7); g.stroke();
  }
});

export const windowTex = () => cnv(256, 320, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#dfe6ea'); grad.addColorStop(1, '#aeb9c0');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * .5})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  // frost corners
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
    const r = g.createRadialGradient(x, y, 0, x, y, 120);
    r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  }
  // finger-wiped message in the condensation
  g.fillStyle = 'rgba(28,30,34,.92)'; g.font = '900 44px Sans, sans-serif'; g.textAlign = 'center';
  g.fillText('WET', 66, 92); g.font = '900 30px Sans, sans-serif'; g.fillText('TWICE', 182, 90);
  g.font = '900 32px Sans, sans-serif'; g.fillText('SMALL', 70, 168);
  g.font = '900 26px Sans, sans-serif'; g.fillText('NOT ME', 186, 166);
  g.strokeStyle = 'rgba(40,42,46,.9)'; g.lineWidth = 10;
  g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
});

export const chartTex = () => cnv(256, 300, (g, w, h) => {
  g.fillStyle = '#ddd5c2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6a6250'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#2a261e'; g.textAlign = 'center';
  g.font = '700 21px SerifD, serif'; g.fillText('HALF ITS WARMTH', w / 2, 40);
  g.font = '700 19px SerifD, serif'; g.fillText('IS GONE EVERY', w / 2, 64);
  const rows = [['IRON', '2 MIN'], ['STONE', '4 MIN'], ['CHINA', '6 MIN'], ['WOOD', '12 MIN'], ['WOOL', '16 MIN'], ['FEATHER', '24 MIN']];
  g.font = '600 20px Sans, sans-serif';
  rows.forEach(([a, b], i) => {
    const y = 104 + i * 32;
    g.textAlign = 'left'; g.fillText(a, 26, y);
    g.textAlign = 'right'; g.fillText(b, w - 26, y);
    g.strokeStyle = 'rgba(106,98,80,.4)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(24, y + 8); g.lineTo(w - 24, y + 8); g.stroke();
  });
});

export const doorTilesTex = () => cnv(220, 260, (g, w, h) => {
  g.fillStyle = '#33302e'; g.fillRect(0, 0, w, h);
  const glyphs = ['♟', '⌂', '✦', '☾', '♞', '⚑'];
  for (let i = 0; i < 6; i++) {
    const x = 14 + (i % 3) * 66, y = 16 + Math.floor(i / 3) * 76;
    g.fillStyle = '#cfc7b2'; g.fillRect(x, y, 58, 66);
    g.fillStyle = '#2a261e'; g.font = '38px Sans, sans-serif'; g.textAlign = 'center';
    g.fillText(glyphs[i], x + 29, y + 46);
  }
  g.fillStyle = '#cfc7b2'; g.fillRect(70, 182, 80, 34);
  g.fillStyle = '#2a261e'; g.font = '700 22px Sans, sans-serif'; g.fillText('9', w / 2, 207);
  g.fillStyle = '#1c1a18'; g.fillRect(14, 230, w - 28, 16);
});

export const rugTex = () => cnv(384, 384, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const rings = ['#3a3d44', '#565a63', '#2e3036', '#6a6e78', '#33363d', '#4c505a'];
  rings.forEach((c, i) => {
    g.fillStyle = c; g.beginPath();
    g.arc(w / 2, h / 2, w / 2 - i * 26, 0, 7); g.fill();
  });
  g.strokeStyle = 'rgba(230,225,210,.5)'; g.lineWidth = 3;
  g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 60, 0, 7); g.stroke();
  for (let k = 0; k < 1600; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * .2})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
});

export const glowTex = () => cnv(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,190,90,1)'); r.addColorStop(.35, 'rgba(255,110,25,.75)');
  r.addColorStop(1, 'rgba(255,70,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});

// Handprint silhouette: palm + five fingers, soft edges.
export const handTex = (color = '255,120,30') => cnv(160, 190, (g) => {
  g.clearRect(0, 0, 160, 190);
  g.shadowColor = `rgba(${color},.95)`; g.shadowBlur = 16;
  g.fillStyle = `rgba(${color},.96)`;
  const finger = (x, y, len, wid, ang) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.roundRect(-wid / 2, -len, wid, len + 14, wid / 2); g.fill(); g.restore();
  };
  finger(38, 92, 52, 19, -0.16); finger(63, 84, 72, 20, -0.05);
  finger(88, 82, 78, 20, 0.05); finger(112, 88, 62, 18, 0.17);
  finger(128, 128, 42, 19, 0.85); // thumb
  g.beginPath(); g.ellipse(78, 128, 44, 50, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(78, 168, 34, 22, 0, 0, 7); g.fill();
});

// Bare footprint: heel + sole + toes.
export const footTex = () => cnv(80, 150, (g) => {
  g.clearRect(0, 0, 80, 150);
  g.shadowColor = 'rgba(255,110,25,.95)'; g.shadowBlur = 12;
  g.fillStyle = 'rgba(255,125,35,.95)';
  g.beginPath(); g.ellipse(40, 58, 24, 42, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(40, 122, 19, 22, 0, 0, 7); g.fill();
  [[18, 14, 9], [34, 8, 10], [50, 9, 9], [63, 15, 7]].forEach(([x, y, r]) => {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  });
});

// Black temperature chip with orange underline, as a sprite texture.
export function chipTex(text) {
  return cnv(160, 84, (g, w, h) => {
    g.fillStyle = 'rgba(8,8,8,.94)';
    g.beginPath(); g.roundRect(4, 4, w - 8, h - 16, 8); g.fill();
    g.fillStyle = '#ff7a1a'; g.fillRect(14, h - 14, w - 28, 6);
    g.fillStyle = '#fff'; g.font = '600 44px Sans, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 - 6);
  });
}

export const keypadTex = (warm = { 2: 10, 4: 16, 5: 6, 0: 27 }, pressed = []) => cnv(420, 560, (g, w, h) => {
  g.fillStyle = '#101013'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3c3f46'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  // display dashes
  for (let i = 0; i < 4; i++) {
    const x = 34 + i * 92;
    g.fillStyle = pressed[i] !== undefined ? '#2a1c10' : '#050506';
    g.beginPath(); g.roundRect(x, 30, 80, 64, 6); g.fill();
    g.fillStyle = pressed[i] !== undefined ? '#ffb37a' : '#8a8f98';
    g.font = '600 40px Sans, sans-serif'; g.textAlign = 'center';
    g.fillText(pressed[i] !== undefined ? String(pressed[i]) : '–', x + 40, 76);
  }
  const keys = [[1, 2, 3], [4, 5, 6], [7, 8, 9], ['C', 0, 'OPEN']];
  keys.forEach((row, r) => row.forEach((k, c) => {
    const x = 34 + c * 122, y = 122 + r * 106, kw = 110, kh = 92;
    const dark = k === 'C' || k === 'OPEN';
    const grad = g.createLinearGradient(0, y, 0, y + kh);
    if (dark) { grad.addColorStop(0, '#2c2c30'); grad.addColorStop(1, '#17171a'); }
    else { grad.addColorStop(0, '#e6e7e4'); grad.addColorStop(1, '#b9bcb8'); }
    g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, kw, kh, 10); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke();
    const isWarm = warm[k] !== undefined && !pressed.includes(k);
    if (isWarm) { // heat bloom behind the digit
      const rg = g.createRadialGradient(x + kw / 2, y + kh / 2, 4, x + kw / 2, y + kh / 2, 52);
      rg.addColorStop(0, 'rgba(255,210,110,.98)'); rg.addColorStop(.45, 'rgba(255,105,20,.92)');
      rg.addColorStop(1, 'rgba(255,70,0,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x + kw / 2, y + kh / 2, 52, 0, 7); g.fill();
    }
    g.fillStyle = dark ? '#cfd2d6' : (isWarm ? '#7a2400' : '#23252a');
    g.font = k === 'OPEN' ? '600 30px Sans, sans-serif' : '600 52px Sans, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(k), x + kw / 2, y + kh / 2 + 2);
  }));
});
