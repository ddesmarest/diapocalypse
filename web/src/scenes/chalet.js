// Scene "chalet": a mountain chalet living room. Log walls, a stone fireplace with
// a flickering fire, a sofa with a coral blanket, a coffee table with our laptop and
// the glass mug, a big window on snowy peaks and pines, snow falling.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, sofa, bookshelf, flame, liveSegments, plant } from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -3.2, X1 = 3.2, Z0 = -2.6, Z1 = 3.2, H = 2.9, T = 0.3;
const SNOW = 260;

export function build() {
  const sk = new Sketch(1924); // first winter games, Chamonix

  mountains(sk);

  // ---- shell: wide planks, log walls, picture window
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  for (let z = Z0 + 0.2; z < Z1; z += 0.2) sk.stroke(V(X0, 0.001, z), V(X1, 0.001, z), { layer: 'pale', overshoot: 0, double: 0 });
  const win = { a0: -1.6, a1: 2.2, y0: 0.55, y1: 2.45 };
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H, openings: [win] });
  glazing(sk, { axis: 'x', ...win, c: Z0 - T / 2, nx: 3, ny: 1, bar: 0.06 });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });
  // log courses on the inner faces
  for (let y = 0.18; y < H; y += 0.18) {
    for (const [a, b] of [[X0, win.a0], [win.a1, X1]]) sk.stroke(V(a, y, Z0 + 0.002), V(b, y, Z0 + 0.002), { layer: 'pale', overshoot: 0, double: 0 });
    if (y < win.y0 || y > win.y1) sk.stroke(V(win.a0, y, Z0 + 0.002), V(win.a1, y, Z0 + 0.002), { layer: 'pale', overshoot: 0, double: 0 });
    sk.stroke(V(X0 + 0.002, y, Z0), V(X0 + 0.002, y, Z1), { layer: 'pale', overshoot: 0, double: 0 });
  }
  // ceiling beams: only their ends, in the walls (the ceiling is cut away)
  for (let x = -2.4; x < X1; x += 1.2) sk.block(x - 0.08, H - 0.22, Z0, x + 0.08, H, Z0 + 0.25);

  // ---- stone fireplace on the left wall
  const fz = 0.4;
  sk.block(X0, 0, fz - 0.9, X0 + 0.55, 1.1, fz - 0.55);
  sk.block(X0, 0, fz + 0.55, X0 + 0.55, 1.1, fz + 0.9);
  sk.block(X0, 0.95, fz - 0.9, X0 + 0.6, 1.25, fz + 0.9);            // lintel / mantel
  sk.block(X0, 1.25, fz - 0.6, X0 + 0.45, H, fz + 0.6);               // chimney breast
  sk.block(X0, 0, fz - 0.9, X0 + 0.9, 0.12, fz + 0.9);                // hearth
  sk.block(X0, 0.12, fz - 0.55, X0 + 0.05, 0.95, fz + 0.55, { color: PALETTE.ink2, tintRange: 0.1 }); // soot
  // stone joints
  for (let y = 0.25; y < 1.0; y += 0.22) {
    for (const z of [fz - 0.9, fz + 0.55]) sk.stroke(V(X0 + 0.551, y, z), V(X0 + 0.551, y, z + 0.35), { layer: 'pale', overshoot: 0, double: 0 });
  }
  for (let y = 1.45; y < H - 0.2; y += 0.25) sk.stroke(V(X0 + 0.451, y, fz - 0.6), V(X0 + 0.451, y, fz + 0.6), { layer: 'pale', overshoot: 0, double: 0 });
  for (const dz of [-0.2, 0.15]) sk.solid(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 10), { position: [X0 + 0.3, 0.2, fz + dz], rotation: [0, 0.3, Math.PI / 2], outline: true, strokes: false });
  const fire = flame(sk, { at: [X0 + 0.3, 0.22, fz], size: 0.42, color: PALETTE.panel }); // light strokes on the soot
  // logs stacked beside the fireplace and two candles on the mantel
  for (let i = 0; i < 8; i++) {
    sk.solid(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 10), { position: [X0 + 0.3, 0.07 + Math.floor(i / 3) * 0.13, fz + 1.15 + (i % 3) * 0.15 + (Math.floor(i / 3) % 2) * 0.07], rotation: [0, 0, Math.PI / 2], outline: true, strokes: false });
  }
  for (const dz of [-0.4, 0.45]) sk.solid(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10), { position: [X0 + 0.35, 1.35, fz + dz], outline: true, strokes: false, color: '#FFFFFF' });

  // ---- sofa facing the fire, coral blanket, coffee table with the laptop
  sofa(sk, { at: [0.75, 0, fz], ry: -Math.PI / 2, w: 2.0 });
  sk.box(0.55, 0.05, 0.75, { position: [0.62, 0.5, fz + 0.55], rotation: [0, 0.15, 0.08], color: PALETTE.accent, tintRange: 0.25 });
  // cushion leaning on the backrest (back face at x = 0.98, seat top at y = 0.475)
  sk.box(0.08, 0.38, 0.4, { position: [0.86, 0.67, fz + 0.5], rotation: [0, 0.1, -0.25], color: PALETTE.accent, tintRange: 0.25 });
  // rug
  sk.block(-1.8, 0, fz - 1.1, 0.4, 0.01, fz + 1.1, { tintRange: 0.02 });
  sk.hatchQuad(V(-1.75, 0.012, fz - 1.05), V(2.1, 0, 0), V(0, 0, 2.1), { spacing: 0.12 });
  sk.block(-1.0, 0.38, fz - 0.55, -0.15, 0.42, fz + 0.55);
  for (const [x, z] of [[-0.95, -0.5], [-0.2, -0.5], [-0.95, 0.5], [-0.2, 0.5]]) sk.block(x - 0.025, 0, fz + z - 0.025, x + 0.025, 0.38, fz + z + 0.025);
  const screen = laptop(sk, { at: [-0.42, 0.42, fz - 0.05], ry: Math.PI / 2, open: 112 });
  const mug = glassMug(sk, V(-0.5, 0.42, fz + 0.38));
  sk.box(0.25, 0.04, 0.3, { position: [-0.75, 0.44, fz - 0.35], rotation: [0, 0.4, 0] }); // a book

  // ---- armchair, shelves, a plant, skis by the window
  sk.box(0.75, 0.42, 0.75, { position: [-1.1, 0.21, 2.3] });
  sk.box(0.75, 0.5, 0.15, { position: [-1.1, 0.67, 2.62] });
  for (const s of [-1, 1]) sk.box(0.12, 0.25, 0.75, { position: [-1.1 + s * 0.32, 0.55, 2.3] });
  bookshelf(sk, { at: [2.4, 0, Z0 + 0.18], w: 1.4, h: 2.0, d: 0.3, bay: 0.7 });
  plant(sk, { at: [-2.4, 0, Z0 + 0.45], size: 1.1 });
  for (const dx of [0, 0.12]) sk.box(0.07, 1.7, 0.02, { position: [-2.0 + dx, 0.9, Z0 + 0.12], rotation: [0.12, 0, 0] });

  // ---- snow: short strokes falling behind the window
  const flakes = Array.from({ length: SNOW }, () => ({ x: sk.r(-6, 7), z: sk.r(-14, -3.2), y: sk.r(0, 6), v: sk.r(0.35, 0.7), ph: sk.r(0, 6) }));
  const snow = liveSegments(sk.dynamic, SNOW, { width: 1.3, color: PALETTE.stone, opacity: 0.75 });

  return finishScene(sk, {
    name: 'chalet',
    screen,
    shots: {
      desk: { pos: V(0.95, 1.45, 1.05), target: V(-1.0, 0.6, 0.2), fov: 45 },
      room: { pos: V(6.4, 6.0, 7.6), target: V(-0.4, 0.8, 0.1) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      fire.update(time, camera);
      snow((i, a, b) => {
        const f = flakes[i];
        const y = 6 - ((time * f.v + f.y) % 6);
        const x = f.x + Math.sin(time * 0.7 + f.ph) * 0.15;
        a.set(x, y, f.z);
        b.set(x + 0.02, y - 0.05, f.z);
      });
    },
  });
}

function mountains(sk) {
  const peaks = (z, h, n, seed, layer) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = -260 + (520 * i) / n;
      const k = Math.abs(Math.sin(i * 1.3 + seed)) ** 1.5;
      pts.push(V(x, h * (0.3 + 0.7 * k), z));
    }
    sk.polyline(pts, { layer });
    // snow line: a dashed contour under each summit
    for (let i = 1; i < n; i++) {
      if (pts[i].y > pts[i - 1].y && pts[i].y > pts[i + 1].y) {
        const p = pts[i];
        sk.polyline([V(p.x - h * 0.25, p.y - h * 0.22, z), V(p.x - h * 0.08, p.y - h * 0.15, z), V(p.x + h * 0.05, p.y - h * 0.24, z), V(p.x + h * 0.22, p.y - h * 0.18, z)], { layer: 'pale' });
      }
    }
  };
  peaks(-140, 60, 16, 0.4, 'ink');
  peaks(-220, 95, 12, 2.1, 'pale');
  sk.stroke(V(-300, 0, -120), V(300, 0, -120), { layer: 'pale', double: 0, overshoot: 0 });
  // pines on the slope below the chalet
  [[-5, -9, 4], [-2.5, -12, 5], [1, -10, 4.5], [4, -13, 5.5], [6.5, -9.5, 4], [-7, -15, 6], [9, -16, 6]].forEach(([x, z, h]) => {
    for (let k = 0; k < 3; k++) {
      sk.solid(new THREE.ConeGeometry(h * (0.3 - k * 0.07), h * 0.4, 10), { position: [x, h * (0.3 + k * 0.22), z], outline: true, strokes: false });
    }
  });
}
