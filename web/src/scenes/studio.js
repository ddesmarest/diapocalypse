// Scene "studio": an architect's office. A long table under the window with our
// laptop, a drafting board with a drawing in progress, models on a plinth, rolled
// plans, shelves. Outside, a building site: concrete frame and a coral tower crane
// whose jib turns slowly.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, bookshelf, officeChair, person, pendant, plant, sub } from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, floorGrid, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -3.6, X1 = 3.6, Z0 = -3, Z1 = 3.2, H = 3.2, T = 0.25;
const MX = 3, MZ = -19, TOP = 7; // crane mast position and height

export function build() {
  const sk = new Sketch(1919); // Bauhaus

  site(sk);

  // ---- shell: concrete floor, window band, left wall
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  floorGrid(sk, X0, Z0, X1, Z1, 0.9);
  const win = { a0: -3.1, a1: 3.1, y0: 0.85, y1: 2.85 };
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H, openings: [win] });
  glazing(sk, { axis: 'x', ...win, c: Z0 - T / 2, nx: 4, ny: 1, bar: 0.05 });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });

  // ---- long table under the window: laptop, mug, trace paper, scale ruler
  const TY = 0.75;
  sk.block(-2.6, TY - 0.04, Z0 + 0.05, 1.4, TY, Z0 + 0.85);
  for (const x of [-2.5, 1.3]) sk.block(x - 0.03, 0, Z0 + 0.12, x + 0.03, TY - 0.04, Z0 + 0.78);
  const screen = laptop(sk, { at: [-0.3, TY, Z0 + 0.42], open: 108 });
  const mug = glassMug(sk, V(0.05, TY, Z0 + 0.6));
  sk.box(0.6, 0.002, 0.45, { position: [-1.3, TY + 0.001, Z0 + 0.45], rotation: [0, -0.15, 0], color: '#FFFFFF' });
  sk.polyline([V(-1.5, TY + 0.003, Z0 + 0.35), V(-1.15, TY + 0.003, Z0 + 0.32), V(-1.1, TY + 0.003, Z0 + 0.55), V(-1.45, TY + 0.003, Z0 + 0.58), V(-1.5, TY + 0.003, Z0 + 0.35)], { layer: 'pale' });
  sk.box(0.3, 0.015, 0.03, { position: [-0.95, TY + 0.01, Z0 + 0.7], rotation: [0, 0.6, 0] });
  officeChair(sk, { at: [-0.25, 0, Z0 + 1.35], ry: 0.1 });

  // ---- drafting board, tilted, with a sheet and a parallel rule
  const bx = 2.3, bz = -1.2;
  for (const s of [-1, 1]) sk.polyline([V(bx + s * 0.55, 0, bz - 0.4), V(bx + s * 0.55, 0.85, bz), V(bx + s * 0.55, 0, bz + 0.4)]);
  const board = sk.box(1.2, 0.03, 0.85, { position: [bx, 0.95, bz], rotation: [0.35, 0, 0] });
  board.updateWorldMatrix(true, false);
  const B = (x, z) => new THREE.Vector3(x, 0.017, z).applyMatrix4(board.matrixWorld);
  sk.polyline([B(-0.45, -0.3), B(0.45, -0.3), B(0.45, 0.3), B(-0.45, 0.3), B(-0.45, -0.3)]);
  // a floor plan in progress on the sheet
  sk.polyline([B(-0.35, -0.2), B(0.2, -0.2), B(0.2, 0.05), B(0.35, 0.05), B(0.35, 0.2), B(-0.35, 0.2), B(-0.35, -0.2)]);
  sk.polyline([B(-0.1, -0.2), B(-0.1, 0.2)], { layer: 'pale' });
  sk.polyline([B(-0.35, 0.0), B(-0.1, 0.0)], { layer: 'pale' });
  sk.box(1.15, 0.02, 0.05, { position: B(0, 0.12).toArray(), rotation: [0.35, 0, 0] });
  sk.box(0.42, 0.42, 0.42, { position: [bx + 0.9, 0.21, bz + 0.6] });              // stool
  person(sk, { at: [bx, 0, bz + 1.0], ry: Math.PI, arms: 'type', reach: 0.42, handY: 1.0 });

  // ---- models on a plinth: a little block city
  sk.block(-3.3, 0, 0.8, -1.9, 0.9, 2.2);
  const blocks = [[-3.1, 1.0, 0.25, 0.4, 0.3], [-2.75, 1.0, 0.3, 0.25, 0.2], [-2.4, 1.2, 0.2, 0.55, 0.25], [-2.15, 1.6, 0.25, 0.3, 0.3], [-3.0, 1.75, 0.35, 0.18, 0.35], [-2.55, 1.9, 0.3, 0.12, 0.2]];
  for (const [x, z, w, h, d] of blocks) sk.box(w, h, d, { position: [x, 0.9 + h / 2, z], color: '#FFFFFF', tintRange: 0.2 });
  // rolled plans in a bin
  sk.solid(new THREE.CylinderGeometry(0.18, 0.16, 0.5, 18, 1, true), { position: [1.9, 0.25, Z0 + 0.5], outline: true, edgeOpts: { threshold: 40 } });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.1;
    sk.solid(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 10), { position: [1.9 + Math.cos(a) * 0.08, 0.5, Z0 + 0.5 + Math.sin(a) * 0.08], rotation: [Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12], outline: true, strokes: false });
  }
  bookshelf(sk, { at: [X0 + 0.17, 0, -1.4], ry: Math.PI / 2, w: 2.2, h: 2.2, d: 0.3, bay: 0.75, shelf: 0.42 });
  for (const x of [-2.2, 2.4]) pendant(sk, { at: [x, H, -1.2], drop: 1.2 });
  plant(sk, { at: [3.1, 0, Z0 + 0.45], size: 1.2 });
  // pinned sheets on the left wall
  for (const [z, y] of [[0.6, 1.7], [1.35, 1.8], [2.1, 1.65]]) sk.box(0.005, 0.55, 0.42, { position: [X0 + 0.003, y, z], color: '#FFFFFF' });

  // ---- the crane jib (own drawing, turns)
  const jib = sub(2019, (s) => {
    s.box(26, 0.9, 0.9, { position: [7, 0, 0], color: PALETTE.accent, tintRange: 0.25 });
    for (let x = -6; x < 20; x += 1.2) s.stroke(V(x, -0.45, 0.46), V(x + 1.2, 0.45, 0.46), { overshoot: 0, double: 0 });
    s.box(3, 2.5, 2.5, { position: [-4.5, -1.2, 0], color: PALETTE.ink2, tintRange: 0.2 }); // counterweight
    s.box(1.6, 1.6, 1.6, { position: [0, -1.2, 1.5] });                                    // cab
    s.solid(new THREE.ConeGeometry(0.9, 4, 4), { position: [0, 2.6, 0], outline: true });
    s.stroke(V(0, 4.6, 0), V(22, 0.6, 0), { double: 0 });
    s.stroke(V(0, 4.6, 0), V(-6, 0.6, 0), { double: 0 });
    s.stroke(V(14, -0.45, 0), V(14, -9, 0), { double: 0 });                                  // hoist cable
    s.box(1.5, 0.6, 1.5, { position: [14, -9.3, 0] });
  }, { outline: 0.08 });
  jib.position.set(MX, TOP + 1, MZ);
  sk.dynamic.add(jib);

  return finishScene(sk, {
    name: 'studio',
    screen,
    shots: {
      desk: { pos: V(0.9, 1.75, -0.3), target: V(-0.35, 1.6, -8), fov: 55 },
      room: { pos: V(7.2, 6.6, 8.6), target: V(-0.2, 1.0, -0.6) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      jib.rotation.y = 0.6 + 0.5 * Math.sin(time * 0.08);
    },
  });
}

// Building site: a concrete frame going up and the crane mast.
function site(sk) {
  const L = (a, b, layer = 'pale') => sk.stroke(a, b, { layer, double: 0, overshoot: 0 });
  L(V(-200, 0, -60), V(200, 0, -60));
  // hoarding along the street
  sk.block(-30, 0, -12.2, 30, 2.4, -12);
  for (let x = -30; x < 30; x += 2.5) L(V(x, 0.1, -11.99), V(x, 2.3, -11.99));
  // concrete frame: 6 floors × 7 bays, the top floor unfinished
  const x0 = -22, z0 = -16, z1 = -26, bays = 6, fl = 4;
  for (let f = 0; f <= fl; f++) {
    const y = f * 3.3, w = f === fl ? 4 : bays;
    sk.block(x0, y, z1, x0 + w * 4, y + 0.3, z0);
    if (f === fl) continue;
    for (let i = 0; i <= bays; i++) for (const z of [z0, (z0 + z1) / 2, z1]) {
      if (f === fl - 1 && i > 4) continue;
      L(V(x0 + i * 4, y + 0.3, z), V(x0 + i * 4, y + 3.3, z), 'ink');
    }
  }
  // formwork props on the top
  for (let x = x0 + 16.5; x < x0 + 24; x += 1.5) L(V(x, fl * 3.3 - 3.0, z0), V(x, fl * 3.3 - 3.0 - 2.7, z0));
  // crane mast: lattice tower
  const mx = MX, mz = MZ, top = TOP;
  for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) L(V(mx + dx, 0, mz + dz), V(mx + dx, top, mz + dz), 'ink');
  for (let y = 0; y < top; y += 1.6) {
    L(V(mx - 0.8, y, mz + 0.8), V(mx + 0.8, y + 1.6, mz + 0.8));
    L(V(mx + 0.8, y, mz + 0.8), V(mx + 0.8, y + 1.6, mz - 0.8));
  }
  sk.block(mx - 2.5, 0, mz - 2.5, mx + 2.5, 1, mz + 2.5);
}
