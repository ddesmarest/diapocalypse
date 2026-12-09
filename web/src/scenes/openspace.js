// Scene "openspace" (part 1): an office floor with rows of cubicles, a wall
// clock showing the real time, windows, pendant lights and colleagues.
// Our cubicle is centered on x = 0, its desk against the partition at z = -0.6,
// with a desktop computer (tower + monitor) facing +z.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { place, monitor, glassMug, keyboard, mouse, tower, officeChair, plant, person, wallClock } from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, floorGrid, V } from './common.js';

const H = 3.2; // wall height
const PH = 1.2; // partition height
const PT = 0.05; // partition thickness
const TOP = 0.74;

export function build() {
  const sk = new Sketch(1974);
  const X0 = -5.5, X1 = 5.5, Z0 = -4, Z1 = 4.6, T = 0.15;

  // ---- shell: floor with carpet tiles, back wall with a window band, left wall with a door
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  floorGrid(sk, X0, Z0, X1, Z1, 0.6);
  const bands = [{ a0: -5.1, a1: -1.0, y0: 0.9, y1: 2.6 }, { a0: 1.4, a1: 5.1, y0: 0.9, y1: 2.6 }];
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H, openings: bands });
  for (const b of bands) glazing(sk, { axis: 'x', ...b, c: Z0 - T / 2, nx: 4, ny: 1 });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H, openings: [{ a0: 2.4, a1: 3.4, y0: 0, y1: 2.15 }] });
  // door leaf, ajar
  sk.box(0.04, 2.1, 0.95, { position: [X0 + 0.3, 1.05, 2.55], rotation: [0, -0.6, 0] });
  // a structural column
  sk.block(2.55, 0, 1.25, 2.95, H, 1.65);

  // ---- clock on the back wall, between the windows (real time)
  const clock = wallClock(sk, { at: [0.2, 2.3, Z0], r: 0.32 });

  // ---- cubicle rows: A (ours, facing +z), B (back to back with A, facing -z), C (front, facing +z)
  const xs = [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5];
  cubicleRow(sk, xs, -0.6, 0.9);
  cubicleRow(sk, xs, -0.6, -2.1);
  cubicleRow(sk, xs.slice(0, 4), 2.3, 3.8);

  let screen = null, mug = null;
  const centers = [-3.6, -1.8, 0, 1.8, 3.6];
  centers.forEach((cx, i) => {
    // row A
    if (cx === 0) {
      ({ screen, mug } = workstation(sk, { cx, zBack: -0.6, dir: 1, on: true }));
      tower(sk, { at: [0.6, 0, -0.32] });
    } else {
      workstation(sk, { cx, zBack: -0.6, dir: 1 });
      if (i === 1 || i === 4) person(sk, { at: [cx + 0.05, 0, 0.565], ry: Math.PI, pose: 'sit', seat: 0.52, arms: 'type', reach: 0.4, handY: TOP + 0.02 });
    }
    // row B
    workstation(sk, { cx, zBack: -0.6, dir: -1 });
    if (i === 0 || i === 3) person(sk, { at: [cx - 0.05, 0, -1.765], ry: 0, pose: 'sit', seat: 0.52, arms: 'type', reach: 0.4, handY: TOP + 0.02 });
  });
  [-3.6, -1.8, 0].forEach((cx, i) => {
    workstation(sk, { cx, zBack: 2.3, dir: 1 });
    if (i === 1) person(sk, { at: [cx, 0, 3.465], ry: Math.PI, pose: 'sit', seat: 0.52, arms: 'type', reach: 0.4, handY: TOP + 0.02 });
  });

  // ---- pendant lights over the rows
  for (const z of [-0.6, 3.0]) {
    for (const x of [-3.6, -1.2, 1.2, 3.6]) {
      sk.box(1.2, 0.05, 0.18, { position: [x, 2.75, z] });
      for (const dx of [-0.5, 0.5]) sk.stroke(V(x + dx, 2.775, z), V(x + dx, H, z), { overshoot: 0, double: 0 });
    }
  }

  // ---- colleagues in the aisle, plants
  person(sk, { at: [-2.4, 0, 1.4], ry: Math.PI / 2, arms: 'chat' });
  person(sk, { at: [-1.75, 0, 1.45], ry: -Math.PI / 2, arms: 'cup' });
  person(sk, { at: [1.3, 0, 1.5], ry: -Math.PI / 2, pose: 'walk' });
  plant(sk, { at: [X0 + 0.4, 0, Z0 + 0.4], size: 1.4 });
  plant(sk, { at: [X1 - 0.5, 0, Z0 + 0.45], size: 1.4 });
  plant(sk, { at: [4.4, 0, 3.0], size: 1.2 });

  // ---- hatched shadows under our desk
  sk.hatch((x, z) => x > -0.8 && x < 0.9 && z > -0.55 && z < 0.2, [-0.8, -0.55, 0.9, 0.2]);

  return finishScene(sk, {
    name: 'openspace',
    screen,
    shots: {
      desk: { pos: V(0.75, 1.62, 1.3), target: V(0.0, 1.2, -0.7) },
      room: { pos: V(8.5, 7.8, 10.5), target: V(-0.2, 0.4, 0.2) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      clock.update();
    },
  });
}

// Partitions of a row of cubicles: one panel along x at zBack, and side panels at
// every x boundary from zBack toward zFront. Fabric shown as hatching.
function cubicleRow(sk, xs, zBack, zFront) {
  const xa = xs[0], xb = xs[xs.length - 1];
  sk.block(xa, 0, zBack - PT / 2, xb, PH, zBack + PT / 2);
  const dir = Math.sign(zFront - zBack);
  sk.hatchQuad(V(xa, 0.05, zBack + (dir * PT) / 2), V(xb - xa, 0, 0), V(0, PH - 0.1, 0), { spacing: 0.09 });
  for (const x of xs) {
    const z0 = Math.min(zBack, zFront), z1 = Math.max(zBack, zFront);
    sk.block(x - PT / 2, 0, z0, x + PT / 2, PH, z1);
  }
}

// Desk, monitor, keyboard and chair in a cubicle; dir = +1 faces +z, -1 faces -z.
// Returns the screen spec and, for ours (on), the glass mug.
function workstation(sk, { cx, zBack, dir, on = false }) {
  const ry = dir > 0 ? 0 : Math.PI;
  const { g, W } = place(sk, { at: [cx, 0, zBack + dir * (PT / 2 + 0.36)], ry });
  // desk (local frame: the desk is centered, the user sits at +z)
  sk.box(1.6, 0.035, 0.7, { parent: g, position: [0, TOP - 0.0175, 0] });
  for (const x of [-0.76, 0.76]) sk.box(0.04, TOP - 0.035, 0.62, { parent: g, position: [x, (TOP - 0.035) / 2, 0] });
  const local = (x, z) => W(x, 0, z);
  const at = (x, z) => { const p = local(x, z); return [p.x, TOP, p.z]; };
  const spec = monitor(sk, { at: at(0, -0.17), ry, off: !on });
  keyboard(sk, { at: at(-0.04, 0.14), ry });
  mouse(sk, { at: at(0.35, 0.15), ry });
  // a stack of sheets; on our desk, the glass mug behind the mouse
  sk.box(0.21, 0.02, 0.3, { position: at(-0.55, 0.05).map((v, i) => (i === 1 ? TOP + 0.01 : v)), rotation: [0, ry + 0.15, 0] });
  const c = local(0.05, 0.78);
  officeChair(sk, { at: [c.x, 0, c.z], ry: ry + (on ? 0.25 : 0.05) });
  const mug = on ? glassMug(sk, V(...at(0.5, -0.22))) : null;
  return { screen: spec, mug };
}
