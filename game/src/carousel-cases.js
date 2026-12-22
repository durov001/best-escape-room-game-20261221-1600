// carousel-cases.js — the oval belt, its nine suitcases, the chute at the
// far end, and the clue: a giant priority tag flipped half over, its last
// digit still under a folded flap. You only read it by wedging the belt
// long enough for the flap to fall open — and that is what costs a case.
import * as THREE from "../vendor/three.module.min.js";
import { RX, RZ, BELT_Y, ovalPoint, box, cyl, canvasTex, mat } from "./scene-kit.js";

export function makeSuitcase(def, w = 0.95, h = 0.68, d = 0.34) {
  const g = new THREE.Group();
  g.add(box(w, h, d, def.color, 0, 0, 0, { rough: 0.55, metal: 0.05 }));
  const dark = new THREE.Color(def.color).multiplyScalar(0.62).getHex();
  for (const sx of [-w * 0.28, w * 0.28]) g.add(box(0.09, h + 0.02, d + 0.03, dark, sx, 0, 0, { rough: 0.7 }));
  for (const sy of [-h * 0.3, 0, h * 0.3]) g.add(box(w + 0.015, 0.035, d + 0.015, dark, 0, sy, 0, { rough: 0.8 }));
  for (const sx of [-w / 2 + 0.05, w / 2 - 0.05]) for (const sy of [-h / 2 + 0.05, h / 2 - 0.05])
    g.add(box(0.11, 0.11, d + 0.04, 0x1c2126, sx, sy, 0, { rough: 0.4, metal: 0.5 }));
  g.add(cyl(0.022, 0.022, 0.34, 0xb9c2ca, -0.16, h / 2 + 0.15, 0, { metal: 0.8, rough: 0.3 }));
  g.add(cyl(0.022, 0.022, 0.34, 0xb9c2ca, 0.16, h / 2 + 0.15, 0, { metal: 0.8, rough: 0.3 }));
  g.add(box(0.44, 0.06, 0.09, 0x1c2126, 0, h / 2 + 0.33, 0, { rough: 0.5 }));
  for (const sx of [-w * 0.36, w * 0.36])
    g.add(cyl(0.07, 0.07, 0.05, 0x14181c, sx, -h / 2 - 0.05, 0, { rz: Math.PI / 2, rough: 0.9 }));
  g.userData.def = def;
  return g;
}

export function buildCarousel(scene) {
  const group = new THREE.Group(); scene.add(group);
  for (let i = 0; i < 72; i++) { // faceted skirt panels around the oval
    const t = (i / 72) * Math.PI * 2;
    const px = (RX + 0.58) * Math.cos(t), pz = (RZ + 0.58) * Math.sin(t);
    const panel = box(0.62, BELT_Y - 0.04, 0.1, i % 2 ? 0x2a6a72 : 0x256068, px, (BELT_Y - 0.04) / 2, pz, { rough: 0.42, metal: 0.55 });
    panel.rotation.y = -t + Math.PI / 2;
    group.add(panel);
    if (i % 2 === 0) {
      const lip = box(0.62, 0.09, 0.16, 0xf2b33d, px, BELT_Y + 0.02, pz, { rough: 0.45, metal: 0.4 });
      lip.rotation.y = panel.rotation.y;
      group.add(lip);
    }
  }
  const slats = [];
  const slatGeo = new THREE.BoxGeometry(0.52, 0.07, 1.18);
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2, p = ovalPoint(t);
    const s = new THREE.Mesh(slatGeo, mat(i % 2 ? 0x55626e : 0x65737f, 0.38, 0.7));
    s.position.set(p.x, BELT_Y + 0.02, p.z);
    s.rotation.y = -Math.atan2(RZ * Math.cos(t), -RX * Math.sin(t)) + Math.PI / 2;
    s.castShadow = s.receiveShadow = true; group.add(s); slats.push(s);
    if (i % 8 === 0) { // amber marker so motion / reversal reads
      const m = box(0.1, 0.09, 1.2, 0xf2b33d, p.x, BELT_Y + 0.03, p.z,
        { material: new THREE.MeshStandardMaterial({ color: 0xf2b33d, emissive: 0x8a5a00, roughness: 0.5 }) });
      m.rotation.y = s.rotation.y; group.add(m);
    }
  }
  // central island + BELT 7 totem (two lines only — v6 declutter)
  const island = cyl(1, 1.08, 0.42, 0x1d3540, 0, 0.21, 0, { seg: 48, rough: 0.65, metal: 0.3 });
  island.scale.set(RX - 0.85, 1, RZ - 0.85); group.add(island);
  const signTex = canvasTex(1024, 380, (g, w, h) => {
    g.fillStyle = "#101c26"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#f2b33d"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = "#f2b33d"; g.font = "900 200px Arial"; g.textAlign = "center";
    g.fillText("BELT 7", w / 2, 225);
    g.fillStyle = "#e4573d"; g.font = "900 64px Arial";
    g.fillText("◀ REVERSED", w / 2, 332);
  });
  const totem = new THREE.Group(); totem.position.set(0.35, 0.5, -0.4); group.add(totem);
  totem.add(cyl(0.09, 0.11, 2.5, 0x39434c, -1.15, 1.25, 0, { metal: 0.7 }));
  totem.add(cyl(0.09, 0.11, 2.5, 0x39434c, 1.15, 1.25, 0, { metal: 0.7 }));
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.12, 0.12),
    [mat(0x101c26), mat(0x101c26), mat(0x101c26), mat(0x101c26),
     new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.55, roughness: 0.6 }),
     mat(0x101c26)]);
  board.position.y = 2.5; board.castShadow = true; totem.add(board);
  // island dressing: unclaimed stack + planters, no labels
  const stack = makeSuitcase({ color: 0x2e5fa3 }, 0.8, 0.56, 0.3);
  stack.position.set(-1.7, 0.72, -0.55); stack.rotation.y = 0.4; group.add(stack);
  const stack2 = makeSuitcase({ color: 0xd9a441 }, 0.7, 0.5, 0.28);
  stack2.position.set(-1.62, 1.26, -0.5); stack2.rotation.y = 0.18; group.add(stack2);
  for (const px of [2.3, 2.85]) {
    group.add(cyl(0.3, 0.36, 0.5, 0x39434c, px, 0.67, -0.75, { metal: 0.5 }));
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), mat(0x2e6b46, 0.9, 0));
    bush.position.set(px, 1.22, -0.75); bush.castShadow = true; group.add(bush);
  }
  return { group, slats };
}

export function buildChute(scene) {
  const g = new THREE.Group(); g.position.set(5.1, 0, -3.1); g.rotation.y = -0.55; scene.add(g);
  const hazard = canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = "#f2b33d"; c.fillRect(0, 0, w, h); c.fillStyle = "#14181c";
    for (let x = -h; x < w; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, 0); c.lineTo(x + 64, 0); c.lineTo(x + 32, h); c.fill(); }
  });
  hazard.wrapS = THREE.RepeatWrapping; hazard.repeat.x = 3;
  g.add(box(2.0, 2.3, 1.5, 0x232c34, 0, 1.15, -0.5, { rough: 0.5, metal: 0.5 }));
  g.add(box(1.55, 1.5, 0.1, 0x05070a, 0, 1.05, 0.28, { material: new THREE.MeshBasicMaterial({ color: 0x0a0505 }) }));
  const glow = new THREE.PointLight(0xe4573d, 14, 5.5, 1.8); glow.position.set(0, 1.1, 0.9); g.add(glow);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.3, 0.14),
    new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.6 }));
  brow.position.set(0, 2.05, 0.3); g.add(brow);
  g.add(box(0.18, 1.9, 0.18, 0x9aa4ad, -0.92, 0.95, 0.3, { metal: 0.8, rough: 0.3 }));
  g.add(box(0.18, 1.9, 0.18, 0x9aa4ad, 0.92, 0.95, 0.3, { metal: 0.8, rough: 0.3 }));
  g.add(box(1.6, 0.09, 1.7, 0x39434c, 0, 0.42, 0.95, { rx: 0.42, metal: 0.7, rough: 0.35 }));
  return { group: g, glow };
}

// The clue tag: flipped, tilted away, last digit under a folded flap.
// strain 0..0.62 flap shut (you see 4-1-?), strain -> 1 flap falls open.
export function buildClueTag(scene) {
  const tex = canvasTex(640, 420, (c, w, h) => {
    c.fillStyle = "#f3e8cf"; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 34); c.fill();
    c.fillStyle = "#c23b2e"; c.fillRect(8, 8, w - 16, 74);
    c.fillStyle = "#f3e8cf"; c.font = "900 54px Arial"; c.textAlign = "center";
    c.fillText("PRIORITY", w / 2, 64);
    c.fillStyle = "#1c2733"; c.font = "900 215px Arial";
    c.fillText("4-1-7", w / 2, 305);
    c.font = "700 42px Arial"; c.fillStyle = "#5a4a2a";
    c.fillText("READ ME ONCE", w / 2, 380);
    c.fillStyle = "#16222e"; c.beginPath(); c.arc(52, 52, 20, 0, 7); c.fill();
  });
  const group = new THREE.Group(); scene.add(group);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.98),
    new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.85 }));
  tag.castShadow = true; group.add(tag);
  // folded flap over the last digit: cream back of the tag, red stripe, "?"
  const flapTex = canvasTex(220, 420, (c, w, h) => {
    c.fillStyle = "#e9dbba"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#c23b2e"; c.fillRect(0, 0, w, 74);
    c.strokeStyle = "#8a7a55"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#a32c20"; c.font = "900 170px Arial"; c.textAlign = "center";
    c.fillText("?", w / 2, 300);
  });
  const hinge = new THREE.Group(); hinge.position.set(0.24, 0, 0.015); group.add(hinge);
  const flap = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.98),
    new THREE.MeshStandardMaterial({ map: flapTex, side: THREE.DoubleSide, roughness: 0.85 }));
  flap.position.x = 0.26; flap.castShadow = true; hinge.add(flap);
  // strap pinning the flap shut until the belt strains it loose
  const strap = box(0.09, 1.02, 0.02, 0x39434c, 0.3, 0, 0.035, { rough: 0.8 });
  group.add(strap);
  function setStrain(strain) {
    const open = Math.max(0, (strain - 0.62) / 0.38);
    hinge.rotation.y = -open * 2.5;              // flap falls open at full hold
    strap.visible = strain < 0.62;
    group.rotation.z = -0.2 + strain * 0.12;     // tag swings toward you as it opens
    group.rotation.y = 0.42 - strain * 0.34;     // turned away -> facing you
  }
  setStrain(0.55);
  return { group, setStrain };
}

const PLACEMENTS = {
  red:     { t: 2.02, flat: true,  s: 1.35 },
  steel:   { t: 0.98, flat: false, s: 1.0 },
  blue:    { t: -0.5, flat: false, s: 1.22, tip: 0.62 },
  mustard: { t: 2.95, flat: false, s: 0.95 },
  teal:    { t: 3.75, flat: true,  s: 0.95 },
  plum:    { t: 4.55, flat: false, s: 0.9 },
  olive:   { t: 5.35, flat: false, s: 0.95 },
  cream:   { t: 0.55, flat: true,  s: 0.9 },
  black:   { t: 1.55, flat: false, s: 0.92 },
};

export function buildCases(scene, carousel, buildPadlockCase) {
  const caseMeshes = {};
  for (const def of carousel.cases) {
    const pl = PLACEMENTS[def.id]; if (!pl) continue;
    let mesh;
    if (def.id === "steel") mesh = buildPadlockCase(scene, def, makeSuitcase);
    else { mesh = makeSuitcase(def, 0.98 * pl.s, 0.7 * pl.s, 0.36 * pl.s); scene.add(mesh); }
    mesh.userData.placement = pl;
    caseMeshes[def.id] = mesh;
  }
  const clue = buildClueTag(scene);

  function layoutCases(offset = 0, strain = 0) {
    for (const mesh of Object.values(caseMeshes)) {
      const pl = mesh.userData.placement;
      const t = pl.t + offset;
      const p = ovalPoint(t);
      mesh.position.set(p.x, BELT_Y + (pl.flat ? 0.3 : 0.5), p.z);
      mesh.rotation.set(0, -t + Math.PI / 2 + (pl.flat ? 0.12 : 0), 0);
      if (pl.flat) mesh.rotation.x = -Math.PI / 2 + 0.1;
      if (pl.tip) { // blue case leaning off the lip toward the chute
        mesh.position.x += 0.42; mesh.position.y -= 0.1;
        mesh.rotation.z = -pl.tip - strain * 0.22;
        mesh.rotation.y = -0.7;
        if (strain >= 1) { mesh.position.set(4.55, 1.5, 0.9); mesh.rotation.z = -1.2; mesh.rotation.y = -0.5; }
      }
    }
    const red = caseMeshes.red;
    clue.group.position.set(red.position.x - 0.1, red.position.y + 0.85, red.position.z + 0.34);
    clue.setStrain(strain);
  }
  layoutCases(0, 0.55);
  return { caseMeshes, clue, layoutCases };
}
