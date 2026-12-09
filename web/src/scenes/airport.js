// Scene "airport" (part 3): a departure hall with a tall glazed facade, a truss,
// rows of seats, a departures board and travelers. Outside, planes land on the
// runway in a loop. The presenter sits in the front row with the laptop on the knees.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, person, suitcase } from '../scene/props.js';
import { finishScene, floorSlab, wall, glazing, floorGrid, poche, V } from './common.js';
import { PALETTE } from '../palette.js';

const H = 7.6;          // hall height (roof line)
const RUNWAY_Z = -85;   // runway centerline, parallel to the facade

export function build() {
  const sk = new Sketch(2026);
  const X0 = -9, X1 = 9, Z0 = -5, Z1 = 7, T = 0.3;

  // ---- outside: horizon, hills, runway, control tower (the far background)
  outside(sk);

  // ---- shell: stone floor, glass facade with a truss on top, solid left wall
  floorSlab(sk, X0 - T, Z0 - 0.2, X1, Z1);
  floorGrid(sk, X0, Z0, X1, Z1, 1.2);
  sk.block(X0, 0, Z0 - 0.2, X1, 0.25, Z0); // facade sill
  glazing(sk, { axis: 'x', a0: X0, a1: X1, y0: 0.25, y1: 7.0, c: Z0 - 0.1, nx: 12, ny: 3, bar: 0.08 });
  truss(sk, X0, X1, 7.0, H, Z0 - 0.1);
  wall(sk, { axis: 'z', a0: Z0 - 0.2, a1: Z1, c0: X0 - T, c1: X0, h: H });
  poche(sk, X0, Z0 - 0.35, X1, Z0 + 0.15, H); // cut roof edge above the facade
  // two round columns
  for (const x of [-6, 6]) {
    sk.solid(new THREE.CylinderGeometry(0.35, 0.35, H, 28), { position: [x, H / 2, 3.2], outline: true, edgeOpts: { threshold: 40 } });
  }

  // ---- departures board on the left wall
  departures(sk, X0 + 0.02, 2.6, 4.3, -1.2, 3.0);

  // ---- rows of seats facing the windows (-z); ours is the front row
  const rows = [-2.6, -0.8, 1.0];
  for (const z of rows) seatRow(sk, z, [-6.9, -1.5], [0.3, 6.9]);

  // ---- the presenter: seated, laptop on the knees, screen toward +z (the face)
  const me = person(sk, { at: [0.6, 0, -2.6], ry: Math.PI, pose: 'sit', seat: 0.47, arms: 'type', reach: 0.34, handY: 0.66 });
  const screen = laptop(sk, { at: [0.6, 0.605, -2.86], open: 112 });
  suitcase(sk, { at: [1.35, 0, -2.4], ry: 0.3 });

  // ---- other travelers
  person(sk, { at: [-3.0, 0, -0.8], ry: Math.PI, pose: 'sit', arms: 'lap' });
  person(sk, { at: [2.4, 0, -0.8], ry: Math.PI, pose: 'sit', arms: 'cup' });
  person(sk, { at: [-4.2, 0, 1.0], ry: Math.PI, pose: 'sit', arms: 'lap' });
  person(sk, { at: [-7.4, 0, 0.6], ry: -Math.PI / 2 });
  person(sk, { at: [-7.3, 0, 1.6], ry: -Math.PI / 2 - 0.2, arms: 'chat' });
  person(sk, { at: [-2.2, 0, 4.4], ry: Math.PI / 2, pose: 'walk' });
  suitcase(sk, { at: [-2.4, 0, 4.85], ry: Math.PI / 2 });
  person(sk, { at: [3.6, 0, 5.2], ry: -Math.PI / 2, pose: 'walk' });
  suitcase(sk, { at: [3.85, 0, 5.65], ry: -Math.PI / 2 });

  // ---- planes: one parked at a stand, two landing in a loop (drawn once complete)
  const parked = plane(11);
  parked.position.set(-14, 3.3, -40); // at its stand, nose toward the terminal
  parked.rotation.y = Math.PI / 2 - 0.15;
  sk.dynamic.add(parked);
  const landing = [plane(21), plane(31)];
  for (const p of landing) sk.dynamic.add(p);

  return finishScene(sk, {
    name: 'airport',
    screen,
    shots: {
      desk: { pos: V(2.0, 1.3, -1.6), target: V(0.0, 1.2, -4.8), fov: 55 },
      room: { pos: V(13, 7.5, 17), target: V(-1, 2.6, -6) },
    },
    update(progress, time, camera) {
      // landing loop: 3° glide slope, touchdown at x = -60, then roll-out
      landing.forEach((p, i) => {
        const u = ((time / 18 + i * 0.5) % 1);
        const x = 480 - 820 * u;
        const air = x > -60;
        p.visible = x > -330;
        p.position.set(x, 3.3 + (air ? (x + 60) * 0.055 : 0), RUNWAY_Z + (i ? 5 : -5));
        p.rotation.z = air ? -0.04 : 0;
      });
      // hide the presenter's own body when the camera is close to the laptop screen
      me.g.visible = camera.position.distanceTo(screen.center) > 0.9;
    },
  });
}

function seatRow(sk, z, ...spans) {
  for (const [xa, xb] of spans) {
    sk.block(xa, 0.28, z - 0.04, xb, 0.34, z + 0.04); // beam
    for (let x = xa + 0.3; x < xb; x += 2.4) {
      sk.block(x - 0.03, 0, z - 0.2, x + 0.03, 0.28, z - 0.14);
      sk.block(x - 0.03, 0, z + 0.14, x + 0.03, 0.28, z + 0.2);
      sk.block(x - 0.05, 0, z - 0.25, x + 0.05, 0.02, z + 0.25);
    }
    for (let x = xa; x + 0.6 <= xb + 1e-6; x += 0.6) {
      sk.block(x + 0.04, 0.4, z - 0.24, x + 0.56, 0.45, z + 0.22); // seat pan
      sk.box(0.52, 0.45, 0.05, { position: [x + 0.3, 0.7, z + 0.27], rotation: [0.12, 0, 0] }); // backrest
      sk.block(x - 0.015, 0.45, z - 0.18, x + 0.015, 0.62, z + 0.2); // armrest
    }
  }
}

// Warren truss along the top of the facade.
function truss(sk, x0, x1, y0, y1, z) {
  sk.block(x0, y0, z - 0.12, x1, y0 + 0.12, z + 0.12);
  sk.block(x0, y1 - 0.12, z - 0.12, x1, y1, z + 0.12);
  const n = 24;
  for (let i = 0; i < n; i++) {
    const xa = x0 + ((x1 - x0) * i) / n, xb = x0 + ((x1 - x0) * (i + 1)) / n;
    const up = i % 2 === 0;
    sk.stroke(V(xa, up ? y0 + 0.12 : y1 - 0.12, z + 0.1), V(xb, up ? y1 - 0.12 : y0 + 0.12, z + 0.1), { double: 0.2 });
  }
}

function departures(sk, x, y0, y1, z0, z1) {
  sk.block(x, y0, z0, x + 0.12, y1, z1, { color: PALETTE.ink2, tintRange: 0.1 });
  const fx = x + 0.122;
  const C = (y, za, zb) => sk.stroke(V(fx, y, za), V(fx, y, zb), { layer: 'chalk', double: 0, overshoot: 0 });
  C(y1 - 0.18, z0 + 0.2, z0 + 1.4); // "Départs"
  for (let i = 0; i < 9; i++) {
    const y = y1 - 0.42 - i * 0.14;
    C(y, z0 + 0.2, z0 + 0.6);                          // time
    C(y, z0 + 0.8, z0 + 0.8 + sk.r(0.9, 1.9));         // destination
    C(y, z1 - 0.9, z1 - 0.65);                         // gate
    if (i % 3 === 1) C(y, z1 - 0.5, z1 - 0.2);          // status
  }
  sk.stroke(V(fx, y1 - 0.3, z0 + 0.1), V(fx, y1 - 0.3, z1 - 0.1), { layer: 'chalk', double: 0, overshoot: 0 });
}

function outside(sk) {
  const L = (a, b, layer = 'pale') => sk.stroke(a, b, { layer, double: 0, overshoot: 0 });
  // horizon and a line of hills
  L(V(-700, 0, -650), V(700, 0, -650));
  const hills = [];
  for (let i = 0; i <= 40; i++) {
    const x = -700 + i * 35;
    hills.push(V(x, 14 + 10 * Math.sin(i * 0.55) + 6 * Math.sin(i * 1.7), -640));
  }
  sk.polyline(hills, { layer: 'pale' });
  // runway: edges, threshold stripes, dashed centerline
  for (const dz of [-22, 22]) L(V(-420, 0, RUNWAY_Z + dz), V(520, 0, RUNWAY_Z + dz), 'ink');
  for (let x = -380; x < 500; x += 55) L(V(x, 0, RUNWAY_Z), V(x + 28, 0, RUNWAY_Z));
  for (let k = -8; k <= 8; k++) L(V(440, 0, RUNWAY_Z + k * 2.4), V(480, 0, RUNWAY_Z + k * 2.4));
  // taxiway and apron edge
  L(V(-300, 0, -40), V(300, 0, -40));
  L(V(-300, 0, -12), V(300, 0, -12));
  // control tower in the distance (own Sketch: a far object needs a thicker outline)
  const far = new Sketch(7, { outline: 0.35 });
  far.solid(new THREE.CylinderGeometry(3, 4, 42, 20), { position: [-75, 21, -170], outline: true, strokes: false });
  const cab = new THREE.LatheGeometry([new THREE.Vector2(4, 0), new THREE.Vector2(8, 3), new THREE.Vector2(8.5, 8), new THREE.Vector2(5, 10), new THREE.Vector2(0.1, 10.5)], 24);
  far.solid(cab, { position: [-75, 42, -170], outline: true, edgeOpts: { threshold: 40 } });
  sk.dynamic.add(far.build());
}

// A sketched airliner (≈ 38 m), nose toward -x, built in its own Sketch so it can move.
function plane(seed) {
  const sk = new Sketch(seed, { outline: 0.09 });
  const o = { outline: true, strokes: false };
  sk.solid(new THREE.CylinderGeometry(2, 2, 30, 24), { ...o, rotation: [0, 0, Math.PI / 2] });
  sk.solid(new THREE.SphereGeometry(2, 20, 14), { ...o, position: [-15, 0, 0], scale: [2.2, 1, 1] });
  sk.solid(new THREE.ConeGeometry(2, 8, 24), { ...o, position: [19, 0.4, 0], rotation: [0, 0, -Math.PI / 2], scale: [1, 1, 1] });
  const a = 0.5; // wing sweep
  for (const s of [-1, 1]) {
    sk.box(5, 0.35, 16, { position: [Math.sin(a) * 8 - 1, -0.9, s * Math.cos(a) * 8], rotation: [0, s * a, 0] });
    sk.solid(new THREE.CylinderGeometry(1.1, 1.0, 4.2, 18), { ...o, position: [-3.5, -2.1, s * 6], rotation: [0, 0, Math.PI / 2] });
    sk.box(2.6, 0.25, 6, { position: [17 + Math.sin(a) * 3, 0.8, s * Math.cos(a) * 3], rotation: [0, s * a, 0] });
    // landing gear
    sk.box(0.3, 1.4, 0.3, { position: [1, -2.6, s * 2.5] });
    sk.solid(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 14), { ...o, position: [1, -3.3, s * 2.5], rotation: [Math.PI / 2, 0, 0] });
    // cabin windows
    for (let x = -12; x <= 12; x += 0.9) sk.stroke(V(x, 0.55, s * 1.98), V(x + 0.35, 0.55, s * 1.98), { overshoot: 0, double: 0 });
  }
  sk.box(0.25, 1.6, 0.25, { position: [-12, -2.7, 0] });
  sk.solid(new THREE.CylinderGeometry(0.45, 0.45, 0.45, 12), { ...o, position: [-12, -3.3, 0], rotation: [Math.PI / 2, 0, 0] });
  // coral tail fin: the scene's single touch of color
  sk.box(6.5, 7.5, 0.35, { position: [16.5, 5.2, 0], rotation: [0, 0, -0.5], color: PALETTE.accent, tintRange: 0.25 });
  return sk.build();
}
