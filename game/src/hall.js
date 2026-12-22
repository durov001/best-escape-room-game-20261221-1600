// hall.js — the baggage hall itself: floor, back wall, night windows,
// columns, ceiling strips, seat rows, queue barriers, and the lighting
// rig. The room the escape happens in, readable in one frame.
import * as THREE from "../vendor/three.module.min.js";
import { box, cyl, canvasTex, mat } from "./scene-kit.js";

export function buildLighting(scene) {
  scene.fog = new THREE.Fog(0x0b141d, 17, 36);
  scene.background = new THREE.Color(0x0b141d);
  scene.add(new THREE.HemisphereLight(0xa8cadd, 0x2a1f14, 1.3));
  const key = new THREE.DirectionalLight(0xffc978, 3.4);
  key.position.set(-6, 10, 7); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -11; key.shadow.camera.right = 11;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6fb7d9, 1.25); rim.position.set(8, 5, -6); scene.add(rim);
  for (const x of [-3.4, 0, 3.4]) {
    const p = new THREE.PointLight(0xffb45e, 34, 14, 1.8); p.position.set(x, 5.6, 1.6); scene.add(p);
  }
}

export function buildHallShell(scene, makeSuitcase) {
  const floorTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = "#18242f"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#0e161e"; c.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke();
      c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke();
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(7, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 20),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.32, metalness: 0.25 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // back + side walls: one enclosed room, corners visible in frame
  scene.add(box(30, 9, 0.4, 0x1a2a36, 0, 4.5, -7.6, { rough: 0.9, shadow: false }));
  scene.add(box(0.4, 9, 20, 0x16242f, -9.4, 4.5, 0, { rough: 0.9, shadow: false }));
  scene.add(box(0.4, 9, 20, 0x16242f, 9.4, 4.5, 0, { rough: 0.9, shadow: false }));
  for (let i = -3; i <= 3; i++) {
    const win = box(2.6, 2.0, 0.08, 0x0d2036, i * 3.6, 6.3, -7.35,
      { material: new THREE.MeshStandardMaterial({ color: 0x12314f, emissive: 0x1d4a73, emissiveIntensity: 0.7, roughness: 0.2 }) });
    scene.add(win);
    scene.add(box(0.55, 9, 0.55, 0x24404a, i * 3.6 + 1.8, 4.5, -7.2, { rough: 0.7 }));
  }
  // ceiling light strips
  for (let i = -2; i <= 2; i++) {
    scene.add(box(4.6, 0.07, 0.34, 0xffe2ae, i * 4.4, 6.9, -1.5,
      { material: new THREE.MeshStandardMaterial({ color: 0xffe2ae, emissive: 0xffc978, emissiveIntensity: 1.6 }) }));
  }
  // seat rows against the back wall, queue barriers at the edges
  for (const sx of [-6.9, 7.0]) for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
    const seat = box(0.62, 0.09, 0.55, 0x2a5a63, sx + (i - 2) * 0.68, 0.55, -5.4 + r * 1.1, { rough: 0.6 });
    scene.add(seat);
    scene.add(box(0.62, 0.6, 0.08, 0x244e57, seat.position.x, 0.92, seat.position.z - 0.28, { rx: -0.16, rough: 0.6 }));
  }
  for (const [x, z, ry] of [[-6.4, 0.8, 0.4], [6.6, 3.2, -0.4]]) {
    scene.add(cyl(0.05, 0.16, 0.95, 0xb9c2ca, x, 0.48, z, { metal: 0.85 }));
    scene.add(box(0.04, 0.14, 1.9, 0x24404a, x, 0.82, z + 0.95, { ry, rough: 0.85 }));
  }
  // unclaimed stack, far left: density without labels
  [0xd9a441, 0x2a7f7a, 0x6b7a3a].forEach((col, i) => {
    const c = makeSuitcase({ color: col }, 0.85, 0.6, 0.32);
    c.position.set(-6.3 + (i % 2) * 0.15, 0.38 + i * 0.66, -3.1); c.rotation.y = 0.3 + i * 0.12;
    scene.add(c);
  });
  // amber guide lines on the floor, leading to the belt and the gate
  for (const gx of [-2.2, 2.2]) {
    scene.add(box(0.09, 0.012, 3.4, 0xf2b33d, gx, 0.012, 4.6,
      { material: new THREE.MeshStandardMaterial({ color: 0xf2b33d, emissive: 0x6e4a00, roughness: 0.6 }), shadow: false }));
  }
}
