// Scene "terrasse": a Parisian café terrace. Haussmann façade (stone courses,
// wrought-iron balconies, mansard roof with dormers), coral awning over the café
// windows, bistro chairs facing the street, a Morris column, a lamp post, trees.
// Our laptop sits on a small round table with the glass mug; people walk past.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, cafeChair, roundTable, person, sub } from '../scene/props.js';
import { finishScene, wall, glazing, V } from './common.js';
import { PALETTE } from '../palette.js';

const ZF = -4;        // café façade plane
const CURB = 2.6;     // sidewalk edge
const ZO = 15;        // façade across the street

export function build() {
  const sk = new Sketch(1686); // Le Procope

  // ---- ground: sidewalk slabs, curb, cobbled street
  sk.block(-12, -0.15, ZF, 12, 0, CURB, { tintRange: 0.03 });
  for (let x = -12 + 1.2; x < 12; x += 1.2) sk.stroke(V(x, 0.001, ZF), V(x, 0.001, CURB), { layer: 'pale', overshoot: 0, double: 0 });
  for (let z = ZF + 1.2; z < CURB; z += 1.2) sk.stroke(V(-12, 0.001, z), V(12, 0.001, z), { layer: 'pale', overshoot: 0, double: 0 });
  sk.stroke(V(-12, -0.15, CURB + 0.001), V(12, -0.15, CURB + 0.001));
  for (let z = CURB + 0.6; z < ZO - 3; z += 0.45) {
    for (let x = -12 + (Math.round(z / 0.45) % 2) * 0.2; x < 12; x += 0.4) sk.stroke(V(x, -0.149, z), V(x + 0.3, -0.149, z), { layer: 'pale', overshoot: 0, double: 0 });
  }
  sk.block(-12, -0.15, ZO - 3, 12, 0, ZO, { tintRange: 0.03 }); // far sidewalk

  // ---- the café building and the one across the street
  haussmann(sk, ZF, 1, true);
  haussmann(sk, ZO, -1, false);

  // coral awning over the café windows, scalloped edge
  const ax0 = -4.4, ax1 = 4.4, ay = 3.25, depth = 1.7, drop = 0.55;
  const slope = Math.atan2(drop, depth);
  sk.box(ax1 - ax0, 0.04, Math.hypot(depth, drop), { position: [(ax0 + ax1) / 2, ay - drop / 2, ZF + depth / 2], rotation: [slope, 0, 0], color: PALETTE.accent, tintRange: 0.25 });
  for (let x = ax0; x < ax1 - 0.01; x += 0.4) {
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push(V(x + (0.4 * i) / 8, ay - drop - 0.02 - Math.sin((Math.PI * i) / 8) * 0.12, ZF + depth + 0.01));
    sk.polyline(pts);
  }
  for (const x of [ax0 + 0.1, ax1 - 0.1]) sk.stroke(V(x, ay + 0.2, ZF), V(x, ay - drop, ZF + depth), { layer: 'pale', double: 0 });

  // ---- terrace: tables in rows facing the street
  const spots = [[-3.4, -2.0], [-1.6, -2.0], [2.2, -2.0], [3.9, -2.0], [-2.5, -0.4], [-0.6, -0.4], [1.3, -0.4], [3.1, -0.4]];
  for (const [x, z] of spots) {
    roundTable(sk, { at: [x, 0, z], r: 0.28, h: 0.72 });
    cafeChair(sk, { at: [x - 0.25, 0, z - 0.5], ry: Math.PI + 0.25 });
    cafeChair(sk, { at: [x + 0.3, 0, z - 0.45], ry: Math.PI - 0.3 });
  }
  person(sk, { at: [-3.65, 0, -2.5], pose: 'sit', arms: 'cup' });
  person(sk, { at: [-1.3, 0, -2.45], pose: 'sit', arms: 'lap' });
  person(sk, { at: [-0.85, 0, -0.9], pose: 'sit', arms: 'cup' });
  person(sk, { at: [3.4, 0, -0.85], pose: 'sit', arms: 'down' });
  person(sk, { at: [2.0, 0, -2.0 - 0.95], ry: Math.PI / 2, arms: 'cup' }); // the waiter
  // ours: a table between the rows, laptop facing the chair on the façade side
  roundTable(sk, { at: [0.3, 0, -1.9], r: 0.3, h: 0.72 });
  const screen = laptop(sk, { at: [0.32, 0.72, -1.93], ry: Math.PI, open: 108 });
  const mug = glassMug(sk, V(0.06, 0.72, -1.78));
  cafeChair(sk, { at: [0.3, 0, -2.5], ry: Math.PI });
  sk.solid(new THREE.CylinderGeometry(0.06, 0.05, 0.02, 16), { position: [0.5, 0.73, -1.72], outline: true, strokes: false, color: '#FFFFFF' });

  // ---- street furniture: trees with grilles, a lamp post, a Morris column
  for (const x of [-9.5, 10.5]) {
    sk.block(x - 0.6, 0, 1.4, x + 0.6, 0.01, 2.6);
    for (let k = -0.5; k <= 0.5; k += 0.25) sk.stroke(V(x + k, 0.012, 1.45), V(x + k, 0.012, 2.55), { layer: 'pale', overshoot: 0, double: 0 });
    sk.solid(new THREE.CylinderGeometry(0.1, 0.14, 3.2, 10), { position: [x, 1.6, 2.0], outline: true, strokes: false });
    sk.solid(new THREE.SphereGeometry(1.8, 14, 10), { position: [x, 4.6, 2.0], scale: [1, 0.8, 1], outline: true, strokes: false });
  }
  sk.solid(new THREE.CylinderGeometry(0.06, 0.1, 4.0, 12), { position: [-5.2, 2.0, 2.2], outline: true, strokes: false });
  sk.solid(new THREE.CylinderGeometry(0.2, 0.08, 0.45, 6), { position: [-5.2, 4.25, 2.2], outline: true });
  const mx = 7.4, mz = 1.5;
  sk.solid(new THREE.CylinderGeometry(0.62, 0.62, 2.8, 24), { position: [mx, 1.4 + 0.25, mz], outline: true, edgeOpts: { threshold: 40 } });
  sk.solid(new THREE.CylinderGeometry(0.7, 0.7, 0.25, 24), { position: [mx, 0.125, mz], outline: true, edgeOpts: { threshold: 40 } });
  sk.solid(new THREE.SphereGeometry(0.66, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), { position: [mx, 3.05, mz], outline: true, strokes: false });
  for (const y of [1.0, 1.9, 2.6]) {
    const pts = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push(V(mx + Math.cos(a) * 0.625, y, mz + Math.sin(a) * 0.625)); }
    sk.polyline(pts, { layer: 'pale' });
  }

  // ---- passers-by on the sidewalk (own drawings, walking along x)
  const walkers = [[1, 0.9, 0.12], [-1, 1.7, 0.09], [1, 1.45, 0.07]].map(([dir, z, speed], i) => {
    const g = sub(500 + i, (s) => person(s, { at: [0, 0, 0], ry: dir * Math.PI / 2, pose: 'walk', arms: i === 1 ? 'cup' : 'down' }), { outline: 0.004 });
    g.userData = { dir, z, speed, ph: i * 0.37 };
    sk.dynamic.add(g);
    return g;
  });

  return finishScene(sk, {
    name: 'terrasse',
    screen,
    shots: {
      desk: { pos: V(0.8, 1.42, -3.35), target: V(0.15, 0.9, -0.6), fov: 45 },
      room: { pos: V(10, 10.5, 13.5), target: V(-0.6, 3.2, -2.2) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      for (const g of walkers) {
        const { dir, z, speed, ph } = g.userData;
        const u = (time * speed / 2 + ph) % 1;
        g.position.set(dir * (-12 + 24 * u), Math.abs(Math.sin(time * 5 + ph * 10)) * 0.03, z);
      }
    },
  });
}

// A Haussmann building front on the plane z = zf; dir = +1 if the street is at +z.
// The café building (`cafe`) has a glazed ground floor; the other one, shops.
function haussmann(sk, zf, dir, cafe) {
  const x0 = -11, x1 = 11, d = 0.4 * dir;
  const back = zf - d;
  const GF = 4.0, FL = 3.1, N = 5, roofY = GF + N * FL;
  // ground floor with large openings
  const ops = cafe
    ? [{ a0: -4.2, a1: -1.0, y0: 0.4, y1: 3.2 }, { a0: -0.6, a1: 0.6, y0: 0, y1: 3.2 }, { a0: 1.0, a1: 4.2, y0: 0.4, y1: 3.2 }, { a0: 6, a1: 9, y0: 0, y1: 3.2 }]
    : [{ a0: -8, a1: -4, y0: 0, y1: 3.2 }, { a0: -2, a1: 2, y0: 0, y1: 3.2 }, { a0: 4, a1: 8, y0: 0, y1: 3.2 }];
  wall(sk, { axis: 'x', a0: x0, a1: x1, c0: Math.min(zf, back), c1: Math.max(zf, back), h: GF, openings: ops });
  for (const o of ops) if (o.y0 > 0) glazing(sk, { axis: 'x', ...o, c: zf - d / 2, nx: 3, ny: 1, bar: 0.05 });
  // stone courses (refends) on the ground floor piers
  for (let y = 0.45; y < GF; y += 0.45) sk.stroke(V(x0, y, zf + 0.001 * dir), V(x1, y, zf + 0.001 * dir), { layer: 'pale', overshoot: 0, double: 0 });
  // upper floors: stone face with tall windows, balconies on the 2nd and 5th floors
  sk.block(x0, GF, Math.min(zf, back), x1, roofY, Math.max(zf, back));
  sk.block(x0 - 0.1, GF, Math.min(zf, zf + 0.15 * dir), x1 + 0.1, GF + 0.25, Math.max(zf, zf + 0.15 * dir));
  const fz = zf + 0.002 * dir;
  for (let f = 0; f < N; f++) {
    const y = GF + f * FL;
    for (let x = x0 + 1.0; x < x1 - 1.0; x += 2.2) {
      const wx0 = x + 0.4, wx1 = x + 1.6, wy0 = y + 0.55, wy1 = y + 2.6;
      sk.polyline([V(wx0, wy0, fz), V(wx1, wy0, fz), V(wx1, wy1, fz), V(wx0, wy1, fz), V(wx0, wy0, fz)]);
      sk.stroke(V((wx0 + wx1) / 2, wy0, fz), V((wx0 + wx1) / 2, wy1, fz), { layer: 'pale', overshoot: 0, double: 0 });
      if (cafe || f % 2 === 0) sk.block(wx0 - 0.1, wy1 + 0.05, Math.min(zf, zf + 0.08 * dir), wx1 + 0.1, wy1 + 0.2, Math.max(zf, zf + 0.08 * dir)); // cornice over the window
      if (f !== 1 && f !== 4) {
        // guard rail in the window opening
        sk.stroke(V(wx0, wy0 + 0.5, fz + 0.01 * dir), V(wx1, wy0 + 0.5, fz + 0.01 * dir), { overshoot: 0, double: 0 });
      }
    }
    if (f === 1 || f === 4) {
      // continuous wrought-iron balcony
      const bz = zf + 0.7 * dir;
      sk.block(x0 + 0.2, y + 0.45, Math.min(zf, bz), x1 - 0.2, y + 0.55, Math.max(zf, bz));
      sk.stroke(V(x0 + 0.2, y + 1.5, bz), V(x1 - 0.2, y + 1.5, bz));
      for (let x = x0 + 0.2; x < x1 - 0.15; x += 0.18) sk.stroke(V(x, y + 0.55, bz), V(x, y + 1.5, bz), { layer: 'pale', overshoot: 0, double: 0 });
    }
  }
  // cornice and mansard roof with dormers and chimneys
  sk.block(x0 - 0.15, roofY, Math.min(zf, zf + 0.3 * dir), x1 + 0.15, roofY + 0.3, Math.max(zf, zf + 0.3 * dir));
  const slope = 1.2;
  sk.box(x1 - x0, 0.15, Math.hypot(slope, 2.6), { position: [0, roofY + 1.6, zf - dir * (0.2 + slope / 2)], rotation: [dir * Math.atan2(2.6, slope), 0, 0] });
  for (let x = x0 + 1.6; x < x1 - 1.0; x += 2.2) {
    sk.box(0.9, 1.3, 0.8, { position: [x, roofY + 1.15, zf - dir * 0.75] });
    sk.solid(new THREE.CylinderGeometry(0.01, 0.65, 0.4, 4, 1), { position: [x, roofY + 2.0, zf - dir * 0.75], rotation: [0, Math.PI / 4, 0], scale: [1, 1, 0.85], outline: true });
  }
  for (const x of [-7, 2.5, 8]) sk.block(x, roofY + 2.2, back - dir * 1.6, x + 0.9, roofY + 3.4, back - dir * 1.0);
}
