// Scene "library": a reading room lined with books up to the ceiling, a gallery
// with a railing, a rolling ladder that slides along its rail, a skylight, long
// reading tables with banker's lamps. Our laptop sits by the coral-shaded lamp.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, bookshelf, cafeChair, person, sub, wallClock } from '../scene/props.js';
import { finishScene, floorSlab, wall, poche, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -6, X1 = 6, Z0 = -4, Z1 = 4.5, H = 6.2, T = 0.3;
const GALLERY = 3.0;

export function build() {
  const sk = new Sketch(1537); // legal deposit in France

  // ---- shell: parquet, back and left walls, gallery
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  for (let x = X0 + 0.5; x < X1; x += 0.5) {
    for (let z = Z0; z < Z1; z += 1.5) sk.stroke(V(x, 0.001, z + ((x * 2) % 2 ? 0.75 : 0)), V(x, 0.001, Math.min(Z1, z + 1.5 + ((x * 2) % 2 ? 0.75 : 0))), { layer: 'pale', overshoot: 0, double: 0 });
  }
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });

  // shelves: ground level and gallery level on both walls
  const D = 0.4;
  bookshelf(sk, { at: [0, 0, Z0 + D / 2], w: 2 * X1 - 0.01, h: GALLERY - 0.15, d: D, bay: 1.0 });
  bookshelf(sk, { at: [0, GALLERY + 0.1, Z0 + D / 2], w: 2 * X1 - 0.01, h: H - GALLERY - 0.4, d: D, bay: 1.0 });
  bookshelf(sk, { at: [X0 + D / 2, 0, 0.2], ry: Math.PI / 2, w: 2 * 3.9, h: GALLERY - 0.15, d: D, bay: 1.0 });
  bookshelf(sk, { at: [X0 + D / 2, GALLERY + 0.1, 0.2], ry: Math.PI / 2, w: 2 * 3.9, h: H - GALLERY - 0.4, d: D, bay: 1.0 });
  // gallery floor and railing along both walls
  const gz = Z0 + D + 0.8, gx = X0 + D + 0.8;
  sk.block(X0, GALLERY - 0.12, Z0 + D, X1, GALLERY, gz);
  sk.block(X0 + D, GALLERY - 0.12, gz, gx, GALLERY, Z1 - 0.4);
  const rail = (a, b) => {
    sk.stroke(a.clone().setY(GALLERY + 0.95), b.clone().setY(GALLERY + 0.95));
    sk.stroke(a.clone().setY(GALLERY + 0.5), b.clone().setY(GALLERY + 0.5), { layer: 'pale' });
    const n = Math.round(a.distanceTo(b) / 0.15);
    for (let i = 0; i <= n; i++) {
      const p = a.clone().lerp(b, i / n);
      sk.stroke(p.clone().setY(GALLERY), p.clone().setY(GALLERY + 0.95), { layer: 'pale', overshoot: 0, double: 0 });
    }
  };
  rail(V(gx, 0, gz), V(X1, 0, gz));
  rail(V(gx, 0, gz), V(gx, 0, Z1 - 0.4));
  // brackets under the gallery
  for (let x = gx + 0.5; x < X1; x += 1.5) sk.polyline([V(x, GALLERY - 0.12, gz), V(x, GALLERY - 0.7, Z0 + D), V(x, GALLERY - 0.12, Z0 + D)], { layer: 'pale' });
  // ladder rail at the upper shelves (the ladder runs along it)
  sk.block(X0 + D + 0.8, GALLERY + 2.3, Z0 + D + 0.02, X1, GALLERY + 2.33, Z0 + D + 0.06);
  // skylight: a grid of strokes at the cut, like a reflected ceiling plan
  for (let x = -3; x <= 3; x += 1) sk.stroke(V(x, H, -1.8), V(x, H, 2.4), { layer: 'pale', double: 0 });
  for (let z = -1.8; z <= 2.4; z += 1.05) sk.stroke(V(-3, H, z), V(3, H, z), { layer: 'pale', double: 0 });
  const clock = wallClock(sk, { at: [X0 + 0.01, GALLERY + 1.6, 3.6], ry: Math.PI / 2, r: 0.35 });

  // ---- reading tables, chairs, lamps
  const tables = [[-0.8, -0.95], [-0.8, 1.9]];
  let screen;
  tables.forEach(([cx, cz], ti) => {
    sk.block(cx - 3.2, 0.73, cz - 0.55, cx + 3.2, 0.77, cz + 0.55);
    for (const x of [cx - 3.0, cx + 3.0]) sk.block(x - 0.05, 0, cz - 0.45, x + 0.05, 0.73, cz + 0.45);
    sk.block(cx - 3.0, 0.3, cz - 0.03, cx + 3.0, 0.36, cz + 0.03);
    for (let k = 0; k < 4; k++) {
      const x = cx - 2.4 + k * 1.6;
      for (const s of [-1, 1]) {
        const mine = ti === 0 && k === 2 && s === 1;
        if (!mine) cafeChair(sk, { at: [x, 0, cz + s * 0.85], ry: s > 0 ? 0 : Math.PI });
        lamp(sk, x + 0.35, cz + s * 0.2, mine);
      }
    }
  });
  // our place: table 0, seat k = 2 on the +z side
  const mx = -0.8 - 2.4 + 2 * 1.6;
  cafeChair(sk, { at: [mx, 0, -0.95 + 0.9], ry: 0.15 });
  screen = laptop(sk, { at: [mx - 0.1, 0.77, -0.95 + 0.28], open: 108 });
  const mug = glassMug(sk, V(mx + 0.22, 0.77, -0.95 + 0.42));
  sk.box(0.17, 0.035, 0.24, { position: [mx - 0.5, 0.79, -0.95 + 0.25], rotation: [0, 0.3, 0] });
  sk.box(0.16, 0.03, 0.23, { position: [mx - 0.52, 0.82, -0.95 + 0.23], rotation: [0, 0.1, 0] });

  // ---- readers
  person(sk, { at: [-3.2, 0, -0.95 - 0.85], pose: 'sit', arms: 'type', reach: 0.45, handY: 0.79 });
  person(sk, { at: [-1.6, 0, 1.9 + 0.85], ry: Math.PI, pose: 'sit', arms: 'type', reach: 0.45, handY: 0.79 });
  person(sk, { at: [2.4, 0, 1.9 - 0.85], pose: 'sit', arms: 'lap' });
  person(sk, { at: [3.6, 0, -3.05], ry: Math.PI, arms: 'cup' });
  person(sk, { at: [-4.2, 0, 3.6], ry: -Math.PI / 2 + 0.3, pose: 'walk' });

  // ---- the rolling ladder (own drawing, slides along the rail)
  const ladder = sub(88, (s) => {
    const top = GALLERY + 2.33, z0 = Z0 + D + 0.06, foot = 1.0;
    for (const dx of [-0.22, 0.22]) s.box(0.05, top, 0.05, { position: [dx, top / 2, z0 + foot / 2], rotation: [-Math.atan2(foot, top), 0, 0] });
    for (let i = 1; i < 16; i++) {
      const t = i / 16;
      s.box(0.44, 0.03, 0.05, { position: [0, top * t, z0 + foot * (1 - t)] });
    }
    for (const dx of [-0.22, 0.22]) s.solid(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), { position: [dx, 0.04, z0 + foot], rotation: [0, 0, Math.PI / 2], outline: true, strokes: false });
  });
  sk.dynamic.add(ladder);

  return finishScene(sk, {
    name: 'library',
    screen,
    shots: {
      desk: { pos: V(0.75, 1.45, 0.9), target: V(-0.1, 1.15, -2.5), fov: 48 },
      room: { pos: V(10.5, 8.8, 12.5), target: V(-0.8, 2.0, -0.5) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      clock.update();
      ladder.position.x = -1.0 + 3.2 * Math.sin(time * 0.12);
    },
  });
}

// Banker's lamp: brass foot, a shade (coral for ours).
function lamp(sk, x, z, mine) {
  sk.solid(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 16), { position: [x, 0.78, z], outline: true, strokes: false });
  sk.solid(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), { position: [x, 0.93, z], outline: true, strokes: false });
  const shade = new THREE.CylinderGeometry(0.06, 0.06, 0.26, 16, 1, false, 0, Math.PI);
  sk.solid(shade, {
    position: [x, 1.1, z], rotation: [0, Math.PI / 2, Math.PI / 2], scale: [1, 1, 1.25], outline: true, edgeOpts: { threshold: 40 },
    color: mine ? PALETTE.accent : undefined, tintRange: mine ? 0.25 : undefined,
  });
}
