// locks-props.js — the three physical locks as objects in the room:
// padlock on the steel case, keypad on Locker 7, dial on the weighing
// scale. Each is big enough to read at contact-sheet size, one tag each.
import * as THREE from "../vendor/three.module.min.js";
import { box, cyl, canvasTex, mat, tagSprite } from "./scene-kit.js";

export function buildPadlockCase(scene, def, makeSuitcase) {
  const g = makeSuitcase(def, 1.32, 0.95, 0.46);
  const lock = new THREE.Group(); lock.position.set(0, 0.02, 0.3); g.add(lock);
  lock.add(box(0.46, 0.5, 0.16, 0xc9973f, 0, -0.08, 0, { metal: 0.85, rough: 0.28 }));
  lock.add(box(0.5, 0.1, 0.18, 0x8a6420, 0, 0.14, 0, { metal: 0.85, rough: 0.3 }));
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 24, Math.PI), mat(0xd6dde3, 0.25, 0.9));
  shackle.position.y = 0.18; shackle.castShadow = true; lock.add(shackle);
  lock.add(cyl(0.055, 0.055, 0.05, 0x14181c, 0, -0.02, 0.09, { rx: Math.PI / 2, rough: 0.6 }));
  lock.add(box(0.05, 0.13, 0.05, 0x14181c, 0, -0.14, 0.09));
  const label = tagSprite("1 · PADLOCK", 1.05);
  label.position.set(0.1, 0.88, 0.45); g.add(label);
  scene.add(g);
  return g;
}

export function buildLocker(scene) {
  const g = new THREE.Group(); g.position.set(3.95, 0, -2.1); g.rotation.y = -0.3; g.scale.setScalar(1.28); scene.add(g);
  g.add(box(1.35, 2.7, 0.55, 0x2a5a63, 0, 1.35, 0, { rough: 0.45, metal: 0.5 }));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const door = box(0.58, 0.8, 0.05, r === 1 && c === 0 ? 0x35707c : 0x2f646e,
      -0.32 + c * 0.64, 2.22 - r * 0.87, 0.3, { rough: 0.4, metal: 0.55 });
    g.add(door);
    g.add(box(0.3, 0.05, 0.03, 0x16222e, door.position.x, door.position.y + 0.22, 0.34));
    g.add(cyl(0.035, 0.035, 0.06, 0xd6dde3, door.position.x + 0.2, door.position.y, 0.34, { rx: Math.PI / 2, metal: 0.9 }));
  }
  // keypad panel proud of locker 7: screen shows the two digits you have
  // earned so far and a question mark for the one still under the flap
  const pad = new THREE.Group(); pad.position.set(-0.32, 1.32, 0.46); pad.rotation.x = -0.1; pad.scale.setScalar(1.38); g.add(pad);
  pad.add(box(0.52, 0.78, 0.09, 0x141c24, 0, 0, 0, { rough: 0.35, metal: 0.6 }));
  const screenTex = canvasTex(256, 110, (c, w, h) => {
    c.fillStyle = "#0d2b26"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#5ff2c8"; c.font = "900 62px monospace"; c.textAlign = "center";
    c.fillText("4-1-?", w / 2, 76);
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18),
    new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.9 }));
  screen.position.set(0, 0.24, 0.055); pad.add(screen);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const lit = (r === 1 && c === 0) || (r === 0 && c === 0);
    pad.add(box(0.12, 0.1, 0.04, lit ? 0xf2b33d : 0x39434c,
      -0.15 + c * 0.15, 0.02 - r * 0.14, 0.055,
      { material: new THREE.MeshStandardMaterial({ color: lit ? 0xf2b33d : 0x39434c, emissive: lit ? 0xa86e00 : 0x0a141c, roughness: 0.4 }) }));
  }
  const label = tagSprite("2 · KEYPAD", 1.05);
  label.position.set(-0.15, 3.02, 0.5); g.add(label);
  return g;
}

export function buildScale(scene, makeSuitcase) {
  const g = new THREE.Group(); g.position.set(-2.55, 0, 3.72); g.rotation.y = 0.34; g.scale.setScalar(1.14); scene.add(g);
  g.add(box(1.25, 0.16, 1.0, 0x39434c, 0, 0.08, 0, { metal: 0.7, rough: 0.35 }));
  g.add(box(1.05, 0.05, 0.8, 0x9aa4ad, 0, 0.19, 0, { metal: 0.85, rough: 0.25 }));
  g.add(cyl(0.07, 0.09, 1.5, 0x39434c, -0.42, 0.9, -0.25, { metal: 0.7 }));
  // the dial: a real round face, needle straining at 23, red past it
  const dialTex = canvasTex(512, 512, (c) => {
    c.fillStyle = "#f3e8cf"; c.beginPath(); c.arc(256, 256, 248, 0, 7); c.fill();
    c.strokeStyle = "#1c2733"; c.lineWidth = 14; c.beginPath(); c.arc(256, 256, 240, 0, 7); c.stroke();
    for (let kg = 0; kg <= 32; kg += 2) {
      const a = Math.PI * 0.75 + (kg / 32) * Math.PI * 1.5;
      const r1 = kg % 8 === 0 ? 178 : 200;
      c.strokeStyle = kg >= 24 ? "#c23b2e" : "#1c2733"; c.lineWidth = kg % 8 === 0 ? 10 : 5;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
      c.lineTo(256 + Math.cos(a) * 228, 256 + Math.sin(a) * 228); c.stroke();
      if (kg % 8 === 0 || kg === 24) {
        c.fillStyle = kg >= 24 ? "#c23b2e" : "#1c2733"; c.font = "900 52px Arial"; c.textAlign = "center";
        c.fillText(String(kg), 256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140 + 18);
      }
    }
    const a23 = Math.PI * 0.75 + (23 / 32) * Math.PI * 1.5;
    c.strokeStyle = "#c23b2e"; c.lineWidth = 16; c.beginPath();
    c.moveTo(256, 256); c.lineTo(256 + Math.cos(a23) * 205, 256 + Math.sin(a23) * 205); c.stroke();
    c.fillStyle = "#1c2733"; c.beginPath(); c.arc(256, 256, 30, 0, 7); c.fill();
    c.font = "900 44px Arial"; c.textAlign = "center"; c.fillText("kg", 256, 392);
  });
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 40),
    [mat(0x39434c, 0.35, 0.7),
     new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.5 }),
     mat(0x39434c, 0.35, 0.7)]);
  dial.rotation.x = Math.PI / 2 - 0.18; dial.position.set(-0.42, 1.95, -0.18);
  dial.castShadow = true; g.add(dial);
  const onScale = makeSuitcase({ color: 0x23272c }, 0.8, 0.58, 0.3);
  onScale.position.set(0.12, 0.55, 0.05); onScale.rotation.y = -0.15; g.add(onScale);
  const label = tagSprite("3 · DIAL 23", 1.05);
  label.position.set(0.42, 2.72, 0.3); g.add(label);
  return g;
}
