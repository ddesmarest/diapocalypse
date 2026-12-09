// Scene "train": a high-speed train car, cut away on the aisle side. Seats in
// pairs, a "carré" (four seats around a table) by the window with our laptop and
// the glass mug; a coral headrest cover on our seat. Outside, the landscape runs
// past (catenary poles, trees, houses) while the far hills stay put.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, person, place, sub } from '../scene/props.js';
import { finishScene, floorSlab, poche, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -7, X1 = 7, ZW = -1.45, ZN = 1.45, H = 2.25;
const TILE = 90;      // length of one strip of scenery
const SPEED = 38;     // m/s (≈ 140 km/h, slower than real so it reads)

export function build() {
  const sk = new Sketch(1981); // first TGV line

  hills(sk);

  // ---- car shell: floor, window wall (far side), end walls, low near wall
  floorSlab(sk, X0, ZW, X1, ZN);
  sk.stroke(V(X0, 0.002, -0.3), V(X1, 0.002, -0.3), { layer: 'pale', double: 0 });
  sk.stroke(V(X0, 0.002, 0.3), V(X1, 0.002, 0.3), { layer: 'pale', double: 0 });
  const wins = [];
  for (let x = X0 + 0.4; x + 1.25 < X1; x += 1.9) wins.push([x, x + 1.25]);
  let u = X0;
  const Y0 = 0.8, Y1 = 1.55;
  for (const [a, b] of wins) {
    sk.block(u, 0, ZW - 0.12, a, H, ZW);
    sk.block(a, 0, ZW - 0.12, b, Y0, ZW);
    sk.block(a, Y1, ZW - 0.12, b, H, ZW);
    // rounded window frame (inner reveal)
    sk.polyline([V(a + 0.05, Y0 + 0.06, ZW + 0.001), V(b - 0.05, Y0 + 0.06, ZW + 0.001), V(b - 0.05, Y1 - 0.06, ZW + 0.001), V(a + 0.05, Y1 - 0.06, ZW + 0.001), V(a + 0.05, Y0 + 0.06, ZW + 0.001)], { layer: 'pale' });
    u = b;
  }
  sk.block(u, 0, ZW - 0.12, X1, H, ZW);
  poche(sk, X0, ZW - 0.12, X1, ZW, H);
  sk.block(X0 - 0.12, 0, ZW - 0.12, X0, H, ZN);  // end wall with the door
  poche(sk, X0 - 0.12, ZW - 0.12, X0, ZN, H);
  sk.block(X0 + 0.001, 0, -0.45, X0 + 0.02, 1.95, 0.45, { tintRange: 0.05 });
  sk.block(X0, 0, ZN, X1, 0.35, ZN + 0.12);      // near wall, cut low
  poche(sk, X0, ZN, X1, ZN + 0.12, 0.35);
  // luggage rack above the windows
  sk.block(X0, 1.85, ZW, X1, 1.87, ZW + 0.45);
  for (let x = X0 + 0.5; x < X1; x += 1.4) sk.polyline([V(x, 1.85, ZW + 0.45), V(x, 1.95, ZW), V(x, 1.85, ZW)], { layer: 'pale' });
  // two bags on the rack
  sk.box(0.55, 0.25, 0.35, { position: [-2.4, 1.99, ZW + 0.22] });
  sk.box(0.45, 0.3, 0.3, { position: [3.1, 2.0, ZW + 0.2] });

  // ---- seats: window side has our carré at x = 0, the rest face +x; aisle side in pairs
  const seatX = [-5.6, -4.65, -3.7, -2.75, 2.3, 3.25, 4.2, 5.15, 6.1];
  for (const x of seatX) for (const z of [-1.15, -0.62]) seat(sk, x, z, 1);
  for (const x of [-5.6, -4.65, -3.7, -2.75, -1.8, -0.85, 0.1, 1.05, 2.0, 2.95, 3.9, 4.85, 5.8]) for (const z of [0.62, 1.15]) seat(sk, x, z, 1);
  // carré: two seats facing -x (ours, at +x) and two facing +x, table between
  for (const z of [-1.15, -0.62]) { seat(sk, -1.3, z, 1); seat(sk, 1.15, z, -1, z === -1.15); }
  sk.block(-0.42, 0.7, ZW, 0.32, 0.73, -0.36);
  sk.block(-0.08, 0, -1.0, -0.02, 0.7, -0.8);
  const screen = laptop(sk, { at: [0.0, 0.73, -1.05], ry: Math.PI / 2, open: 106 });
  const mug = glassMug(sk, V(-0.05, 0.73, -0.55));
  sk.box(0.21, 0.01, 0.29, { position: [-0.25, 0.735, -0.62], rotation: [0, 0.3, 0] }); // a ticket and a magazine

  // ---- passengers
  person(sk, { at: [-1.25, 0, -0.62], ry: Math.PI / 2, pose: 'sit', arms: 'lap', seat: 0.46 });
  person(sk, { at: [-3.65, 0, -1.15], ry: Math.PI / 2, pose: 'sit', arms: 'lap' });
  person(sk, { at: [2.05, 0, 0.62], ry: Math.PI / 2, pose: 'sit', arms: 'cup' });
  person(sk, { at: [4.25, 0, -0.62], ry: Math.PI / 2, pose: 'sit', arms: 'lap' });
  person(sk, { at: [-4.6, 0, 1.15], ry: Math.PI / 2, pose: 'sit', arms: 'down' });
  person(sk, { at: [3.6, 0, 0.0], ry: -Math.PI / 2, pose: 'walk' });

  // ---- scenery strips running past the windows (drawn once complete)
  const strips = [-1, 0, 1, 2].map((k) => { const g = sub(400, scenery, { outline: 0.03 }); g.userData.k = k; sk.dynamic.add(g); return g; });

  return finishScene(sk, {
    name: 'train',
    screen,
    shots: {
      desk: { pos: V(1.35, 1.4, -0.15), target: V(-0.2, 0.95, -1.05) },
      room: { pos: V(5.6, 6.8, 8.6), target: V(-0.4, 0.5, -0.4) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      const shift = (time * SPEED) % TILE;
      for (const g of strips) g.position.x = (g.userData.k - 1) * TILE + TILE / 2 - shift;
    },
  });
}

// Train seat whose occupant faces +x (dir = 1) or -x (dir = -1).
function seat(sk, x, z, dir, coral = false) {
  const { g } = place(sk, { at: [x, 0, z], ry: dir > 0 ? Math.PI / 2 : -Math.PI / 2 });
  // local: occupant faces +z, back toward -z
  sk.box(0.46, 0.12, 0.46, { parent: g, position: [0, 0.42, 0.02] });
  sk.box(0.08, 0.36, 0.3, { parent: g, position: [0, 0.18, 0.0] });
  sk.box(0.46, 0.72, 0.1, { parent: g, position: [0, 0.82, -0.22], rotation: [-0.1, 0, 0] });
  sk.box(0.36, 0.2, 0.12, { parent: g, position: [0, 1.28, -0.27], rotation: [-0.1, 0, 0], color: coral ? PALETTE.accent : undefined, tintRange: coral ? 0.22 : undefined });
  sk.box(0.05, 0.05, 0.38, { parent: g, position: [0.25, 0.62, 0.0] });
}

function hills(sk) {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const x = -600 + i * 20;
    pts.push(V(x, 18 + 12 * Math.sin(i * 0.37) + 7 * Math.sin(i * 1.3), -380));
  }
  sk.polyline(pts, { layer: 'pale' });
  sk.stroke(V(-700, 0, -360), V(700, 0, -360), { layer: 'pale', double: 0, overshoot: 0 });
}

// One strip of scenery, TILE long, centered on x = 0, beyond the window (z < -2).
function scenery(sk) {
  const L = (a, b, layer = 'pale') => sk.stroke(a, b, { layer, double: 0, overshoot: 0 });
  const h = TILE / 2;
  // ballast edge, second track, fence
  L(V(-h, -0.3, -2.6), V(h, -0.3, -2.6), 'ink');
  L(V(-h, -0.3, -5.5), V(h, -0.3, -5.5));
  L(V(-h, -0.3, -7), V(h, -0.3, -7));
  for (let x = -h; x < h; x += 3) L(V(x, -0.3, -12), V(x, 0.7, -12));
  L(V(-h, 0.55, -12), V(h, 0.55, -12));
  // catenary poles with their arm
  for (let x = -h + 10; x < h; x += 30) {
    sk.box(0.25, 6.5, 0.25, { position: [x, 2.95, -4.2] });
    sk.box(0.12, 0.12, 2.4, { position: [x, 5.9, -3.2] });
  }
  L(V(-h, 5.6, -2.4), V(h, 5.6, -2.4), 'ink');
  // trees and a farmhouse
  const tree = (x, z, s) => {
    sk.solid(new THREE.SphereGeometry(1.6 * s, 12, 8), { position: [x, 3.2 * s, z], scale: [1, 0.85, 1], outline: true, strokes: false });
    sk.box(0.25 * s, 2 * s, 0.25 * s, { position: [x, s, z] });
  };
  [[-38, -22, 1.2], [-31, -26, 1], [-12, -20, 1.3], [-6, -34, 1.1], [14, -24, 1.4], [27, -30, 1], [36, -21, 1.2]].forEach(([x, z, s]) => tree(x, z, s));
  sk.block(-24, -0.3, -46, -14, 4.5, -40);
  sk.solid(new THREE.CylinderGeometry(0.01, 6, 3, 4, 1), { position: [-19, 6, -43], rotation: [0, Math.PI / 4, 0], scale: [1.2, 1, 0.55], outline: true });
  sk.block(20, -0.3, -60, 26, 3.5, -55);
  for (let x = -h; x < h; x += 7) L(V(x, -0.3, -30 - (x % 3)), V(x + 4, -0.3, -30 - (x % 3)));
}
