// trolley.js — the twist verb made physical: a luggage trolley wedged
// nose-first into the carousel. One caster is jammed sideways between the
// belt slats, the frame tilts under the belt's pull, a red strap runs
// bar-taut from handle to rail. No hands: the trolley holds the belt,
// and holding is what costs you the far case.
import * as THREE from "../vendor/three.module.min.js";
import { box, cyl, mat, tubeBetween, tagSprite, V3 } from "./scene-kit.js";

export function buildWedgedTrolley(scene, makeSuitcase) {
  const g = new THREE.Group();
  g.position.set(0.5, 0, 4.18);
  g.rotation.y = 0.62;
  g.scale.setScalar(1.22);
  scene.add(g);
  const tilt = new THREE.Group(); // everything above the rear wheels leans
  tilt.rotation.z = 0.14;         // dragged sideways by the belt
  tilt.rotation.x = 0.07;         // nose pulled down toward the slats
  g.add(tilt);
  const tube = 0xc7d1d9, dark = 0x1c2126;

  // side rails: handle high at the back, nose up on the belt at the front —
  // one long diagonal the eye reads as "stuck"
  for (const sx of [-0.46, 0.46]) {
    tilt.add(tubeBetween(V3(sx, 1.62, 0.58), V3(sx, 1.02, -0.72), 0.04, tube));
    tilt.add(tubeBetween(V3(sx, 0.28, 0.55), V3(sx, 1.02, -0.72), 0.035, tube)); // lower rail
    tilt.add(tubeBetween(V3(sx, 1.62, 0.58), V3(sx, 0.28, 0.55), 0.04, tube));  // back upright
    tilt.add(tubeBetween(V3(sx, 0.95, 0.56), V3(sx, 0.72, -0.3), 0.025, tube)); // brace
  }
  // handle bar with rubber grips
  tilt.add(tubeBetween(V3(-0.56, 1.64, 0.58), V3(0.56, 1.64, 0.58), 0.045, tube));
  for (const sx of [-0.44, 0.44])
    tilt.add(cyl(0.06, 0.06, 0.3, dark, sx, 1.64, 0.58, { rz: Math.PI / 2, rough: 0.9 }));
  // basket grid between the rails
  for (let i = 0; i < 5; i++) {
    const t = i / 4, y = 1.5 - t * 0.42, z = 0.42 - t * 0.95;
    tilt.add(tubeBetween(V3(-0.46, y, z), V3(0.46, y, z), 0.018, tube));
  }
  for (const sx of [-0.23, 0, 0.23])
    tilt.add(tubeBetween(V3(sx, 1.5, 0.42), V3(sx, 1.08, -0.53), 0.018, tube));
  // platform the load slides on
  tilt.add(box(0.98, 0.05, 1.15, 0x39434c, 0, 0.52, -0.05, { rx: 0.32, metal: 0.7, rough: 0.4 }));

  // the load: your plum case, sliding toward the belt, strap over it
  const load = makeSuitcase({ color: 0x6d3b63 }, 0.82, 0.62, 0.32);
  load.position.set(0.02, 1.0, 0.02); load.rotation.x = 0.3; load.rotation.z = -0.1; load.rotation.y = -0.18;
  tilt.add(load);
  tilt.add(box(0.9, 0.025, 0.09, 0x8a2a20, 0.02, 1.2, 0.05, { rx: 0.3, rough: 0.85 }));

  // rear wheels on the floor, one lifted by the tilt
  for (const sx of [-0.46, 0.46]) {
    const lift = sx < 0 ? 0.17 : 0.13;
    const wheel = cyl(0.17, 0.17, 0.08, dark, sx, lift, 0.58, { rz: Math.PI / 2, rough: 0.9 });
    g.add(wheel);
    g.add(cyl(0.06, 0.06, 0.1, 0xf2b33d, sx, lift, 0.58, { rz: Math.PI / 2, metal: 0.6 }));
  }
  // THE JAMMED CASTER: front-left wheel turned 80° sideways, wedged up
  // between the belt slats, fork bent, amber sparks of contact
  const jam = new THREE.Group(); jam.position.set(-0.46, 1.0, -0.8); tilt.add(jam);
  jam.add(tubeBetween(V3(0, 0.12, 0.1), V3(0.05, -0.05, -0.02), 0.03, tube)); // bent fork
  const jamWheel = cyl(0.16, 0.16, 0.09, dark, 0.05, -0.12, -0.04, { rx: Math.PI / 2, ry: 1.35, rough: 0.9 });
  jam.add(jamWheel);
  jam.add(cyl(0.055, 0.055, 0.11, 0xe4573d, 0.05, -0.12, -0.04, { rx: Math.PI / 2, ry: 1.35, metal: 0.5 }));
  for (let i = 0; i < 5; i++) { // contact sparks where rubber meets slat
    const spark = new THREE.Mesh(new THREE.TetrahedronGeometry(0.045),
      new THREE.MeshStandardMaterial({ color: 0xffc978, emissive: 0xff9a1e, emissiveIntensity: 2.2 }));
    spark.position.set(-0.08 + i * 0.07, -0.26 + (i % 2) * 0.05, -0.1 - i * 0.02);
    spark.rotation.set(i, i * 2.1, i * 0.7);
    jam.add(spark);
  }
  // the other front caster dangles, spinning free, turned the wrong way
  const free = new THREE.Group(); free.position.set(0.46, 0.86, -0.66); tilt.add(free);
  free.add(tubeBetween(V3(0, 0.16, 0.06), V3(0, 0, 0), 0.03, tube));
  free.add(cyl(0.13, 0.13, 0.07, dark, 0, -0.12, 0, { ry: 0.9, rz: Math.PI / 2, rough: 0.9 }));

  // red strap from the handle down to the belt rail, pulled bar-taut:
  // the belt is dragging the trolley, the trolley is holding the belt
  // (strap removed in v6 polish: the tilt + jammed caster carry the verb)
  tilt.add(box(0.16, 0.1, 0.06, 0xf2b33d, -0.3, 1.58, 0.5, { metal: 0.6, rough: 0.4 })); // buckle

  const label = tagSprite("WEDGED", 0.8);
  label.position.set(0.25, 1.92, 0.55);
  g.add(label);

  // strain animation: the frame shudders harder the longer it holds
  function setStrain(strain, phase = 0) {
    const shudder = Math.sin(phase * 26) * 0.006 * (0.4 + strain);
    tilt.rotation.z = 0.14 + strain * 0.05 + shudder;
    tilt.rotation.x = 0.07 + strain * 0.035;
    g.position.y = Math.abs(Math.sin(phase * 26)) * 0.008 * strain;
  }
  setStrain(0.55);
  return { group: g, tilt, setStrain };
}
