// scene-kit.js — shared low-poly building blocks for every hall system:
// canvas textures, flat-shaded materials, boxes, tubes, and the one-line
// paper tag sprite (v6 declutter: no two-line labels anywhere in 3D).
import * as THREE from "../vendor/three.module.min.js";

export const RX = 4.55, RZ = 2.45, BELT_Y = 0.92;
export const ovalPoint = t => new THREE.Vector3(RX * Math.cos(t), BELT_Y, RZ * Math.sin(t));

export function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
export const mat = (color, rough = 0.65, metal = 0.15) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true });

export function box(w, h, d, color, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    opts.material || mat(color, opts.rough ?? 0.65, opts.metal ?? 0.15));
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = opts.shadow !== false; m.receiveShadow = true;
  return m;
}
export function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opts.seg || 20),
    opts.material || mat(color, opts.rough ?? 0.5, opts.metal ?? 0.35));
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function tubeBetween(a, b, r, color, rough = 0.4, metal = 0.8) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), mat(color, rough, metal));
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// One line, big: a cream luggage tag tied to the object it names.
export function tagSprite(text, scale = 1.1) {
  const tex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = "#f3e8cf"; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 24); g.fill();
    g.fillStyle = "#c23b2e"; g.fillRect(6, 6, 46, h - 12);
    g.fillStyle = "#16222e"; g.beginPath(); g.arc(29, h / 2, 13, 0, 7); g.fill();
    g.strokeStyle = "#8a7a55"; g.lineWidth = 5; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 24); g.stroke();
    g.fillStyle = "#1c2733"; g.font = "900 62px Arial"; g.textBaseline = "middle";
    g.fillText(text, 72, h / 2 + 2);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(scale, scale * 0.25, 1);
  return s;
}
