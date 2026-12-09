// Scene "workshop": a watchmaker's workshop. A high bench under the window with a
// magnifier on an arm, tiny gears and tools, drawers; a wall of clocks all showing
// the real time (one in coral), a grandfather clock whose pendulum swings. Our
// monitor stands on the bench beside the magnifier.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { monitor, keyboard, glassMug, wallClock, bookshelf, sub, plant } from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -3.2, X1 = 3.2, Z0 = -2.6, Z1 = 3.0, H = 2.9, T = 0.25;
const BY = 0.95; // bench height (watchmakers work high)

export function build() {
  const sk = new Sketch(1755); // the lever escapement

  // ---- outside: a street of old houses through the window
  for (let i = -3; i <= 3; i++) {
    const x0 = i * 4.2 - 2, h = 7 + (i % 2) * 1.5;
    sk.block(x0, 0, -14, x0 + 4, h, -13.6);
    sk.solid(new THREE.CylinderGeometry(0.01, 3.0, 2.2, 4, 1), { position: [x0 + 2, h + 1.1, -13.8], rotation: [0, Math.PI / 4, 0], scale: [0.95, 1, 0.25], outline: true });
    for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) sk.block(x0 + 0.7 + k * 1.7, 2.5 + f * 2.6, -13.6, x0 + 1.6 + k * 1.7, 4.0 + f * 2.6, -13.55);
  }
  sk.stroke(V(-20, 0, -11), V(20, 0, -11), { layer: 'pale', double: 0, overshoot: 0 });

  // ---- shell: parquet, window over the bench, left wall
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  for (let x = X0 + 0.15; x < X1; x += 0.15) sk.stroke(V(x, 0.001, Z0), V(x, 0.001, Z1), { layer: 'pale', overshoot: 0, double: 0 });
  const win = { a0: -1.5, a1: 1.5, y0: 1.25, y1: 2.6 };
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H, openings: [win] });
  glazing(sk, { axis: 'x', ...win, c: Z0 - T / 2, nx: 3, ny: 2, bar: 0.04 });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });

  // ---- bench with drawers and a raised edge
  sk.block(-2.0, BY - 0.05, Z0, 2.0, BY, Z0 + 0.75);
  sk.block(-2.0, BY, Z0 + 0.72, 2.0, BY + 0.025, Z0 + 0.75);
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -2.0 : 1.2, x1 = side < 0 ? -1.2 : 2.0;
    sk.block(x0, 0, Z0, x1, BY - 0.05, Z0 + 0.7);
    for (let k = 0; k < 6; k++) {
      const y = 0.08 + k * 0.14;
      sk.stroke(V(x0 + 0.03, y + 0.12, Z0 + 0.701), V(x1 - 0.03, y + 0.12, Z0 + 0.701), { layer: 'pale', overshoot: 0, double: 0 });
      sk.solid(new THREE.SphereGeometry(0.012, 8, 6), { position: [(x0 + x1) / 2, y + 0.06, Z0 + 0.71], outline: true, strokes: false });
    }
  }
  // the monitor (ours), a keyboard, the magnifier on its arm
  const screen = monitor(sk, { at: [0.35, BY, Z0 + 0.25], width: 0.52 });
  keyboard(sk, { at: [0.35, BY, Z0 + 0.55] });
  const mug = glassMug(sk, V(1.0, BY, Z0 + 0.45));
  sk.solid(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 16), { position: [-0.65, BY + 0.015, Z0 + 0.15], outline: true, strokes: false });
  sk.polyline([V(-0.65, BY + 0.03, Z0 + 0.15), V(-0.65, BY + 0.55, Z0 + 0.12), V(-0.55, BY + 0.75, Z0 + 0.35), V(-0.45, BY + 0.5, Z0 + 0.45)]);
  sk.solid(new THREE.TorusGeometry(0.09, 0.015, 8, 26), { position: [-0.45, BY + 0.45, Z0 + 0.48], rotation: [Math.PI / 2 - 0.4, 0, 0], outline: true, strokes: false });
  sk.solid(new THREE.CircleGeometry(0.09, 26), { position: [-0.45, BY + 0.45, Z0 + 0.48], rotation: [-Math.PI / 2 - 0.4, 0, 0], color: '#FFFFFF', tintRange: 0, strokes: false });
  // tiny gears, a watch movement, tools laid out on a mat
  sk.box(0.45, 0.004, 0.3, { position: [-0.55, BY + 0.002, Z0 + 0.55], tintRange: 0.03 });
  gear(sk, -0.65, BY + 0.006, Z0 + 0.5, 0.045, 14);
  gear(sk, -0.52, BY + 0.006, Z0 + 0.58, 0.03, 10);
  gear(sk, -0.44, BY + 0.006, Z0 + 0.48, 0.02, 8);
  sk.solid(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24), { position: [-0.75, BY + 0.01, Z0 + 0.62], outline: true, edgeOpts: { threshold: 40 } });
  for (let i = 0; i < 4; i++) sk.stroke(V(-0.35 + i * 0.03, BY + 0.006, Z0 + 0.45), V(-0.33 + i * 0.03, BY + 0.006, Z0 + 0.66), { overshoot: 0, double: 0 });
  sk.box(0.08, 0.06, 0.08, { position: [-1.0, BY + 0.03, Z0 + 0.3] });               // parts box
  // a stool
  sk.solid(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), { position: [0.3, 0.68, Z0 + 1.25], outline: true, edgeOpts: { threshold: 40 } });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    sk.polyline([V(0.3 + Math.cos(a) * 0.1, 0.66, Z0 + 1.25 + Math.sin(a) * 0.1), V(0.3 + Math.cos(a) * 0.22, 0, Z0 + 1.25 + Math.sin(a) * 0.22)]);
  }

  // ---- wall of clocks on the left wall (real time), one with a coral case
  const clocks = [[0.0, 1.8, 0.28], [0.75, 1.55, 0.18], [0.7, 2.15, 0.15], [1.35, 1.9, 0.24], [-0.7, 2.1, 0.2], [-0.75, 1.45, 0.16], [1.95, 1.6, 0.14], [2.0, 2.2, 0.17]]
    .map(([z, y, r], i) => {
      const c = wallClock(sk, { at: [X0 + 0.001, y, z], ry: Math.PI / 2, r });
      if (i === 3) sk.solid(new THREE.TorusGeometry(r + 0.02, 0.025, 8, 36), { position: [X0 + 0.04, y, z], rotation: [0, Math.PI / 2, 0], outline: true, strokes: false, color: PALETTE.accent, tintRange: 0.2 });
      return c;
    });
  bookshelf(sk, { at: [X0 + 0.17, 0, -1.7], ry: Math.PI / 2, w: 1.2, h: 1.0, d: 0.3, bay: 0.6, shelf: 0.32 });
  plant(sk, { at: [2.6, 0, Z0 + 0.4], size: 1.0 });

  // ---- grandfather clock, pendulum in its own drawing
  const gx = 2.55, gz = -0.6;
  sk.box(0.5, 0.35, 0.32, { position: [gx, 0.175, gz], rotation: [0, -Math.PI / 2, 0] });
  sk.box(0.4, 1.4, 0.26, { position: [gx, 1.05, gz], rotation: [0, -Math.PI / 2, 0] });
  sk.box(0.52, 0.55, 0.32, { position: [gx, 2.02, gz], rotation: [0, -Math.PI / 2, 0] });
  sk.solid(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 32), { position: [gx - 0.17, 2.02, gz], rotation: [0, 0, Math.PI / 2], outline: true, color: '#FFFFFF' });
  sk.block(gx - 0.135, 0.5, gz - 0.13, gx - 0.13, 1.6, gz + 0.13, { color: '#FFFFFF', tintRange: 0 }); // glass door
  const grand = wallClock(sk, { at: [gx - 0.181, 2.02, gz], ry: -Math.PI / 2, r: 0.15 });
  const pendulum = new THREE.Group();
  pendulum.position.set(gx - 0.14, 1.65, gz);
  sk.dynamic.add(pendulum);
  pendulum.add(sub(31, (s) => {
    s.stroke(V(0, 0, 0), V(0, -0.85, 0), { overshoot: 0, double: 0 });
    s.solid(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 24), { position: [0, -0.9, 0], rotation: [0, 0, Math.PI / 2], outline: true });
  }, { outline: 0.003 }));

  return finishScene(sk, {
    name: 'workshop',
    screen,
    shots: {
      desk: { pos: V(1.1, 1.7, Z0 + 1.9), target: V(-0.1, 1.15, Z0 - 0.4), fov: 45 },
      room: { pos: V(6.2, 5.6, 7.2), target: V(-0.2, 0.9, 0) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      for (const c of clocks) c.update();
      grand.update();
      pendulum.rotation.x = 0.16 * Math.sin(time * Math.PI); // one beat per second
    },
  });
}

// A flat toothed wheel lying on the bench.
function gear(sk, x, y, z, r, teeth) {
  const pts = [];
  for (let i = 0; i <= teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = (Math.floor(i / 2) % 2) ? r : r * 0.82;
    pts.push(V(x + Math.cos(a) * rr, y, z + Math.sin(a) * rr));
  }
  sk.polyline(pts, { overshoot: 0 });
  const hub = [];
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; hub.push(V(x + Math.cos(a) * r * 0.25, y, z + Math.sin(a) * r * 0.25)); }
  sk.polyline(hub, { layer: 'pale' });
}
