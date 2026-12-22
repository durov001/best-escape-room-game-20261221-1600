// gate.js — the claim gate: the exit of the room, in the back wall where
// the cover can see it. Double doors chained by three lock lights (keypad /
// padlock / dial); open all three and the doors swing into lit air beyond.
import * as THREE from "../vendor/three.module.min.js";
import { box, cyl, canvasTex, mat } from "./scene-kit.js";

export function buildClaimGate(scene) {
  const g = new THREE.Group();
  g.position.set(-3.88, 0, -7.25);
  scene.add(g);

  // amber frame proud of the wall, dark reveal inside it
  g.add(box(3.1, 3.85, 0.35, 0x2a3d47, 0, 1.92, 0, { rough: 0.5, metal: 0.5 }));
  g.add(box(2.7, 3.5, 0.2, 0x05090e, 0, 1.75, 0.12, { material: new THREE.MeshBasicMaterial({ color: 0x0a1210 }) }));
  for (const sx of [-1.48, 1.48])
    g.add(box(0.16, 3.85, 0.42, 0xf2b33d, sx, 1.92, 0.06, { rough: 0.4, metal: 0.5 }));
  g.add(box(3.12, 0.16, 0.42, 0xf2b33d, 0, 3.88, 0.06, { rough: 0.4, metal: 0.5 }));

  // EXIT sign over the doors — the one word that says "escape"
  const signTex = canvasTex(1024, 200, (c, w, h) => {
    c.fillStyle = "#0d2b26"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#5ff2c8"; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = "#5ff2c8"; c.font = "900 78px Arial"; c.textAlign = "center";
    c.fillText("EXIT · CLAIM GATE", w / 2, 138);
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.64, 0.12),
    [mat(0x0d2b26), mat(0x0d2b26), mat(0x0d2b26), mat(0x0d2b26),
     new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.85 }),
     mat(0x0d2b26)]);
  sign.position.set(0, 4.08, 0.15); sign.scale.set(0.92, 0.82, 1); g.add(sign);

  // double doors on hinges, portholes, push bars
  const doors = [];
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(side * 1.32, 0, 0.28);
    const door = box(1.28, 3.42, 0.12, 0x3d5a6b, -side * 0.64, 1.71, 0, { rough: 0.42, metal: 0.55 });
    hinge.add(door);
    const port = box(0.34, 0.52, 0.06, 0xffd98f, -side * 0.64, 2.62, 0.08,
      { material: new THREE.MeshStandardMaterial({ color: 0xffd98f, emissive: 0xa86e00, emissiveIntensity: 0.75, roughness: 0.3 }) });
    hinge.add(port);
    hinge.add(cyl(0.045, 0.045, 0.95, 0xb9c2ca, -side * 0.64, 1.32, 0.16, { rz: Math.PI / 2, metal: 0.85 }));
    hinge.add(box(1.1, 0.5, 0.04, 0x244e57, -side * 0.64, 0.45, 0.08, { rough: 0.6 }));
    g.add(hinge); doors.push({ hinge, side });
  }
  // the chain: a bar across both doors, three lock lights on it
  const chain = new THREE.Group(); chain.position.set(0, 1.92, 0.5); g.add(chain);
  chain.add(box(2.6, 0.14, 0.1, 0x39434c, 0, 0, 0, { metal: 0.8, rough: 0.3 }));
  const lights = [];
  for (let i = 0; i < 3; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xe4573d, emissive: 0xc23b2e, emissiveIntensity: 1.6 }));
    lamp.position.set(-0.7 + i * 0.7, 0.22, 0.02); chain.add(lamp); lights.push(lamp);
  }
  const glow = new THREE.PointLight(0x5ff2c8, 6, 7, 1.8);
  glow.position.set(0, 2.6, 1.2); g.add(glow);
  // light spill + chevrons on the floor leading out
  const spill = box(2.6, 0.015, 2.6, 0x5ff2c8, 0, 0.015, 1.7,
    { material: new THREE.MeshStandardMaterial({ color: 0x1d4a3a, emissive: 0x1d6b52, emissiveIntensity: 0.55, roughness: 0.8 }), shadow: false });
  g.add(spill);

  function setOpen(open, locksDone = 0) {
    for (const { hinge, side } of doors) hinge.rotation.y = open ? side * 1.85 : 0;
    chain.visible = !open;
    glow.intensity = open ? 30 : 6;
    lights.forEach((lamp, i) => {
      const done = open || i < locksDone;
      lamp.material.color.set(done ? 0x5ff2c8 : 0xe4573d);
      lamp.material.emissive.set(done ? 0x2a9d7a : 0xc23b2e);
    });
  }
  setOpen(false, 0);
  return { group: g, setOpen };
}
