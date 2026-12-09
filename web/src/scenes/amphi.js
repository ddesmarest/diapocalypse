// Scene "amphi": a university lecture hall. Tiered rows with continuous desks and
// folding seats, a long blackboard covered with equations (one line in coral chalk),
// a lectern, a lecturer, tall windows, a clock. Our laptop is on a desk in the
// fourth row, facing us, with the board beyond.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, person, wallClock } from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -6.5, X1 = 6.5, Z0 = -6.5, Z1 = 6.5, H = 5.5, T = 0.3;
const STEP = 0.3, DEPTH = 0.95, ROW0 = -2.6, ROWS = 8, WX = 5.2;
const ME = 3; // our row

const rowY = (k) => (k + 1) * STEP;
const rowZ = (k) => ROW0 + k * DEPTH; // front edge of row k

export function build() {
  const sk = new Sketch(1289); // University of Montpellier, founded 1289

  // ---- shell: stage floor, front wall with the board, left wall with windows
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H });
  const wins = [-4.6, -1.4, 1.8].map((a) => ({ a0: a, a1: a + 1.6, y0: 1.8, y1: 4.8 }));
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H, openings: wins });
  for (const w of wins) glazing(sk, { axis: 'z', ...w, c: X0 - T / 2, nx: 2, ny: 3, bar: 0.04 });

  // ---- tiers: each row a step with a continuous desk and seats behind it
  for (let k = 0; k < ROWS; k++) {
    const y = rowY(k), z = rowZ(k);
    sk.block(-WX - 0.6, 0, z, WX + 0.6, y, Z1);                       // step
    sk.block(-WX, y + 0.7, z + 0.02, WX, y + 0.73, z + 0.4);           // desk top
    sk.block(-WX, y, z + 0.02, WX, y + 0.7, z + 0.05);                 // modesty panel
    for (let x = -WX + 0.3; x < WX; x += 0.6) {
      sk.box(0.46, 0.04, 0.32, { position: [x, y + 0.44, z + 0.62] }); // folding seat
      sk.box(0.46, 0.45, 0.04, { position: [x, y + 0.7, z + 0.82], rotation: [-0.1, 0, 0] });
    }
  }
  // side aisles with steps (stroked on the step faces)
  for (let k = 0; k < ROWS; k++) sk.stroke(V(WX + 0.6, rowY(k) - STEP / 2, rowZ(k)), V(WX + 1.4, rowY(k) - STEP / 2, rowZ(k)), { layer: 'pale', double: 0 });

  // ---- blackboard with equations
  const by0 = 1.0, by1 = 3.0, bx0 = -4.5, bx1 = 4.5, bz = Z0 + 0.05;
  sk.block(bx0, by0, Z0, bx1, by1, bz, { color: PALETTE.ink2, tintRange: 0.08 });
  sk.block(bx0, by0 - 0.06, Z0, bx1, by0, Z0 + 0.12); // chalk tray
  const fz = bz + 0.002;
  for (let line = 0; line < 6; line++) {
    for (let col = 0; col < 3; col++) {
      const x = bx0 + 0.3 + col * 2.95, y = by1 - 0.3 - line * 0.3;
      scribble(sk, x, y, fz, sk.r(1.4, 2.5), line === 2 && col === 1 ? 'coral' : 'chalk');
    }
  }
  // a framed result and a little graph on the board
  sk.polyline([V(3.2, 1.25, fz), V(4.3, 1.25, fz), V(4.3, 1.55, fz), V(3.2, 1.55, fz), V(3.2, 1.25, fz)], { layer: 'chalk' });
  const curve = [];
  for (let i = 0; i <= 16; i++) curve.push(V(-4.2 + i * 0.07, 1.2 + 0.05 * Math.exp(i * 0.2), fz));
  sk.polyline(curve, { layer: 'chalk' });

  // ---- lectern and lecturer, a projection screen rolled up, a clock
  sk.box(0.7, 1.1, 0.5, { position: [2.4, 0.55, -4.6] });
  sk.box(0.75, 0.04, 0.55, { position: [2.4, 1.13, -4.62], rotation: [0.25, 0, 0] });
  person(sk, { at: [-1.0, 0, -5.4], ry: 0.4, arms: 'chat' });
  sk.solid(new THREE.CylinderGeometry(0.06, 0.06, 7, 12), { position: [0, 3.5, Z0 + 0.2], rotation: [0, 0, Math.PI / 2], outline: true, strokes: false });
  const clock = wallClock(sk, { at: [X0 + 0.001, 4.0, -5.2], ry: Math.PI / 2, r: 0.35 });

  // ---- students, scattered (seat in row k: z ≈ rowZ(k) + 0.62)
  const S = (k, x, arms = 'lap') => person(sk, { at: [x, rowY(k), rowZ(k) + 0.62], ry: Math.PI, pose: 'sit', seat: 0.44, arms, reach: 0.42, handY: 0.75 });
  S(0, -3.9, 'type'); S(1, 1.5); S(2, -2.1, 'type'); S(2, 3.3); S(4, -0.9, 'type'); S(5, 2.7); S(5, -4.5, 'type'); S(6, 0.3); S(7, -2.7);
  S(ME, 1.5, 'type');

  // ---- ours: row ME, desk front, facing +z (we sit behind it)
  const y = rowY(ME), z = rowZ(ME);
  const screen = laptop(sk, { at: [0.3, y + 0.73, z + 0.2], open: 106 });
  const mug = glassMug(sk, V(0.62, y + 0.73, z + 0.26));
  sk.box(0.21, 0.01, 0.29, { position: [-0.1, y + 0.735, z + 0.22], rotation: [0, 0.2, 0], color: '#FFFFFF' });

  return finishScene(sk, {
    name: 'amphi',
    screen,
    shots: {
      desk: { pos: V(0.75, y + 1.35, z + 1.25), target: V(-0.2, y + 0.4, z - 4), fov: 50 },
      room: { pos: V(10.5, 9.5, 11.5), target: V(-0.6, 1.4, -1.2) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      clock.update();
    },
  });
}

// One line of "handwritten" maths: little glyph-like strokes along a baseline.
function scribble(sk, x, y, z, len, layer) {
  const opts = { layer: layer === 'coral' ? 'chalk' : 'chalk', overshoot: 0, double: 0 };
  let cx = x;
  while (cx < x + len) {
    const w = sk.r(0.05, 0.12), kind = Math.floor(sk.rand() * 5);
    const p = (dx, dy) => V(cx + dx * w, y + dy * 0.12, z);
    if (kind === 0) sk.polyline([p(0, 0), p(0.5, 1), p(1, 0)], opts);                       // ∧-like
    else if (kind === 1) sk.polyline([p(0, 0.5), p(1, 0.5)], opts);                          // minus
    else if (kind === 2) sk.polyline([p(0.2, 1), p(0, 0.5), p(0.2, 0), p(0.8, 0), p(1, 0.5), p(0.8, 1), p(0.2, 1)], opts); // o
    else if (kind === 3) sk.polyline([p(0, 0), p(1, 1)], opts);                              // slash
    else sk.polyline([p(0, 1), p(0.6, 1), p(0, 0), p(0.8, 0)], opts);                          // z / Σ-ish
    cx += w + sk.r(0.02, 0.08);
  }
  if (layer === 'coral') {
    // the coral line: drawn again as a small coral bar under it (one touch of color)
    sk.box(len, 0.02, 0.004, { position: [x + len / 2, y - 0.04, z + 0.002], color: PALETTE.accent, tintRange: 0, edgeOpts: { overshoot: 0, double: 0 } });
  }
}
