import * as THREE from 'three';
import { buildRoom } from './room.js';
import { buildKeypad, ORDER, WARM } from './keypad.js';
import { buildGraph } from './graph.js';
import { buildBoard } from './board.js';
import { icon } from './icons.js';
import { handTex } from './textures.js';

const frame = Number(new URLSearchParams(location.search).get('f') || 1);
document.getElementById('f' + frame).classList.add('on');

const state = { touches: 14, lockI: false, lockII: true, orderStep: 0 };
const ORDER_TILES = ['bed', 'coat', 'table', 'jug', 'rail']; // the order they left in

function spendTouch(n = 1) {
  state.touches = Math.max(0, state.touches - n);
  const el = document.getElementById('touchBig');
  if (el) el.textContent = state.touches;
  return state.touches > 0;
}
function toast(msg) {
  const t = document.getElementById('toast');
  if (t) t.textContent = msg;
}

/* ---------------- Frame 1 DOM: locks, inventory, clue chain ---------------- */
function buildLockColumn() {
  const handW = handTex('245,242,235').image.toDataURL();
  const miniKeys = [[5, 2, 4, 0], [1, 2, 3, ''], [4, 5, 6, ''], [7, 8, 9, '']]
    .map(row => row.map(k => {
      const warm = WARM[k] !== undefined;
      return `<span style="display:flex;align-items:center;justify-content:center;height:19px;
        background:${k === '' ? 'transparent' : '#c9cbc8'};color:${warm ? '#ff5a00' : '#23252a'};
        font-size:13px;font-weight:600;border-radius:2px;
        ${warm ? 'text-shadow:0 0 7px #ff7a1a;box-shadow:inset 0 0 9px rgba(255,110,20,.85)' : ''}">${k}</span>`;
    }).join('')).join('');
  const tiles = [
    ['coat', '2ND'], ['chair', ''], ['bed', '1ST'],
    ['jug', ''], ['table', '3RD'], ['rail', ''],
  ].map(([name, ord]) =>
    `<div class="tile" data-tile="${name}">${icon(name, '#26221a', 34)}<span class="ord">${ord || '&nbsp;'}</span></div>`).join('');

  document.getElementById('lockCol').innerHTML = `
    <div class="lockhead"><span class="num">I</span><span class="name">Coolest key first</span>
      <span class="status" id="lockIStatus">open</span></div>
    <div class="thumb" style="height:84px;display:flex">
      <div style="width:86px;background:linear-gradient(100deg,#26241f,#3a372f);position:relative;flex:none">
        <img src="${handW}" style="position:absolute;left:16px;top:20px;width:40px;opacity:.92">
        <div style="position:absolute;left:0;right:0;bottom:0;height:14px;background:linear-gradient(0deg,rgba(255,122,26,.5),transparent)"></div>
      </div>
      <div style="flex:1;background:#101013;padding:7px 12px;display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${miniKeys}</div>
    </div>
    <div class="lockhead" style="margin-top:7px"><span class="num">II</span><span class="name">One exact warmth</span>
      <span class="status">open</span></div>
    <div class="thumb" style="height:84px;background:linear-gradient(90deg,#17181c,#232227 55%,#17181c)">
      <img src="${handW}" style="position:absolute;left:34px;top:12px;width:58px;filter:drop-shadow(0 0 12px rgba(255,255,255,.55))">
      <svg style="position:absolute;right:52px;top:6px" width="118" height="82" viewBox="0 0 118 82">
        <rect x="34" y="2" width="52" height="66" fill="#ddd5c2" stroke="#55504a"/>
        <text x="90" y="14" font-size="9" fill="#cfc9bb">+64</text>
        <text x="90" y="32" font-size="9" fill="#cfc9bb">+32</text>
        <text x="90" y="50" font-size="9" fill="#cfc9bb">+16</text>
        <line x1="40" y1="12" x2="80" y2="12" stroke="#8a8271"/><line x1="40" y1="30" x2="80" y2="30" stroke="#8a8271"/>
        <line x1="40" y1="48" x2="80" y2="48" stroke="#8a8271"/>
        <path d="M55 8 h10 v34 c8 3 12 9 12 16 a17 15 0 1 1 -34 0 c0-7 4-13 12-16 Z" fill="#f26d16"/>
        <rect x="57" y="26" width="6" height="34" fill="#ffb37a"/>
      </svg>
      <div style="position:absolute;left:0;right:0;bottom:0;height:16px;background:linear-gradient(0deg,rgba(255,122,26,.55),transparent)"></div>
    </div>
    <div class="lockhead" style="margin-top:7px"><span class="num grey">III</span><span class="name">The order they left in</span>
      <span class="status" id="lockIIIStatus">3 of 5</span></div>
    <div class="thumb grey">
      <div class="tiles">${tiles}</div>
      <div class="pressbar"><span id="pressHint">Press the jug 4th</span><span class="one">1 touch</span></div>
    </div>`;

  document.querySelectorAll('.tile').forEach(el => {
    el.addEventListener('click', () => {
      const name = el.dataset.tile;
      if (name === ORDER_TILES[state.orderStep]) {
        el.classList.add('done'); state.orderStep++;
        document.getElementById('lockIIIStatus').textContent = `${state.orderStep} of 5`;
        const next = ORDER_TILES[state.orderStep];
        document.getElementById('pressHint').textContent = next
          ? `Press the ${next} ${['1st', '2nd', '3rd', '4th', '5th'][state.orderStep]}`
          : 'The last lock opens.';
        if (name === 'jug') spendTouch(1);
        toast(next ? `Right. ${name} goes cold under your hand.` : '720 orders. Yours was the one.');
      } else {
        spendTouch(1);
        toast(`No — the ${name} was not next. A touch wasted, and it is cold now.`);
      }
    });
  });
}

function buildInventory() {
  const items = [
    ['stone', 'Soapstone', '+10°'], ['kettle', 'Kettle', '+64°'],
    ['handle', 'Handle', 'cold'], ['lantern', 'Lantern', '+9°'],
  ];
  document.getElementById('invCards').innerHTML = items.map(([ic, nm, tp]) =>
    `<div class="invcard"><div class="ic">${icon(ic, '#c9c2b2', 34)}</div>
     <div class="nm">${nm}</div><div class="tp${tp === 'cold' ? ' cold' : ''}">${tp}</div></div>`).join('');
  const sizes = [7, 9, 6, 11, 8, 12, 7, 10, 6, 11, 9, 8];
  document.getElementById('clueDots').innerHTML = sizes.map((s, i) =>
    `<span style="width:${s + 5}px;height:${s}px;border-radius:50%;
      ${i < 11 ? 'background:#f26d16' : 'border:2px solid #f26d16'}"></span>`).join('');
  document.getElementById('waitBtn').addEventListener('click', () => {
    spendTouch(1); toast('A minute passes. Everything is a degree colder.');
  });
}

/* ---------------- renderers ---------------- */
function makeRenderer(w, h) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h); r.setPixelRatio(1);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.32;
  r.domElement.className = 'gl';
  return r;
}

async function boot() {
  await Promise.all([
    document.fonts.load('700 40px SerifD'), document.fonts.load('900 40px SerifD'),
    document.fonts.load('16px Sans'), document.fonts.load('600 16px Sans'),
    document.fonts.load('italic 16px SerifI'),
  ]);

  if (frame === 1 || frame === 4) {
    const room = buildRoom();
    if (frame === 1) {
      buildLockColumn(); buildInventory();
      const renderer = makeRenderer(692, 432);
      document.getElementById('roomWrap').appendChild(renderer.domElement);
      // click a warm thing: read it, and it goes cold
      const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
      renderer.domElement.addEventListener('click', e => {
        const rect = renderer.domElement.getBoundingClientRect();
        ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1);
        ray.setFromCamera(ptr, room.camera);
        const hit = ray.intersectObjects(room.hotspots.map(h => h.mesh), false)[0];
        if (!hit) return;
        const hs = room.hotspots.find(h => h.mesh === hit.object);
        if (hs.cold) { toast(`${hs.name} is cold. You already touched it.`); return; }
        hs.cold = true; spendTouch(1);
        hs.fades.forEach(m => { m.opacity = Math.min(m.opacity, 0.12); });
        toast(`${hs.name} ${hs.temp}. ${hs.reading} — now it is cold.`);
      });
      const t0 = performance.now();
      (function loop(now) {
        requestAnimationFrame(loop);
        const t = (now - t0) / 1000;
        room.stoveLight.intensity = 11 + Math.sin(t * 7.3) * 1.3 + Math.sin(t * 13.7) * 1.1;
        room.dust.rotation.y = t * 0.012;
        renderer.render(room.scene, room.camera);
      })(t0);
    } else {
      // board: twelve snapshots of the same room on twelve nights
      const renderer = makeRenderer(460, 276);
      room.camera.aspect = 460 / 276; room.camera.updateProjectionMatrix();
      const images = [];
      for (let i = 0; i < 12; i++) {
        room.setVariant(i);
        renderer.render(room.scene, room.camera);
        images.push(renderer.domElement.toDataURL('image/jpeg', 0.82));
      }
      buildBoard(images);
    }
  }

  if (frame === 2) {
    const kp = buildKeypad();
    const renderer = makeRenderer(992, 528);
    document.getElementById('keyWrap').appendChild(renderer.domElement);
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    let step = 0;
    renderer.domElement.addEventListener('click', e => {
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, kp.camera);
      const hit = ray.intersectObject(kp.face)[0];
      if (!hit || !hit.uv) return;
      const k = kp.keyAt(hit.uv);
      const hint = document.getElementById('keyHint');
      if (k === 'C') { kp.pressed = []; step = 0; hint.textContent = 'Cleared. The warmth is still there — for now.'; return; }
      if (typeof k !== 'number') return;
      if (k === ORDER[step]) {
        kp.pressed = [...kp.pressed, k]; step++;
        hint.textContent = step === 4
          ? 'Coolest to hottest: 5, 2, 4, 0. Lock I opens.'
          : `+${WARM[k]}° — right. ${4 - step} warm key${4 - step > 1 ? 's' : ''} left.`;
        if (step === 4) document.getElementById('keyStatus').textContent = 'open';
      } else {
        spendTouch(1); kp.pressed = []; step = 0;
        hint.textContent = WARM[k] !== undefined
          ? `+${WARM[k]}° is not the coolest left. The pad forgets; a touch is spent.`
          : `Key ${k} is stone cold. Nobody pressed it. A touch is spent.`;
      }
    });
    (function loop() { requestAnimationFrame(loop); renderer.render(kp.scene, kp.camera); })();
  }

  if (frame === 3) buildGraph();
  window.__ready = true;
}
boot();
