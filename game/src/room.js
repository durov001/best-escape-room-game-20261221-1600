import * as THREE from 'three';
import * as TX from './textures.js';

// Semi-3D diorama: the Corner Room as a cutaway dollhouse.
// Cold desaturated world — the ONLY colour is warmth (orange emissive/glow).
const std = (color, rough = 0.92, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.04, ...extra });
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
};
const cyl = (rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 24) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
};

const WOOD = std(0x4c443c), WOOD_D = std(0x37312b), GREY = std(0x6a6e76),
  FABRIC = std(0x565b63), FABRIC_D = std(0x3d4149), METAL = std(0x2e3034, 0.55),
  PALE = std(0x9aa0a6), SHELL = std(0xa9aeb4, 0.85);

let GLOW, HAND_O, HAND_W, FOOT;
function glowSprite(scale, opacity = 0.85) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(scale, scale, 1); return s;
}
function handSprite(tex, scale, opacity = 0.95) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, opacity, depthWrite: false }));
  s.scale.set(scale, scale * 1.19, 1); return s;
}
function chipSprite(text) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: TX.chipTex(text), transparent: true, depthWrite: false }));
  s.scale.set(0.66, 0.35, 1); s.userData.isChip = true; return s;
}

export function buildRoom() {
  GLOW = TX.glowTex(); HAND_O = TX.handTex('255,118,28');
  HAND_W = TX.handTex('245,242,235'); FOOT = TX.footTex();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  scene.fog = new THREE.Fog(0x050505, 20, 34);
  const camera = new THREE.PerspectiveCamera(37, 692 / 432, 0.1, 60);
  camera.position.set(0, 5.7, 8.7); camera.lookAt(0, 0.65, -0.65);

  scene.add(new THREE.HemisphereLight(0xa9bfd2, 0x2c2e30, 1.3));
  const moon = new THREE.DirectionalLight(0xc4d6e6, 2.1);
  moon.position.set(-5, 7, 3); moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -7; moon.shadow.camera.right = 7;
  moon.shadow.camera.top = 7; moon.shadow.camera.bottom = -7;
  moon.shadow.bias = -0.0006;
  scene.add(moon);
  const stoveLight = new THREE.PointLight(0xff7018, 11, 6.5, 2);
  stoveLight.position.set(0.35, 0.8, -1.35); scene.add(stoveLight);
  const lanternLight = new THREE.PointLight(0xff8c2a, 3.2, 3.6, 2);
  lanternLight.position.set(-3.05, 0.85, 1.55); scene.add(lanternLight);

  const R = new THREE.Group(); scene.add(R);
  const hotspots = [];
  const reg = (mesh, name, temp, reading, fades) =>
    hotspots.push({ mesh, name, temp, reading, fades, cold: false });

  // ---- shell: plinth + cutaway walls ----
  const plinth = box(9.3, 0.42, 6.9, SHELL, 0, -0.23, 0); R.add(plinth);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 6),
    new THREE.MeshStandardMaterial({ map: TX.floorTex(), roughness: 0.9 }));
  floor.position.y = 0.0; floor.receiveShadow = true; R.add(floor);
  const wallMat = new THREE.MeshStandardMaterial({ map: TX.wallTex(), roughness: 0.95 });
  const back = box(8.4, 3.7, 0.16, wallMat, 0, 1.85, -3.05); R.add(back);
  const leftW = box(0.16, 3.7, 6, wallMat, -4.25, 1.85, 0); R.add(leftW);
  const rightW = box(0.16, 3.7, 6, wallMat, 4.25, 1.85, 0); R.add(rightW);
  // pale outer cheeks + top rim, like a dollhouse shell
  for (const sx of [-1, 1]) {
    const cheek = box(0.34, 4.0, 6.5, SHELL, sx * 4.42, 1.8, -0.1); R.add(cheek);
  }
  R.add(box(9.2, 0.3, 0.4, SHELL, 0, 3.85, -3.1));
  R.add(box(9.3, 0.34, 0.36, SHELL, 0, -0.05, 3.28)); // front lip

  // ---- window with the wiped message ----
  const win = new THREE.Group(); win.position.set(-2.85, 2.05, -2.95); R.add(win);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 2.05),
    new THREE.MeshBasicMaterial({ map: TX.windowTex() }));
  win.add(pane);
  win.add(box(1.85, 0.1, 0.14, WOOD_D, 0, 1.08, 0.03), box(1.95, 0.09, 0.3, WOOD_D, 0, -1.08, 0.1));
  for (const sx of [-1, 1]) { // curtains: wavy dark drapes
    const geo = new THREE.PlaneGeometry(0.52, 2.5, 12, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 26) * 0.055);
    geo.computeVertexNormals();
    const cur = new THREE.Mesh(geo, std(0x2f333b, 1, { side: THREE.DoubleSide }));
    cur.position.set(sx * 1.02, -0.1, 0.14); cur.castShadow = true; win.add(cur);
  }
  const winGlow = glowSprite(2.6, 0.16); winGlow.material.color.set(0xbfd4e2);
  winGlow.position.set(-2.85, 2.0, -2.6); R.add(winGlow);

  // ---- bed (still warm where they slept) ----
  const bed = new THREE.Group(); bed.position.set(-3.45, 0, -1.15); R.add(bed);
  bed.add(box(1.15, 0.32, 2.5, WOOD_D, 0, 0.3, 0));
  bed.add(box(1.15, 1.05, 0.1, WOOD_D, 0, 0.72, -1.28));
  bed.add(box(1.15, 0.55, 0.09, WOOD_D, 0, 0.48, 1.28));
  bed.add(box(1.02, 0.2, 2.34, std(0x959aa0), 0, 0.55, 0));
  const pillow = box(0.72, 0.16, 0.5, std(0xb9bcc0), 0, 0.68, -0.88); pillow.rotation.x = -0.12; bed.add(pillow);
  const blanket = box(1.04, 0.13, 1.55, std(0x525a64, 1), 0, 0.62, 0.36); bed.add(blanket);
  const bedHeat = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.5),
    new THREE.MeshBasicMaterial({ map: GLOW, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false }));
  bedHeat.rotation.x = -Math.PI / 2; bedHeat.position.set(0, 0.7, 0.3); bed.add(bedHeat);
  const bedHand = handSprite(HAND_O, 0.42); bedHand.position.set(-3.35, 0.85, -0.75); R.add(bedHand);
  const bedChip = chipSprite('+8°'); bedChip.position.set(-3.35, 1.5, -1.5); R.add(bedChip);
  reg(blanket, 'The bed', '+8°', 'Feather, +8° — slept in, not long ago. 29 minutes, by the chart.',
    [bedHeat.material, bedHand.material, bedChip.material]);

  // ---- half-warmth chart ----
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.26),
    new THREE.MeshStandardMaterial({ map: TX.chartTex(), roughness: 0.9 }));
  chart.position.set(-1.24, 2.28, -2.95); R.add(chart);

  // ---- side table with plates + coat on a stand ----
  const side = new THREE.Group(); side.position.set(-1.25, 0, -2.25); R.add(side);
  side.add(box(1.05, 0.07, 0.62, WOOD, 0, 0.78, 0));
  for (const [x, z] of [[-0.46, -0.24], [0.46, -0.24], [-0.46, 0.24], [0.46, 0.24]])
    side.add(box(0.07, 0.78, 0.07, WOOD_D, x, 0.39, z));
  for (const dx of [-0.26, 0.24]) {
    const plate = cyl(0.17, 0.12, 0.035, std(0xc9cbc8, 0.5), dx, 0.84, 0); side.add(plate);
  }
  const plateGlow = glowSprite(0.75, 0.55); plateGlow.position.set(-1.0, 0.95, -2.2); R.add(plateGlow);
  const plateChip = chipSprite('+3°'); plateChip.position.set(-1.18, 1.42, -2.25); R.add(plateChip);
  reg(side.children[0], 'The plates', '+3°', 'China, +3° — eaten from, then left. The chain runs through here.',
    [plateGlow.material, plateChip.material]);
  const coatStand = new THREE.Group(); coatStand.position.set(-2.05, 0, -2.45); R.add(coatStand);
  coatStand.add(cyl(0.035, 0.05, 1.8, WOOD_D, 0, 0.9, 0));
  const coat = cyl(0.16, 0.34, 1.05, std(0x3a3f47, 1), 0, 1.18, 0, 14); coatStand.add(coat);
  const coatGlow = glowSprite(0.85, 0.5); coatGlow.position.set(-2.05, 1.35, -2.35); R.add(coatGlow);

  // ---- tiled stove, the heart of the warmth ----
  const stove = new THREE.Group(); stove.position.set(0.35, 0, -2.42); R.add(stove);
  const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.95, 0.85),
    new THREE.MeshStandardMaterial({ map: TX.tileTex(), roughness: 0.7 }));
  stoveBody.position.y = 1.02; stoveBody.castShadow = stoveBody.receiveShadow = true; stove.add(stoveBody);
  stove.add(box(1.34, 0.1, 0.98, std(0x6e675c), 0, 2.04, 0));
  stove.add(box(1.34, 0.14, 0.98, std(0x55504a), 0, 0.07, 0));
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), std(0xb4b8bc, 0.4));
  orb.position.y = 2.27; orb.castShadow = true; stove.add(orb);
  const firebox = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.55),
    new THREE.MeshBasicMaterial({ color: 0xe86a12 }));
  firebox.position.set(0, 0.52, 0.435); stove.add(firebox);
  stove.add(box(0.74, 0.07, 0.05, METAL, 0, 0.84, 0.44), box(0.74, 0.07, 0.05, METAL, 0, 0.2, 0.44));
  const stoveGlow = glowSprite(1.75, 0.55); stoveGlow.position.set(0.35, 0.75, -1.8); R.add(stoveGlow);
  const stoveHand = handSprite(HAND_O, 0.46); stoveHand.position.set(0.62, 1.5, -1.92); R.add(stoveHand);
  reg(stoveBody, 'The stove', '+64°', 'Stone, +64° — they warmed their hands here last. Or first?',
    [stoveGlow.material, stoveHand.material]);

  // ---- antler + door with icon tiles ----
  const antler = new THREE.Group(); antler.position.set(1.72, 3.0, -2.9); antler.scale.setScalar(1.3); R.add(antler);
  const skull = box(0.2, 0.3, 0.12, std(0xa9a49a), 0, -0.1, 0); antler.add(skull);
  for (const sx of [-1, 1]) {
    let p = new THREE.Vector3(sx * 0.08, 0.02, 0);
    for (let i = 0; i < 4; i++) {
      const q = p.clone().add(new THREE.Vector3(sx * 0.17, 0.17 - i * 0.02, 0.02));
      const seg = cyl(0.016, 0.026, p.distanceTo(q), std(0x8f8a80), 0, 0, 0, 8);
      seg.position.copy(p).lerp(q, 0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize());
      antler.add(seg);
      const tine = cyl(0.008, 0.016, 0.22, std(0x8f8a80), q.x, q.y + 0.1, 0.02, 8);
      tine.rotation.z = sx * -0.35; antler.add(tine);
      p = q;
    }
  }
  const door = new THREE.Group(); door.position.set(2.5, 0, -2.96); R.add(door);
  const doorSlab = box(1.18, 2.62, 0.1, std(0x413c36), 0, 1.31, 0); door.add(doorSlab);
  door.add(box(1.34, 2.78, 0.07, WOOD_D, 0, 1.36, -0.03));
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.04),
    new THREE.MeshStandardMaterial({ map: TX.doorTilesTex(), roughness: 0.85 }));
  tiles.position.set(0, 1.72, 0.06); door.add(tiles);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), METAL);
  knob.position.set(-0.44, 1.12, 0.1); door.add(knob);
  const doorHand = handSprite(HAND_W, 0.4, 0.92); doorHand.position.set(2.12, 1.18, -2.82); R.add(doorHand);
  const doorChip = chipSprite('+7°'); doorChip.position.set(1.62, 2.5, -2.8); R.add(doorChip);
  const doorGlow = glowSprite(0.9, 0.4); doorGlow.position.set(2.15, 1.2, -2.7); R.add(doorGlow);
  reg(doorSlab, 'The door', '+7°', 'Wood, +7° — locked from the other side. Their palm, still on it.',
    [doorGlow.material, doorChip.material]);

  // ---- chest with the lantern inside ----
  const chest = new THREE.Group(); chest.position.set(-3.15, 0, 1.55); chest.rotation.y = 0.55; R.add(chest);
  chest.add(box(1.25, 0.62, 0.78, WOOD_D, 0, 0.31, 0));
  chest.add(box(1.13, 0.08, 0.66, std(0x1e1a16, 1), 0, 0.6, 0));
  chest.add(box(1.33, 0.09, 0.1, WOOD, 0, 0.64, 0.4));
  chest.add(box(0.1, 0.09, 0.86, WOOD, -0.62, 0.64, 0));
  chest.add(box(0.1, 0.09, 0.86, WOOD, 0.62, 0.64, 0));
  const lid = box(1.25, 0.34, 0.78, WOOD_D, 0, 0.17, -0.39);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.68, -0.39);
  lid.position.set(0, 0.17, 0.39); lidPivot.add(lid); lidPivot.rotation.x = -2.05; chest.add(lidPivot);
  chest.add(box(0.2, 0.26, 0.06, METAL, 0, 0.5, 0.42));
  const lantern = new THREE.Group(); lantern.position.set(0.2, 0.58, 0.02); chest.add(lantern);
  lantern.add(box(0.3, 0.06, 0.3, METAL, 0, 0, 0), box(0.3, 0.06, 0.3, METAL, 0, 0.42, 0));
  const lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.36, 14),
    new THREE.MeshBasicMaterial({ color: 0xffa63e }));
  lampGlass.position.y = 0.21; lantern.add(lampGlass);
  const chestGlow = glowSprite(1.1, 0.6); chestGlow.position.set(-3.0, 0.95, 1.6); R.add(chestGlow);
  const chestHand = handSprite(HAND_W, 0.38, 0.9); chestHand.position.set(-3.5, 0.52, 2.08); R.add(chestHand);
  reg(chest.children[0], 'The chest', '+9°', 'The lantern inside is +9°. They packed in the dark, by its light.',
    [chestGlow.material]);

  // ---- rug, round table, jug, chair ----
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40),
    new THREE.MeshStandardMaterial({ map: TX.rugTex(), transparent: true, roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.05, 0.055, 0.95); rug.receiveShadow = true; R.add(rug);
  const table = new THREE.Group(); table.position.set(0.15, 0, 0.85); R.add(table);
  const tableTop = cyl(0.64, 0.64, 0.06, WOOD, 0, 0.8, 0, 32); table.add(tableTop);
  table.add(cyl(0.07, 0.1, 0.74, WOOD_D, 0, 0.4, 0));
  table.add(cyl(0.34, 0.4, 0.06, WOOD_D, 0, 0.05, 0, 24));
  const jug = new THREE.Group(); jug.position.set(0.12, 0.83, 0.05); table.add(jug);
  const jugBody = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), std(0x9aa0a4, 0.45));
  jugBody.scale.y = 1.12; jugBody.position.y = 0.16; jugBody.castShadow = true; jug.add(jugBody);
  jug.add(cyl(0.075, 0.1, 0.14, std(0x9aa0a4, 0.45), 0, 0.38, 0));
  const jugGlow = glowSprite(0.95, 0.75); jugGlow.position.set(0.28, 1.05, 0.9); R.add(jugGlow);
  const tableChip = chipSprite('+8°'); tableChip.position.set(0.18, 1.52, 0.85); R.add(tableChip);
  const tableHand = handSprite(HAND_O, 0.34); tableHand.position.set(-0.18, 0.95, 1.18); R.add(tableHand);
  reg(tableTop, 'The table', '+8°', 'The jug is +32°, wet hand, 6 minutes. The table itself, +8°.',
    [jugGlow.material, tableChip.material, tableHand.material]);

  const chair = new THREE.Group(); chair.position.set(-0.95, 0, 1.3); chair.rotation.y = 0.7; R.add(chair);
  chair.add(box(0.52, 0.06, 0.5, WOOD, 0, 0.52, 0));
  for (const [x, z] of [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.21], [0.22, 0.21]])
    chair.add(box(0.055, 0.52, 0.055, WOOD_D, x, 0.26, z));
  chair.add(box(0.52, 0.62, 0.055, WOOD, 0, 0.92, -0.24));
  chair.add(box(0.4, 0.34, 0.03, FABRIC, 0, 0.92, -0.2));
  const chairGlow = glowSprite(0.8, 0.6); chairGlow.position.set(-0.95, 0.68, 1.3); R.add(chairGlow);
  const chairChip = chipSprite('+7°'); chairChip.position.set(-0.98, 1.28, 1.32); R.add(chairChip);
  reg(chair.children[0], 'The chair', '+7°', 'Wood, +7° — but whose? The maid sat here too. Careful.',
    [chairGlow.material, chairChip.material]);

  // ---- keypad stand ----
  const stand = new THREE.Group(); stand.position.set(2.82, 0, 1.42); stand.scale.setScalar(1.16); stand.rotation.y = -0.42; R.add(stand);
  stand.add(box(0.72, 0.1, 0.62, METAL, 0, 0.05, 0));
  const post = box(0.16, 0.95, 0.16, METAL, 0, 0.55, -0.08); post.rotation.x = 0.18; stand.add(post);
  const pad = new THREE.Group(); pad.position.set(0, 1.18, 0.02); pad.rotation.x = -0.42; stand.add(pad);
  pad.add(box(0.78, 1.02, 0.09, std(0x1b1b1f, 0.6), 0, 0, 0));
  const padFace = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.9),
    new THREE.MeshBasicMaterial({ map: TX.keypadTex() }));
  padFace.position.z = 0.05; pad.add(padFace);
  const padHand = handSprite(HAND_W, 0.34, 0.92); padHand.position.set(2.72, 1.62, 1.28); R.add(padHand);
  const padGlow = glowSprite(1.0, 0.5); padGlow.position.set(2.95, 1.2, 1.45); R.add(padGlow);
  reg(pad.children[0], 'The keypad', '+27°', 'Four keys warm: 5, 2, 4, 0. Coolest first. (Frame II)',
    [padGlow.material]);

  // ---- footprint trail: door → stove → table → chest, branch to bed ----
  const trailPts = [
    [2.25, -2.15], [1.75, -1.55], [1.25, -0.95], [0.85, -0.35], [0.55, 0.25],
    [0.05, 0.55], [-0.55, 0.85], [-1.2, 1.1], [-1.9, 1.3], [-2.55, 1.45],
  ];
  const prints = [];
  trailPts.forEach(([x, z], i) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.4),
      new THREE.MeshBasicMaterial({ map: FOOT, transparent: true, opacity: 0.98 - i * 0.04,
        blending: THREE.AdditiveBlending, depthWrite: false }));
    const nxt = trailPts[Math.min(i + 1, trailPts.length - 1)];
    const prv = trailPts[Math.max(i - 1, 0)];
    p.rotation.set(-Math.PI / 2, 0, Math.atan2(nxt[0] - prv[0], nxt[1] - prv[1]) + Math.PI);
    const side = i % 2 ? 0.13 : -0.13;
    p.position.set(x + side, 0.065, z);
    R.add(p); prints.push(p);
    const g = glowSprite(0.55, 0.45); g.position.set(x + side, 0.14, z); R.add(g); prints.push(g);
  });
  // fainter branch toward the bed
  [[-0.4, -0.6], [-1.3, -0.85], [-2.2, -1.0]].forEach(([x, z], i) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.32),
      new THREE.MeshBasicMaterial({ map: FOOT, transparent: true, opacity: 0.4,
        blending: THREE.AdditiveBlending, depthWrite: false }));
    p.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.2);
    p.position.set(x, 0.065, z + (i % 2 ? 0.13 : -0.13)); R.add(p); prints.push(p);
  });

  // dust motes in the stove light
  const dustGeo = new THREE.BufferGeometry();
  const dp = [];
  for (let i = 0; i < 130; i++) dp.push((Math.random() - .5) * 7, Math.random() * 3, (Math.random() - .5) * 5);
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffc490, size: 0.02, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false }));
  R.add(dust);

  const chips = [bedChip, plateChip, doorChip, chairChip, tableChip];
  function setVariant(i) { // board thumbnails: same room, another night
    const dx = ((i * 37) % 5 - 2) * 1.25;
    camera.position.set(dx, 5.7 + (i % 3) * 0.5, 8.7 - (i % 2) * 0.7);
    camera.lookAt(dx * 0.35, 0.65, -0.65);
    stoveLight.intensity = 6 + (i * 53) % 12;
    lanternLight.intensity = 1.5 + (i * 29) % 5;
    table.position.x = 0.15 + ((i * 43) % 5 - 2) * 0.4;
    rug.position.x = table.position.x - 0.1;
    bed.position.z = -1.15 + ((i * 23) % 3 - 1) * 0.35;
    chips.forEach(c => c.visible = false);
    prints.forEach((p, k) => p.visible = (k + i) % 4 !== 0);
    chest.rotation.y = 0.55 + ((i * 41) % 5 - 2) * 0.22;
    chair.rotation.y = 0.7 + ((i * 31) % 5 - 2) * 0.3;
    stand.position.x = 2.82 - (i % 3) * 0.4;
  }
  function resetView() {
    camera.position.set(0, 5.7, 8.7); camera.lookAt(0, 0.65, -0.65);
    stoveLight.intensity = 11; lanternLight.intensity = 3.2;
    chips.forEach(c => c.visible = true);
    prints.forEach(p => p.visible = true);
  }
  return { scene, camera, hotspots, setVariant, resetView, stoveLight, dust };
}
