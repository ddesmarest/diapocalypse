// Scene "office" (opening and conclusion): a small study with a desk, a monitor,
// keyboard, glass mug, lamp, chair, shelf, window and plant.
// Units are meters; y is up; the desk is centered on the origin and faces +z
// (the presenter sits at +z).

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { monitor, keyboard, mouse, glassMug, officeChair, plant } from '../scene/props.js';
import { finishScene, poche } from './common.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TOP = 0.75; // desk top height
const ROOM = { x0: -1.9, x1: 2.2, z0: -0.55, z1: 2.6, height: 2.45, wall: 0.14 };

export function build() {
  const sk = new Sketch(1992); // seed: Cunningham's debt metaphor
  buildRoom(sk);
  const { screen, mug } = buildDesk(sk);
  return finishScene(sk, {
    name: 'office',
    screen,
    shots: {
      desk: { pos: V(0.95, 1.38, 1.28), target: V(-0.02, 0.92, -0.08) },
      room: { pos: V(3.9, 3.5, 4.6), target: V(0.05, 0.75, 0.6) },
    },
    update: (progress, time, camera) => mug.update(progress, time, camera),
  });
}

function buildRoom(sk) {
  const { x0, x1, z0, z1, height: H, wall: T } = ROOM;

  // ---- floor: paper slab, plank lines, cut edge
  sk.block(x0, -0.06, z0, x1, 0, z1, { tintRange: 0.05 });
  for (let x = x0 + 0.17; x < x1 - 0.05; x += 0.17) {
    // planks with staggered joints
    let z = z0 + sk.r(0, 0.6);
    sk.stroke(V(x, 0.001, z0), V(x, 0.001, z1), { layer: 'pale', overshoot: 0, jitter: 0.5, double: 0 });
    while (z < z1 - 0.2) {
      sk.stroke(V(x - 0.17, 0.001, z), V(x, 0.001, z), { layer: 'pale', overshoot: 0, double: 0 });
      z += sk.r(0.9, 1.5);
    }
  }

  // ---- back wall (z = z0) with a window opening, cut at height H
  const win = { x0: 0.75, x1: 1.75, y0: 0.95, y1: 2.0 };
  const bw = { z0: z0 - T, z1: z0 };
  sk.block(x0 - T, 0, bw.z0, win.x0, H, bw.z1);
  sk.block(win.x1, 0, bw.z0, x1, H, bw.z1);
  sk.block(win.x0, 0, bw.z0, win.x1, win.y0, bw.z1);
  sk.block(win.x0, win.y1, bw.z0, win.x1, H, bw.z1);
  // window frame, mullions, sill
  const fz = (bw.z0 + bw.z1) / 2;
  const f = 0.035;
  sk.block(win.x0, win.y0, fz - 0.02, win.x0 + f, win.y1, fz + 0.02);
  sk.block(win.x1 - f, win.y0, fz - 0.02, win.x1, win.y1, fz + 0.02);
  sk.block(win.x0, win.y1 - f, fz - 0.02, win.x1, win.y1, fz + 0.02);
  sk.block(win.x0, win.y0, fz - 0.02, win.x1, win.y0 + f, fz + 0.02);
  const mx = (win.x0 + win.x1) / 2;
  sk.block(mx - 0.015, win.y0, fz - 0.015, mx + 0.015, win.y1, fz + 0.015);
  sk.block(win.x0, 1.55, fz - 0.015, win.x1, 1.58, fz + 0.015);
  sk.block(win.x0 - 0.05, win.y0 - 0.03, bw.z1 - 0.01, win.x1 + 0.05, win.y0, bw.z1 + 0.06);
  // a few landscape strokes seen through the window (far behind)
  const zf = bw.z0 - 1.2;
  const hill = [];
  for (let i = 0; i <= 20; i++) {
    const x = win.x0 + 0.06 + (i / 20) * (win.x1 - win.x0 - 0.12);
    hill.push(V(x, 1.15 + 0.12 * Math.sin(i * 0.7) + 0.05 * Math.sin(i * 1.9), zf));
  }
  sk.polyline(hill, { layer: 'pale' });

  // ---- left wall (x = x0)
  sk.block(x0 - T, 0, z0 - T, x0, H, z1);

  // poché: the cut top of the walls, filled in dark ink like a section drawing
  poche(sk, x0 - T, bw.z0, x1, bw.z1, H);
  poche(sk, x0 - T, bw.z1, x0, z1, H);
  // skirting boards
  sk.block(x0, 0, z0, x1, 0.07, z0 + 0.012, { strokes: false });
  sk.stroke(V(x0, 0.07, z0 + 0.012), V(x1, 0.07, z0 + 0.012), { layer: 'pale', double: 0 });
  sk.stroke(V(x0 + 0.012, 0.07, z0), V(x0 + 0.012, 0.07, z1), { layer: 'pale', double: 0 });

  // ---- framed drawing on the back wall (a tiny debt curve)
  const px0 = -1.45, px1 = -0.75, py0 = 1.35, py1 = 1.85, pz = z0 + 0.012;
  sk.block(px0, py0, z0, px1, py1, pz);
  sk.polyline([V(px0 + 0.05, py0 + 0.05, pz + 0.001), V(px1 - 0.05, py0 + 0.05, pz + 0.001)], { layer: 'pale' });
  sk.polyline([V(px0 + 0.05, py0 + 0.05, pz + 0.001), V(px0 + 0.05, py1 - 0.05, pz + 0.001)], { layer: 'pale' });
  const curve = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    curve.push(V(px0 + 0.07 + t * 0.55, py0 + 0.07 + 0.34 * t * t * t, pz + 0.002));
  }
  sk.polyline(curve);

  // ---- shelf on the left wall, with books
  const sx0 = x0, sx1 = x0 + 0.24;
  for (const y of [1.25, 1.62]) {
    sk.block(sx0, y - 0.022, -0.35, sx1, y, 0.65);
    let z = -0.3;
    while (z < 0.55) {
      const w = sk.r(0.025, 0.05);
      const h = sk.r(0.17, 0.26);
      const d = sk.r(0.15, 0.2);
      if (sk.rand() < 0.12) { z += sk.r(0.05, 0.12); continue; }
      const lean = z > 0.42 && sk.rand() < 0.5 ? -0.18 : 0;
      sk.box(d, h, w, { position: [sx0 + 0.01 + d / 2, y + h / 2, z + w / 2], rotation: [lean, 0, 0] });
      z += w + 0.004;
    }
  }

  // ---- plant in the back-right corner
  plant(sk, { at: [1.85, 0, -0.18] });

  // ---- chair, pulled back from the desk
  officeChair(sk, { at: [0.05, 0, 0.78], ry: 0.12 });

  // ---- hatched cast shadows on the floor
  sk.hatch((x, z) => x > -0.62 && x < 0.86 && z > -0.28 && z < 0.5, [-0.62, -0.28, 0.86, 0.5]);
  sk.hatch((x, z) => (x - 0.1) ** 2 + (z - 0.86) ** 2 < 0.33 ** 2, [-0.25, 0.5, 0.45, 1.2]);
  sk.hatch((x, z) => (x - 1.9) ** 2 + (z + 0.12) ** 2 < 0.2 ** 2, [1.7, -0.32, 2.1, 0.08]);
}


function buildDesk(sk) {
  // ---- desk: top, legs, drawer unit
  sk.block(-0.72, TOP - 0.035, -0.36, 0.72, TOP, 0.36);
  for (const [x, z] of [[-0.68, -0.32], [-0.68, 0.32]]) {
    sk.block(x - 0.02, 0, z - 0.02, x + 0.02, TOP - 0.035, z + 0.02);
  }
  const d = { x0: 0.24, x1: 0.68, z0: -0.33, z1: 0.33 };
  sk.block(d.x0, 0.02, d.z0, d.x1, TOP - 0.035, d.z1);
  for (const [y0, y1] of [[0.05, 0.26], [0.29, 0.5], [0.53, 0.69]]) {
    sk.block(d.x0 + 0.02, y0, d.z1, d.x1 - 0.02, y1, d.z1 + 0.012);
    sk.block(d.x0 + 0.17, (y0 + y1) / 2 + 0.03, d.z1 + 0.012, d.x1 - 0.17, (y0 + y1) / 2 + 0.045, d.z1 + 0.03);
  }
  // modesty panel at the back
  sk.block(-0.68, 0.32, -0.33, d.x0, TOP - 0.035, -0.31);

  const screen = monitor(sk, { at: [0, TOP, -0.17] });
  keyboard(sk, { at: [-0.04, TOP, 0.14] });
  mouse(sk, { at: [0.35, TOP, 0.16] });

  // notebook + pencil on the left
  sk.box(0.21, 0.014, 0.28, { position: [-0.48, TOP + 0.007, 0.13], rotation: [0, 0.22, 0] });
  for (let i = 0; i < 6; i++) {
    const z = 0.05 + i * 0.03;
    const a = V(-0.56, TOP + 0.0145, z), b = V(-0.42, TOP + 0.0145, z);
    const r = new THREE.Matrix4().makeRotationY(0.22);
    const c = V(-0.48, 0, 0.13);
    a.sub(c).applyMatrix4(r).add(c); b.sub(c).applyMatrix4(r).add(c);
    sk.stroke(a, b, { layer: 'pale', double: 0 });
  }
  const pencil = new THREE.CylinderGeometry(0.004, 0.004, 0.17, 6);
  sk.solid(pencil, { position: [-0.36, TOP + 0.005, 0.2], rotation: [Math.PI / 2, 0, 0.5], edgeOpts: { threshold: 50 } });

  buildLamp(sk, V(-0.6, TOP, -0.24));
  return { screen, mug: glassMug(sk, V(0.46, TOP, -0.06)) };
}


function buildLamp(sk, at) {
  const base = new THREE.CylinderGeometry(0.07, 0.075, 0.018, 28);
  sk.solid(base, { position: [at.x, at.y + 0.009, at.z], outline: true, edgeOpts: { threshold: 40 } });
  const j1 = V(at.x, at.y + 0.02, at.z);
  const j2 = V(at.x + 0.04, at.y + 0.36, at.z - 0.02);
  const j3 = V(at.x + 0.14, at.y + 0.44, at.z + 0.14);
  for (const [a, bb] of [[j1, j2], [j2, j3]]) {
    const len = a.distanceTo(bb);
    const arm = new THREE.CylinderGeometry(0.008, 0.008, len, 8);
    const mid = a.clone().add(bb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), bb.clone().sub(a).normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    sk.solid(arm, { position: mid.toArray(), rotation: [e.x, e.y, e.z], outline: true, strokes: false });
  }
  const joint = new THREE.SphereGeometry(0.014, 12, 8);
  sk.solid(joint, { position: j2.toArray(), outline: true, strokes: false });
  const shade = new THREE.CylinderGeometry(0.025, 0.075, 0.11, 28, 1, true);
  sk.solid(shade, { position: [j3.x + 0.015, j3.y - 0.05, j3.z + 0.03], rotation: [0.45, 0, 0.35], outline: true, edgeOpts: { threshold: 40 } });
}
