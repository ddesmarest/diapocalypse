// Scene "cafe" (part 2): a New York coffee bar. Brick wall with a chalkboard menu,
// long wooden counter with an espresso machine and Edison bulbs, stools and small
// tables, a storefront window on a street of brownstones with fire escapes and a
// rooftop water tower. Our laptop sits on a table by the window, next to the glass
// mug (its level follows the progress through the deck).

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import {
  laptop, glassMug, cafeChair, stool, roundTable, pendant, person, plant,
} from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, floorGrid, V } from './common.js';
import { PALETTE } from '../palette.js';

const H = 3.6; // tall New York ceiling

export function build() {
  const sk = new Sketch(1931);
  const X0 = -4, X1 = 4.2, Z0 = -3, Z1 = 3.6, T = 0.18;

  // ---- street seen through the window (drawn first: the far background)
  street(sk, Z0 - T);

  // ---- shell
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  floorGrid(sk, X0, Z0, X1, Z1, 0.3);
  const shop = { a0: -3.3, a1: 3.6, y0: 0.4, y1: 3.05 };
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H, openings: [shop] });
  glazing(sk, { axis: 'x', ...shop, c: Z0 - T / 2, nx: 4, ny: 1, bar: 0.05 });
  sk.block(shop.a0, 2.45, Z0 - T / 2 - 0.02, shop.a1, 2.5, Z0 - T / 2 + 0.02); // transom bar
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });
  bricks(sk, X0 + 0.002, Z0, Z1, H);

  // coral awning outside, above the window: the scene's single touch of color
  sk.box(shop.a1 - shop.a0 + 0.3, 0.04, 1.2, {
    position: [(shop.a0 + shop.a1) / 2, 3.18, Z0 - T - 0.55], rotation: [-0.32, 0, 0], color: PALETTE.accent, tintRange: 0.25,
  });
  for (let x = shop.a0 - 0.15; x < shop.a1 + 0.1; x += 0.35) {
    const y = 3.18 - 0.6 * Math.sin(0.32) - 0.02, z = Z0 - T - 0.55 - 0.6 * Math.cos(0.32);
    sk.polyline([V(x, y, z), V(x + 0.175, y - 0.1, z), V(x + 0.35, y, z)], { layer: 'pale' });
  }

  // ---- chalkboard menu on the brick wall
  chalkboard(sk, X0 + 0.02, 1.75, 2.75, -1.6, 0.9);

  // ---- back counter, espresso machine, grinder
  sk.block(X0, 0, -2.4, X0 + 0.6, 0.9, 2.6);
  for (let z = -2.4 + 0.6; z < 2.6; z += 0.6) sk.stroke(V(X0 + 0.601, 0.05, z), V(X0 + 0.601, 0.85, z), { layer: 'pale', double: 0 });
  espressoMachine(sk, X0 + 0.32, 0.9, 0.2);
  grinder(sk, X0 + 0.3, 0.9, 1.1);
  for (let i = 0; i < 4; i++) {
    sk.solid(new THREE.CylinderGeometry(0.035, 0.03, 0.07, 16), { position: [X0 + 0.25, 0.935, -1.1 + i * 0.1], outline: true, edgeOpts: { threshold: 40 } });
  }

  // ---- bar counter with plank front
  const bx0 = -2.9, bx1 = -2.35, bz0 = -2.0, bz1 = 2.3, BH = 1.05;
  sk.block(bx0, 0, bz0, bx1, BH - 0.05, bz1);
  sk.block(bx0 - 0.05, BH - 0.05, bz0 - 0.05, bx1 + 0.12, BH, bz1 + 0.05);
  for (let z = bz0 + 0.12; z < bz1; z += 0.12) sk.stroke(V(bx1 + 0.001, 0.08, z), V(bx1 + 0.001, BH - 0.08, z), { layer: 'pale', overshoot: 0, double: 0 });
  sk.block(bx0 + 0.05, BH, 1.4, bx0 + 0.35, BH + 0.2, 1.75); // register
  // cake stand under a glass dome
  sk.solid(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), {
    position: [bx0 + 0.3, BH + 0.03, -1.2], outline: true, strokes: false, color: '#FFFFFF',
  });

  // ---- Edison bulbs over the bar and the tables
  for (const z of [-1.5, -0.5, 0.5, 1.5]) pendant(sk, { at: [-2.6, H, z], drop: 1.25 });
  for (const [x, z] of [[0.6, -2.2], [2.2, -2.1], [1.8, 0.4], [3.1, 1.8]]) pendant(sk, { at: [x, H, z], drop: 1.55 });

  // ---- stools and people at the bar; the barista
  for (const z of [-1.4, -0.5, 0.4, 1.3]) stool(sk, { at: [-1.9, 0, z] });
  person(sk, { at: [-1.85, 0, -0.5], ry: -Math.PI / 2, pose: 'sit', seat: 0.78, arms: 'cup' });
  person(sk, { at: [-1.9, 0, 1.3], ry: -Math.PI / 2, pose: 'sit', seat: 0.78, arms: 'lap' });
  person(sk, { at: [-1.75, 0, 2.05], ry: -Math.PI / 2 - 0.3, arms: 'chat' });
  person(sk, { at: [-3.15, 0, 0.25], ry: Math.PI / 2, arms: 'cup' });

  // ---- tables. Ours: by the window, laptop facing +z, chair at +z
  roundTable(sk, { at: [0.6, 0, -2.25], r: 0.34 });
  const screen = laptop(sk, { at: [0.58, 0.74, -2.27], open: 106 });
  const mug = glassMug(sk, V(0.86, 0.74, -2.12));
  cafeChair(sk, { at: [0.6, 0, -1.6] });

  roundTable(sk, { at: [2.2, 0, -2.2] });
  cafeChair(sk, { at: [2.2, 0, -1.6] });
  person(sk, { at: [2.2, 0, -1.58], ry: Math.PI, pose: 'sit', arms: 'cup' });
  roundTable(sk, { at: [1.8, 0, 0.4] });
  cafeChair(sk, { at: [1.2, 0, 0.4], ry: -Math.PI / 2 });
  cafeChair(sk, { at: [2.4, 0, 0.4], ry: Math.PI / 2 });
  person(sk, { at: [1.18, 0, 0.4], ry: Math.PI / 2, pose: 'sit', arms: 'lap' });
  person(sk, { at: [2.42, 0, 0.4], ry: -Math.PI / 2, pose: 'sit', arms: 'cup' });
  roundTable(sk, { at: [3.1, 0, 1.8] });
  cafeChair(sk, { at: [3.1, 0, 2.4] });
  cafeChair(sk, { at: [3.1, 0, 1.2], ry: Math.PI });
  plant(sk, { at: [3.75, 0, -2.6], size: 1.3 });

  // hatched shadow under our table
  sk.hatch((x, z) => (x - 0.65) ** 2 + (z + 2.15) ** 2 < 0.36 ** 2, [0.25, -2.55, 1.05, -1.75]);

  return finishScene(sk, {
    name: 'cafe',
    screen,
    shots: {
      desk: { pos: V(1.75, 1.65, -0.75), target: V(0.3, 0.95, -2.45) },
      room: { pos: V(6.8, 7.2, 8.2), target: V(-0.4, 0.6, -0.2) },
    },
    update: (progress, time, camera) => mug.update(progress, time, camera),
  });
}

// Running-bond brick joints on the inner face of the wall x = x.
function bricks(sk, x, z0, z1, h) {
  const course = 0.075, len = 0.23;
  for (let y = course, row = 0; y < h; y += course, row++) {
    sk.segments.pale.push(x, y, z0, x, y, z1);
    for (let z = z0 + (row % 2 ? len / 2 : 0); z < z1; z += len) sk.segments.pale.push(x, y - course, z, x, y, z);
  }
}

function chalkboard(sk, x, y0, y1, z0, z1) {
  sk.block(x, y0, z0, x + 0.04, y1, z1, { color: PALETTE.ink2, tintRange: 0.1 });
  const fx = x + 0.042;
  const C = (y, za, zb) => sk.stroke(V(fx, y, za), V(fx, y, zb), { layer: 'chalk', double: 0, overshoot: 0.3 });
  C(y1 - 0.15, z0 + 0.6, z1 - 0.6); // title
  C(y1 - 0.19, z0 + 0.75, z1 - 0.75);
  for (let i = 0; i < 6; i++) {
    const y = y1 - 0.32 - i * 0.1;
    C(y, z0 + 0.15, z0 + 0.15 + sk.r(0.5, 1.0));
    C(y, z1 - 0.32, z1 - 0.15); // price
  }
  // a little cup doodle
  const cz = (z0 + z1) / 2 + 0.55, cy = y0 + 0.2, pts = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    pts.push(V(fx, cy + Math.sin(a) * 0.08 + 0.08, cz + Math.cos(a) * 0.1));
  }
  sk.polyline(pts, { layer: 'chalk' });
  sk.polyline([V(fx, cy + 0.08, cz - 0.1), V(fx, cy + 0.08, cz + 0.1)], { layer: 'chalk' });
}

function espressoMachine(sk, x, y, z) {
  // coral body: the scene's touch of color seen from inside (the awning is outside)
  sk.box(0.5, 0.42, 0.75, { position: [x, y + 0.21, z], color: PALETTE.accent, tintRange: 0.25 });
  sk.box(0.5, 0.05, 0.78, { position: [x, y + 0.445, z] });
  sk.box(0.3, 0.025, 0.7, { position: [x + 0.13, y + 0.06, z] }); // drip tray
  for (const dz of [-0.2, 0.2]) {
    sk.solid(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 18), { position: [x + 0.27, y + 0.24, z + dz], outline: true, edgeOpts: { threshold: 40 } });
    sk.box(0.16, 0.025, 0.03, { position: [x + 0.36, y + 0.19, z + dz] }); // portafilter handle
    sk.solid(new THREE.CylinderGeometry(0.035, 0.03, 0.065, 14), { position: [x + 0.27, y + 0.105, z + dz], outline: true, edgeOpts: { threshold: 40 } });
  }
  // steam wand and gauges
  sk.polyline([V(x + 0.26, y + 0.3, z + 0.34), V(x + 0.3, y + 0.2, z + 0.36), V(x + 0.31, y + 0.1, z + 0.36)]);
  for (const dz of [-0.12, 0.12]) {
    sk.solid(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 18), { position: [x + 0.255, y + 0.36, z + dz], rotation: [0, 0, Math.PI / 2], outline: true, strokes: false, color: '#FFFFFF' });
  }
  // cups warming on top
  for (let i = 0; i < 5; i++) {
    sk.solid(new THREE.CylinderGeometry(0.035, 0.028, 0.06, 14), { position: [x - 0.05 + (i % 2) * 0.09, y + 0.5, z - 0.25 + i * 0.12], outline: true, edgeOpts: { threshold: 40 } });
  }
}

function grinder(sk, x, y, z) {
  sk.box(0.18, 0.3, 0.2, { position: [x, y + 0.15, z] });
  const hopper = new THREE.LatheGeometry([new THREE.Vector2(0.04, 0), new THREE.Vector2(0.1, 0.2), new THREE.Vector2(0.1, 0.22)], 20);
  sk.solid(hopper, { position: [x, y + 0.3, z], outline: true, edgeOpts: { threshold: 40 }, material: new THREE.MeshBasicMaterial({ color: PALETTE.paper, transparent: true, opacity: 0.6, depthWrite: false }) });
}

// Sidewalk, street, a parked car and a row of brownstones with fire escapes and
// a rooftop water tower, beyond the storefront (z < zFace).
function street(sk, zFace) {
  const xa = -40, xb = 40;
  const curb = zFace - 3.5, far = zFace - 13;
  sk.stroke(V(xa, 0, curb), V(xb, 0, curb), { layer: 'pale', double: 0 });
  sk.stroke(V(xa, 0.15, curb), V(xb, 0.15, curb), { layer: 'pale', double: 0 });
  for (let x = xa; x < xb; x += 6) sk.stroke(V(x, 0, curb - 4.8), V(x + 3, 0, curb - 4.8), { layer: 'pale', double: 0 });
  sk.stroke(V(xa, 0, far + 2), V(xb, 0, far + 2), { layer: 'pale', double: 0 });
  // lamp post and a hydrant on our sidewalk
  sk.solid(new THREE.CylinderGeometry(0.07, 0.09, 4.5, 12), { position: [-1.8, 2.25, curb + 0.5], outline: true, strokes: false });
  sk.box(0.9, 0.08, 0.12, { position: [-1.5, 4.5, curb + 0.5] });
  sk.solid(new THREE.CylinderGeometry(0.15, 0.2, 0.45, 10), { position: [-1.5, 4.32, curb + 0.5], outline: true, strokes: false });
  sk.solid(new THREE.CylinderGeometry(0.12, 0.14, 0.6, 12), { position: [2.6, 0.3, curb + 0.4], outline: true, edgeOpts: { threshold: 40 } });
  // a parked car
  const cz = curb - 1.2;
  sk.box(4.4, 0.75, 1.8, { position: [-4.5, 0.65, cz] });
  sk.box(2.4, 0.6, 1.6, { position: [-4.7, 1.32, cz], rotation: [0, 0, 0] });
  for (const dx of [-1.4, 1.3]) {
    sk.solid(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 18), { position: [-4.5 + dx, 0.33, cz + 0.85], rotation: [Math.PI / 2, 0, 0], outline: true, strokes: false });
  }
  // brownstones: 7 m wide, 4 storeys, stoops, cornices
  const zb = far;
  for (let i = -3; i <= 3; i++) {
    const x0 = i * 7.2 - 3.5, x1 = x0 + 7, top = 13 + (i % 2) * 1.2;
    sk.block(x0, 0, zb - 0.6, x1, top, zb);
    sk.block(x0 - 0.15, top, zb - 0.6, x1 + 0.15, top + 0.5, zb + 0.35); // cornice
    for (let f = 0; f < 4; f++) {
      const wy = 1.9 + f * 2.9 + (f === 0 ? 0.3 : 0);
      for (let k = 0; k < 3; k++) {
        const wx = x0 + 1.1 + k * 1.9;
        if (f === 0 && k === 0) continue; // the entrance
        sk.block(wx, wy, zb, wx + 1.0, wy + 1.7, zb + 0.08);
        sk.stroke(V(wx + 0.5, wy, zb + 0.081), V(wx + 0.5, wy + 1.7, zb + 0.081), { layer: 'pale', double: 0 });
      }
    }
    // stoop: steps up to the entrance
    for (let s = 0; s < 6; s++) sk.block(x0 + 0.9, 0, zb + 2.4 - s * 0.4, x0 + 2.4, 0.2 * (s + 1), zb + 2.0 - s * 0.4 + 0.4);
    sk.block(x0 + 1.1, 1.3, zb, x0 + 2.2, 3.6, zb + 0.06); // door
    if (i === 0 || i === 2) fireEscape(sk, x0 + 3, x0 + 6.6, zb, top);
    if (i === -1) waterTower(sk, x0 + 3.5, top + 0.5, zb - 3.2);
  }
}

function fireEscape(sk, x0, x1, zb, top) {
  const d = 1.1;
  for (let f = 1; f < 4; f++) {
    const y = 1.6 + f * 2.9;
    if (y > top - 1) break;
    sk.block(x0, y, zb, x1, y + 0.06, zb + d);
    // railing
    sk.polyline([V(x0, y + 0.9, zb + d), V(x1, y + 0.9, zb + d)]);
    for (let x = x0; x <= x1 + 1e-6; x += 0.45) sk.stroke(V(x, y, zb + d), V(x, y + 0.9, zb + d), { layer: 'pale', overshoot: 0, double: 0 });
    // diagonal stair to the floor below
    if (f > 1) {
      const a = V(x0 + 0.4, y, zb + d * 0.5), b = V(x1 - 0.6, y - 2.9, zb + d * 0.5);
      sk.polyline([a, b]);
      sk.polyline([a.clone().add(V(0, 0, 0.35)), b.clone().add(V(0, 0, 0.35))], { layer: 'pale' });
      for (let k = 1; k < 12; k++) {
        const p = a.clone().lerp(b, k / 12);
        sk.stroke(p, p.clone().add(V(0, 0, 0.35)), { layer: 'pale', overshoot: 0, double: 0 });
      }
    }
  }
}

function waterTower(sk, x, y, z) {
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sk.stroke(V(x + dx * 1.1, y, z + dz * 1.1), V(x + dx * 0.9, y + 2.2, z + dz * 0.9));
  sk.block(x - 1.3, y + 2.2, z - 1.3, x + 1.3, y + 2.35, z + 1.3);
  const tank = new THREE.CylinderGeometry(1.25, 1.35, 3.2, 28);
  sk.solid(tank, { position: [x, y + 3.95, z], outline: true, edgeOpts: { threshold: 40 } });
  for (const k of [0.25, 0.5, 0.75]) {
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r = 1.35 - 0.1 * k + 0.01;
      pts.push(V(x + Math.cos(a) * r, y + 2.35 + 3.2 * k, z + Math.sin(a) * r));
    }
    sk.polyline(pts, { layer: 'pale' });
  }
  sk.solid(new THREE.ConeGeometry(1.4, 1.1, 28), { position: [x, y + 6.1, z], outline: true, edgeOpts: { threshold: 40 } });
}
