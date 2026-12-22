import * as THREE from 'three';
import * as TX from './textures.js';

// Frame II: keypad close-up, semi-3D. Four warm keys, coolest first.
export const WARM = { 5: 6, 2: 10, 4: 16, 0: 27 };
export const ORDER = [5, 2, 4, 0]; // coolest → hottest

export function buildKeypad() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a0b);
  const camera = new THREE.PerspectiveCamera(34, 992 / 528, 0.1, 60);
  camera.position.set(0.15, 0.25, 9.2); camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0x93a7ba, 0x1e2022, 0.75));
  const key = new THREE.DirectionalLight(0xd8dee6, 1.6);
  key.position.set(-4, 5, 6); scene.add(key);
  const warmLight = new THREE.PointLight(0xff7018, 9, 8, 2);
  warmLight.position.set(-1.2, -0.4, 3.2); scene.add(warmLight);

  const std = (c, r = 0.92) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  // floorboards running away left, door behind, wainscot right
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 9),
    new THREE.MeshStandardMaterial({ map: TX.floorTex(), roughness: 0.9 }));
  floor.material.map.repeat.set(3, 2); floor.material.map.wrapS = floor.material.map.wrapT = THREE.RepeatWrapping;
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.85, 1.5); scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ map: TX.wallTex(), roughness: 0.95 });
  const backL = new THREE.Mesh(new THREE.BoxGeometry(5.5, 7, 0.2), wallMat);
  backL.position.set(-4.6, 0.4, -2.6); scene.add(backL);
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.6, 0.14), std(0x57504a));
  doorSlab.position.set(-4.35, 0.15, -2.45); scene.add(doorSlab);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.55),
    new THREE.MeshStandardMaterial({ map: TX.doorTilesTex(), roughness: 0.85 }));
  tiles.position.set(-4.35, 1.25, -2.36); scene.add(tiles);
  // light leaking under the door
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.09),
    new THREE.MeshBasicMaterial({ color: 0xffc478 }));
  leak.position.set(-4.35, -2.1, -2.36); scene.add(leak);
  const panelR = new THREE.Mesh(new THREE.BoxGeometry(4.6, 7, 0.2), wallMat);
  panelR.position.set(4.9, 0.4, -1.7); panelR.rotation.y = -0.28; scene.add(panelR);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 0.3), std(0x55525a));
  trim.position.set(4.9, 1.55, -1.62); trim.rotation.y = -0.28; scene.add(trim);

  // footprints crossing the boards toward the door
  const FOOT = TX.footTex(), GLOW = TX.glowTex();
  [[-3.4, 1.9], [-3.85, 0.9], [-4.15, -0.1]].forEach(([x, z], i) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.78),
      new THREE.MeshBasicMaterial({ map: FOOT, transparent: true, opacity: 0.98 - i * 0.15,
        blending: THREE.AdditiveBlending, depthWrite: false }));
    p.rotation.set(-Math.PI / 2, 0, 0.25);
    p.position.set(x + (i % 2 ? 0.22 : 0), -2.83, z); scene.add(p);
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true,
      opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.scale.set(1.25, 1.25, 1); g.position.set(x, -2.5, z); scene.add(g);
  });

  // the pad itself
  const pad = new THREE.Group(); pad.rotation.y = 0.05; scene.add(pad);
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.45, 4.6, 0.42), std(0x141416, 0.6));
  body.castShadow = true; pad.add(body);
  let pressed = [];
  const faceMat = new THREE.MeshBasicMaterial({ map: TX.keypadTex(WARM, pressed) });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.27), faceMat);
  face.position.z = 0.215; pad.add(face);

  // temperature chips pinned to the warm keys (texture coords → plane coords)
  const keyXY = { 2: [1, 0], 4: [0, 1], 5: [1, 1], 0: [1, 3] };
  const chips = {};
  for (const [digit, [c, r]] of Object.entries(keyXY)) {
    const u = (34 + c * 122 + 110) / 420, v = 1 - (122 + r * 106 + 92) / 560;
    const chip = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TX.chipTex(`+${WARM[digit]}°`), transparent: true, depthWrite: false }));
    chip.scale.set(0.78, 0.41, 1);
    chip.position.set((u - 0.5) * 3.2 - 0.08, (v - 0.5) * 4.27 + 0.1, 0.34);
    pad.add(chip); chips[digit] = chip;
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true,
      opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.scale.set(1.05, 1.05, 1);
    g.position.set(((34 + c * 122 + 55) / 420 - 0.5) * 3.2,
      (1 - (122 + r * 106 + 46) / 560 - 0.5) * 4.27, 0.3);
    pad.add(g);
  }

  function refresh() {
    faceMat.map.dispose();
    faceMat.map = TX.keypadTex(WARM, pressed);
    faceMat.needsUpdate = true;
    for (const d of Object.keys(chips)) chips[d].visible = !pressed.includes(Number(d));
  }
  // UV on the face → digit (or 'C' / 'OPEN' / null)
  function keyAt(uv) {
    const px = uv.x * 420, py = (1 - uv.y) * 560;
    const keys = [[1, 2, 3], [4, 5, 6], [7, 8, 9], ['C', 0, 'OPEN']];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = 34 + c * 122, y = 122 + r * 106;
      if (px >= x && px <= x + 110 && py >= y && py <= y + 92) return keys[r][c];
    }
    return null;
  }
  return { scene, camera, face, keyAt, refresh,
    get pressed() { return pressed; }, set pressed(v) { pressed = v; refresh(); } };
}
