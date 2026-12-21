// room-scene.js — builds the one room in a single frame with real Three.js.
// Back wall carries the whole puzzle left to right: cabinet padlock, the
// painting whose five chimneys are the clue in plain sight, the iron safe with
// its keypad, and the only door with a dial and the final keyway. The brass
// key itself is modelled large in the foreground, its five teeth at the exact
// heights of the current profile, so a cut is visible in the scene and not
// only in the panel. Furniture, books, rug, window and clock dress the room
// edge to edge; every clickable lock is named for the raycaster in main.js.

import * as THREE from "three";

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function box(w, h, d, color, x, y, z, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: opts.rough ?? 0.82, metalness: opts.metal ?? 0.05,
    emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.glow ?? 0,
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.rx) m.rotation.x = opts.rx;
  m.castShadow = true; m.receiveShadow = true;
  if (opts.name) m.name = opts.name;
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(m.geometry),
    new THREE.LineBasicMaterial({ color: 0x0a1416, transparent: true, opacity: 0.55 }),
  );
  m.add(edges);
  return m;
}

function cyl(rt, rb, h, color, x, y, z, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: opts.rough ?? 0.6, metalness: opts.metal ?? 0.25,
    emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.glow ?? 0,
  });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 28), mat);
  m.position.set(x, y, z);
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.rx) m.rotation.x = opts.rx;
  m.castShadow = true; m.receiveShadow = true;
  if (opts.name) m.name = opts.name;
  return m;
}

function paintingTexture(profile, clue) {
  return canvasTexture(640, 460, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#e8b96a"); sky.addColorStop(0.55, "#c96f3e"); sky.addColorStop(1, "#5e2f33");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = "#f7e3ae";
    g.beginPath(); g.arc(520, 92, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(70,40,50,.55)";
    g.beginPath(); g.moveTo(0, 330);
    for (let x = 0; x <= w; x += 40) g.lineTo(x, 300 + Math.sin(x / 70) * 26);
    g.lineTo(w, h); g.lineTo(0, h); g.fill();
    // Five chimneys whose heights ARE the starting key profile: the clue.
    const base = 392, step = 108, x0 = 84;
    profile.forEach((height, i) => {
      const ch = 52 + height * 46, x = x0 + i * step;
      g.fillStyle = "#2c1e26"; g.fillRect(x - 30, base - 58, 86, 92);
      g.fillStyle = "#17121c"; g.beginPath();
      g.moveTo(x - 38, base - 58); g.lineTo(x + 13, base - 104); g.lineTo(x + 64, base - 58); g.fill();
      g.fillStyle = "#3d2733"; g.fillRect(x, base - 58 - ch, 26, ch);
      g.fillStyle = "#d4a44a"; g.fillRect(x - 3, base - 66 - ch, 32, 9);
      g.fillStyle = "rgba(247,236,210,.85)";
      for (let s = 0; s < 3; s++) {
        g.beginPath();
        g.arc(x + 13 + s * 12, base - 84 - ch - s * 22, 9 + s * 5, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#ffe9ad"; g.font = "800 44px Georgia";
      g.textAlign = "center"; g.fillText(String(height), x + 13, base + 44);
      g.fillStyle = "#ffd97a"; g.fillRect(x + 4, base - 34, 18, 24);
    });
    g.fillStyle = "rgba(10,20,22,.82)"; g.fillRect(0, h - 34, w, 34);
    g.fillStyle = "#f3e9d2"; g.font = "italic 21px Georgia"; g.textAlign = "center";
    g.fillText(`"${clue}, counted left to right"`, w / 2, h - 10);
  });
}

function keypadTexture(code) {
  return canvasTexture(300, 400, (g, w, h) => {
    g.fillStyle = "#101d20"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#d4a44a"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#0a2e22"; g.fillRect(34, 30, w - 68, 64);
    g.fillStyle = "#7dffb0"; g.font = "800 46px Consolas, monospace"; g.textAlign = "center";
    g.fillText(code, w / 2, 78);
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "·", "0", "↵"];
    keys.forEach((k, i) => {
      const x = 34 + (i % 3) * 80, y = 122 + Math.floor(i / 3) * 66;
      g.fillStyle = "#24555a"; g.fillRect(x, y, 64, 52);
      g.strokeStyle = "#d4a44a"; g.lineWidth = 2; g.strokeRect(x, y, 64, 52);
      g.fillStyle = "#f3e9d2"; g.font = "800 30px Georgia"; g.fillText(k, x + 32, y + 37);
    });
  });
}

function dialTexture(value) {
  return canvasTexture(360, 360, (g, w, h) => {
    g.fillStyle = "#1a2b2e"; g.fillRect(0, 0, w, h);
    g.beginPath(); g.arc(180, 180, 158, 0, Math.PI * 2);
    g.fillStyle = "#e9dcc0"; g.fill();
    g.lineWidth = 10; g.strokeStyle = "#a97c2c"; g.stroke();
    for (let n = 0; n < 20; n++) {
      const a = (n / 20) * Math.PI * 2 - Math.PI / 2;
      const x = 180 + Math.cos(a) * 126, y = 180 + Math.sin(a) * 126;
      g.fillStyle = n === value ? "#8c2f26" : "#24343a";
      g.font = n === value ? "800 34px Georgia" : "700 24px Georgia";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(String(n), x, y);
    }
    const a = (value / 20) * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = "#8c2f26"; g.lineWidth = 9; g.beginPath();
    g.moveTo(180, 180); g.lineTo(180 + Math.cos(a) * 104, 180 + Math.sin(a) * 104); g.stroke();
    g.beginPath(); g.arc(180, 180, 26, 0, Math.PI * 2);
    g.fillStyle = "#a97c2c"; g.fill();
    g.fillStyle = "#24343a"; g.font = "800 30px Georgia";
    g.fillText(String(value), 180, 182);
  });
}

function rugTexture() {
  return canvasTexture(640, 400, (g, w, h) => {
    g.fillStyle = "#5e2320"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#d4a44a"; g.lineWidth = 8; g.strokeRect(18, 18, w - 36, h - 36);
    g.lineWidth = 3; g.strokeRect(44, 44, w - 88, h - 88);
    g.fillStyle = "#8c2f26";
    for (let i = 0; i < 5; i++) {
      const x = 110 + i * 108;
      g.save(); g.translate(x, h / 2); g.rotate(Math.PI / 4);
      g.fillRect(-42, -42, 84, 84); g.restore();
      g.strokeStyle = "#e8bc62"; g.lineWidth = 4;
      g.save(); g.translate(x, h / 2); g.rotate(Math.PI / 4);
      g.strokeRect(-42, -42, 84, 84); g.restore();
    }
  });
}

function bookRow(scene, x, y, z, count, seed) {
  const palette = [0x8c2f26, 0x24555a, 0xa97c2c, 0x3d4a7a, 0x5e3a5e, 0x2e6a4a, 0xb06a28];
  let cx = x;
  for (let i = 0; i < count; i++) {
    const bw = 0.11 + ((i * 37 + seed) % 5) * 0.018;
    const bh = 0.52 + ((i * 53 + seed) % 7) * 0.045;
    const lean = i === count - 1 ? 0.16 : 0;
    scene.add(box(bw, bh, 0.34, palette[(i + seed) % palette.length], cx + bw / 2, y + bh / 2, z, { rz: lean }));
    scene.add(box(bw * 0.7, 0.05, 0.36, 0xd4a44a, cx + bw / 2, y + bh - 0.09, z, { rz: lean, metal: 0.6 }));
    cx += bw + 0.015;
  }
  return cx;
}

export function buildKeyMesh(profile, scale = 1) {
  const key = new THREE.Group();
  key.name = "brass-key";
  const brass = { metal: 0.85, rough: 0.32 };
  const brassMat = { metalness: 0.85, roughness: 0.32 };
  const bow = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.085, 18, 44),
    new THREE.MeshStandardMaterial({ color: 0xd9a83e, ...brassMat }),
  );
  bow.position.set(-1.28, 0, 0);
  key.add(bow);
  const collar = cyl(0.13, 0.13, 0.2, 0xa97c2c, -0.86, 0, 0, { rz: Math.PI / 2, ...brass });
  key.add(collar);
  const shaft = cyl(0.075, 0.075, 1.95, 0xe3b34c, 0.14, 0, 0, { rz: Math.PI / 2, ...brass });
  key.add(shaft);
  key.userData.teeth = [];
  profile.forEach((height, i) => {
    const toothH = 0.16 + height * 0.13;
    const tooth = box(0.17, toothH, 0.11, 0xc9962e, 0.28 + i * 0.27, -0.07 - toothH / 2, 0, brass);
    tooth.name = `tooth-${i + 1}`;
    key.add(tooth);
    key.userData.teeth.push(tooth);
  });
  const tip = box(0.2, 0.3, 0.11, 0xd9a83e, 1.62, -0.16, 0, brass);
  key.add(tip);
  key.scale.setScalar(scale);
  key.traverse((o) => { o.castShadow = true; });
  return key;
}

export function setKeyProfile(key, profile) {
  key.userData.teeth.forEach((tooth, i) => {
    const toothH = 0.16 + profile[i] * 0.13;
    tooth.scale.y = toothH / tooth.geometry.parameters.height;
    tooth.position.y = -0.07 - toothH / 2;
  });
}

export function buildRoomScene(room, profile, dialValue, keypadCode) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07181c);
  scene.fog = new THREE.Fog(0x07181c, 14, 30);

  const wall = room.wall, accent = room.accent;
  // Shell: floor planks, back wall with wainscot, side walls, ceiling beams.
  for (let i = 0; i < 11; i++) {
    scene.add(box(13.4, 0.1, 0.78, i % 2 ? 0x4a3421 : 0x553b26, 0, -0.05, -4.6 + i * 0.8, { rough: 0.95 }));
  }
  scene.add(box(13.4, 6.4, 0.3, wall, 0, 3.2, -5.1, { rough: 0.95 }));
  scene.add(box(13.4, 1.5, 0.36, 0x2c2018, 0, 0.75, -5.05));
  scene.add(box(13.4, 0.14, 0.4, 0xd4a44a, 0, 1.55, -5.02, { metal: 0.5 }));
  for (let i = -3; i <= 3; i++) {
    scene.add(box(0.16, 4.6, 0.1, 0x000000, i * 1.9, 3.9, -4.92, { rough: 1 }));
    scene.children[scene.children.length - 1].material.color.set(wall).multiplyScalar(0.72);
  }
  const leftWall = box(0.3, 6.4, 10.5, wall, -6.6, 3.2, 0, { rough: 0.95 });
  leftWall.material.color.multiplyScalar(0.8);
  scene.add(leftWall);
  const rightWall = box(0.3, 6.4, 10.5, wall, 6.6, 3.2, 0, { rough: 0.95 });
  rightWall.material.color.multiplyScalar(0.68);
  scene.add(rightWall);
  for (let i = 0; i < 4; i++) scene.add(box(13.4, 0.24, 0.34, 0x2c2018, 0, 6.15, -4 + i * 2.6));

  // Rug under the key.
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 3.6),
    new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 0.96 }),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.02, -1.1);
  rug.receiveShadow = true;
  scene.add(rug);

  // LOCK 1 — cabinet with padlock (left).
  const cabinet = new THREE.Group(); cabinet.name = "cabinet";
  cabinet.add(box(1.9, 3.1, 0.85, 0x3d2a1a, 0, 1.55, 0));
  cabinet.add(box(0.82, 2.5, 0.08, 0x4c3520, -0.45, 1.62, 0.46, { name: "cabinet" }));
  cabinet.add(box(0.82, 2.5, 0.08, 0x543a22, 0.45, 1.62, 0.46, { name: "cabinet" }));
  cabinet.add(box(2.05, 0.18, 0.95, 0x2c2018, 0, 3.18, 0));
  const padBody = box(0.52, 0.58, 0.2, 0xc9a13e, 0, 1.78, 0.62, { name: "cabinet", metal: 0.85, rough: 0.35 });
  cabinet.add(padBody);
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.055, 14, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xb9c2c4, metalness: 0.9, roughness: 0.3 }),
  );
  shackle.position.set(0, 2.06, 0.62); shackle.name = "cabinet";
  cabinet.add(shackle);
  cabinet.add(cyl(0.07, 0.07, 0.24, 0x1a1a1a, 0, 1.78, 0.66, { rx: Math.PI / 2, name: "cabinet" }));
  cabinet.position.set(-3.35, 0, -4.35);
  scene.add(cabinet);

  // The clue in plain sight — painting of five chimneys (centre-left).
  const painting = new THREE.Group(); painting.name = "painting";
  painting.add(box(3.05, 2.3, 0.14, 0xa97c2c, 0, 0, 0, { metal: 0.55, name: "painting" }));
  const canvas = new THREE.Mesh(
    new THREE.PlaneGeometry(2.78, 2.02),
    new THREE.MeshStandardMaterial({ map: paintingTexture(room.profile, room.clue), roughness: 0.85 }),
  );
  canvas.position.z = 0.09; canvas.name = "painting";
  painting.add(canvas);
  painting.position.set(-1.15, 3.9, -4.88);
  scene.add(painting);

  // Desk under the painting with the note, inkwell and stacked books.
  scene.add(box(3.1, 0.16, 1.05, 0x4c3520, -1.55, 1.28, -4.15));
  [[-2.95, -4.55], [-0.15, -4.55], [-2.95, -3.78], [-0.15, -3.78]].forEach(([x, z]) =>
    scene.add(box(0.14, 1.24, 0.14, 0x38271a, x, 0.62, z)));
  const note = box(0.78, 0.03, 0.56, 0xf3e9d2, -2.0, 1.39, -4.1, { ry: 0.3, name: "note" });
  scene.add(note);
  scene.add(cyl(0.11, 0.13, 0.18, 0x1a2b3a, -1.15, 1.45, -4.3, { name: "note" }));
  bookRow(scene, -0.85, 1.36, -4.35, 5, 3);
  scene.add(box(0.7, 0.1, 0.5, accent, -2.75, 1.42, -4.3, { ry: -0.2 }));
  scene.add(box(0.6, 0.09, 0.44, 0x24555a, -2.73, 1.52, -4.3, { ry: 0.12 }));

  // LOCK 2 — iron safe with keypad (centre-right).
  const safe = new THREE.Group(); safe.name = "safe";
  safe.add(box(1.75, 2.5, 1.0, 0x24343a, 0, 1.25, 0, { metal: 0.55, rough: 0.5, name: "safe" }));
  safe.add(box(1.5, 2.24, 0.12, 0x2e4249, 0, 1.25, 0.52, { metal: 0.6, rough: 0.45, name: "safe" }));
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 1.1),
    new THREE.MeshStandardMaterial({
      map: keypadTexture(keypadCode), roughness: 0.4,
      emissive: 0x1d4a3a, emissiveIntensity: 0.55,
    }),
  );
  pad.position.set(-0.24, 1.55, 0.6); pad.name = "safe";
  safe.add(pad);
  const wheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.05, 14, 36),
    new THREE.MeshStandardMaterial({ color: 0xc9a13e, metalness: 0.85, roughness: 0.35 }),
  );
  wheel.position.set(0.48, 1.0, 0.62); wheel.name = "safe";
  safe.add(wheel);
  for (let i = 0; i < 3; i++) {
    safe.add(box(0.56, 0.07, 0.07, 0xc9a13e, 0.48, 1.0, 0.62, { rz: (i * Math.PI) / 3, metal: 0.85, name: "safe" }));
  }
  safe.position.set(1.38, 0, -4.3);
  scene.add(safe);

  // LOCK 3 — the only door, dial above the final keyway (right).
  const door = new THREE.Group(); door.name = "door";
  door.add(box(2.15, 4.5, 0.24, 0x2c2018, 0, 2.25, -0.1));
  door.add(box(1.8, 4.2, 0.18, accent, 0, 2.1, 0.02, { name: "door", rough: 0.7 }));
  for (let i = 0; i < 3; i++) {
    door.add(box(1.34, 1.05, 0.07, 0x000000, 0, 3.35 - i * 1.28, 0.13, { name: "door" }));
    door.children[door.children.length - 1].material.color.set(accent).multiplyScalar(0.72);
  }
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 44),
    new THREE.MeshStandardMaterial({ map: dialTexture(dialValue), roughness: 0.45 }),
  );
  dial.position.set(0, 3.28, 0.2); dial.name = "door";
  door.add(dial);
  door.add(box(0.62, 0.78, 0.16, 0xc9a13e, 0.42, 1.72, 0.16, { name: "door", metal: 0.85, rough: 0.35 }));
  door.add(cyl(0.09, 0.09, 0.22, 0x141414, 0.42, 1.82, 0.2, { rx: Math.PI / 2, name: "door" }));
  door.add(box(0.09, 0.3, 0.1, 0x141414, 0.42, 1.58, 0.22, { name: "door" }));
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 22, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9a83e, metalness: 0.9, roughness: 0.3 }),
  );
  knob.position.set(-0.62, 1.78, 0.24); knob.name = "door";
  door.add(knob);
  door.position.set(3.72, 0, -4.82);
  scene.add(door);

  // Bookshelf far left, clock, window with night sky, plant, trunk.
  const shelf = new THREE.Group();
  shelf.add(box(0.14, 3.6, 0.55, 0x38271a, -0.75, 1.8, 0));
  shelf.add(box(0.14, 3.6, 0.55, 0x38271a, 0.75, 1.8, 0));
  for (let s = 0; s < 4; s++) {
    shelf.add(box(1.64, 0.1, 0.55, 0x4c3520, 0, 0.35 + s * 0.92, 0));
    bookRow(shelf, -0.66, 0.4 + s * 0.92, 0, 7, s * 2 + 1);
  }
  shelf.position.set(-6.05, 0, -2.2); shelf.rotation.y = Math.PI / 2.6;
  scene.add(shelf);

  const clock = new THREE.Group(); clock.name = "clock";
  clock.add(cyl(0.52, 0.52, 0.12, 0x2c2018, 0, 0, 0, { rx: Math.PI / 2 }));
  clock.add(cyl(0.44, 0.44, 0.14, 0xe9dcc0, 0, 0, 0.01, { rx: Math.PI / 2 }));
  clock.add(box(0.05, 0.34, 0.03, 0x24343a, 0.06, 0.1, 0.1, { rz: -0.6 }));
  clock.add(box(0.04, 0.42, 0.03, 0x8c2f26, -0.12, -0.05, 0.1, { rz: 1.9 }));
  clock.position.set(1.55, 4.55, -4.9);
  scene.add(clock);

  const win = new THREE.Group();
  win.add(box(1.7, 2.6, 0.14, 0x2c2018, 0, 0, 0));
  const skyTex = canvasTexture(300, 460, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0d2440"); grad.addColorStop(1, "#2a5a6a");
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = "#f7e3ae"; g.beginPath(); g.arc(222, 84, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0d2440"; g.beginPath(); g.arc(238, 74, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffe9ad";
    for (let i = 0; i < 46; i++) g.fillRect((i * 67) % w, (i * 113) % h, 3, 3);
    g.fillStyle = "#08141f";
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 30) g.lineTo(x, h - 60 - Math.abs(Math.sin(x / 44)) * 70);
    g.lineTo(w, h); g.fill();
  });
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 2.34),
    new THREE.MeshStandardMaterial({ map: skyTex, emissive: 0x2a4a5e, emissiveIntensity: 0.7 }),
  );
  glass.position.z = 0.09;
  win.add(glass);
  win.add(box(0.07, 2.34, 0.05, 0x2c2018, 0, 0, 0.12));
  win.add(box(1.44, 0.07, 0.05, 0x2c2018, 0, 0, 0.12));
  win.position.set(-4.9, 4.5, -4.9);
  scene.add(win);

  scene.add(cyl(0.34, 0.26, 0.55, 0x8c4a2e, 3.05, 0.28, -3.7));
  for (let i = 0; i < 7; i++) {
    const leaf = box(0.09, 0.95, 0.03, i % 2 ? 0x2e6a4a : 0x3a7a52,
      3.05 + Math.cos(i * 0.9) * 0.22, 0.95, -3.7 + Math.sin(i * 0.9) * 0.22,
      { rz: Math.cos(i * 0.9) * 0.55, rx: Math.sin(i * 0.9) * 0.4 });
    scene.add(leaf);
  }
  const trunk = new THREE.Group();
  trunk.add(box(1.5, 0.62, 0.8, 0x4c3520, 0, 0.31, 0));
  trunk.add(box(1.56, 0.16, 0.86, 0x38271a, 0, 0.68, 0));
  trunk.add(box(0.16, 0.7, 0.86, 0xc9a13e, -0.45, 0.36, 0, { metal: 0.7 }));
  trunk.add(box(0.16, 0.7, 0.86, 0xc9a13e, 0.45, 0.36, 0, { metal: 0.7 }));
  trunk.position.set(5.9, 0, -3.1); trunk.rotation.y = -0.5;
  scene.add(trunk);

  // The brass key, large in the foreground: the twist object.
  const key = buildKeyMesh(profile, 1.28);
  key.position.set(-0.2, 1.42, -0.35);
  key.rotation.set(-0.22, -0.12, -0.16);
  scene.add(key);

  // Filing sparks, hidden until a lock cuts the key.
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(90 * 3);
  for (let i = 0; i < 90; i++) {
    sparkPos[i * 3] = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    sparkPos[i * 3 + 1] = Math.abs((Math.sin(i * 78.233) * 12543.21) % 1);
    sparkPos[i * 3 + 2] = (Math.sin(i * 3.7) * 9876.5) % 1;
  }
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    color: 0xffd97a, size: 0.055, transparent: true, opacity: 0,
  }));
  sparks.position.set(0.9, 0.8, -0.4);
  scene.add(sparks);

  // Light: warm window key light, cool fill, brass bounce. No lamp twist here;
  // the light only dresses the room, the key is the mechanic.
  scene.add(new THREE.AmbientLight(0x9fc6c0, 0.85));
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.1);
  sun.position.set(-5, 7, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -3;
  scene.add(sun);
  const fill = new THREE.PointLight(0x7ac2c9, 26, 22);
  fill.position.set(4.5, 4.6, 2.5);
  scene.add(fill);
  const bounce = new THREE.PointLight(0xffb45e, 15, 13);
  bounce.position.set(0, 1.4, 1.8);
  scene.add(bounce);

  return { scene, key, sparks, door, safe, cabinet };
}
