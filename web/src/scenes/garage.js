// Scene "garage": the startup garage. A sectional door half open on the driveway,
// a workbench with a pegboard, cardboard boxes, a bike, a whiteboard covered with
// coral sticky notes, a bare bulb swinging on its cord. Our computer is an old
// beige tower with a CRT monitor on a folding table.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { crt, keyboard, mouse, officeChair, person, sub, place } from '../scene/props.js';
import { finishScene, floorSlab, wall, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -3.4, X1 = 3.4, Z0 = -3.0, Z1 = 3.0, H = 2.8, T = 0.25;
const BEIGE = '#E8E0CB';

export function build() {
  const sk = new Sketch(1976); // a famous garage in Los Altos

  // ---- outside: driveway and a house across the street
  for (const x of [-1.3, 1.6]) sk.stroke(V(x, 0, Z0 - T), V(x * 1.6, 0, -14), { layer: 'pale', double: 0 });
  sk.stroke(V(-30, 0, -14), V(30, 0, -14), { layer: 'pale', double: 0, overshoot: 0 });
  sk.block(-7, 0, -24, 3, 3.2, -18);
  sk.solid(new THREE.CylinderGeometry(0.01, 6.2, 2.4, 4, 1), { position: [-2, 4.4, -21], rotation: [0, Math.PI / 4, 0], scale: [1.2, 1, 0.75], outline: true });
  sk.block(-5, 0.9, -18, -3.6, 2.2, -17.95);
  sk.block(-1, 0, -18, 0, 2.2, -17.95);
  sk.solid(new THREE.SphereGeometry(2.2, 12, 8), { position: [6, 3.6, -20], outline: true, strokes: false });
  sk.box(0.3, 2.4, 0.3, { position: [6, 1.2, -20] });

  // ---- shell: concrete floor with an oil stain, door opening, side wall
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  for (let x = X0 + 1.7; x < X1; x += 1.7) sk.stroke(V(x, 0.001, Z0), V(x, 0.001, Z1), { layer: 'pale', double: 0 });
  sk.stroke(V(X0, 0.001, 0), V(X1, 0.001, 0), { layer: 'pale', double: 0 });
  sk.hatch((x, z) => (x - 0.9) ** 2 / 0.5 + (z + 1.6) ** 2 / 0.2 < 1, [0.2, -2.1, 1.6, -1.1], { spacing: 0.03 });
  const door = { a0: -1.4, a1: 1.6, y0: 0, y1: 2.2 };
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H, openings: [door] });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });
  // sectional door: lower panels still down, the rest rolled up under the ceiling
  for (let k = 0; k < 2; k++) sk.block(door.a0, 0.05 + k * 0.5 + 0.9, Z0 - T / 2 - 0.02, door.a1, 0.05 + (k + 1) * 0.5 + 0.9, Z0 - T / 2 + 0.02);
  for (let k = 0; k < 3; k++) sk.block(door.a0, 2.35, Z0 + 0.1 + k * 0.5, door.a1, 2.38, Z0 + 0.58 + k * 0.5);
  for (const x of [door.a0 + 0.05, door.a1 - 0.05]) sk.block(x - 0.02, 2.2, Z0, x + 0.02, 2.4, Z0 + 1.7);

  // ---- workbench and pegboard on the left wall
  sk.block(X0, 0.88, -2.6, X0 + 0.7, 0.93, 0.2);
  for (const z of [-2.5, 0.1]) sk.block(X0 + 0.55, 0, z - 0.04, X0 + 0.63, 0.88, z + 0.04);
  sk.block(X0, 0.25, -2.6, X0 + 0.65, 0.28, 0.2);
  sk.block(X0 + 0.001, 1.05, -2.5, X0 + 0.02, 1.95, 0.1, { tintRange: 0.03 });
  for (let y = 1.12; y < 1.92; y += 0.1) for (let z = -2.42; z < 0.05; z += 0.1) sk.stroke(V(X0 + 0.021, y, z), V(X0 + 0.021, y + 0.004, z), { layer: 'pale', overshoot: 0, double: 0 });
  // tools: hammer, wrenches, saw outline
  const P = (pts) => sk.polyline(pts.map(([y, z]) => V(X0 + 0.025, y, z)));
  P([[1.75, -2.3], [1.3, -2.3]]); P([[1.75, -2.4], [1.75, -2.2]]);
  for (let i = 0; i < 4; i++) P([[1.8, -1.9 + i * 0.12], [1.45 + i * 0.04, -1.9 + i * 0.12]]);
  P([[1.4, -1.2], [1.4, -0.4], [1.7, -0.4], [1.75, -1.2], [1.4, -1.2]]);
  sk.box(0.3, 0.15, 0.2, { position: [X0 + 0.35, 1.005, -1.6] });      // toolbox
  sk.solid(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), { position: [X0 + 0.3, 0.99, -0.6], outline: true, edgeOpts: { threshold: 40 } });

  // ---- cardboard boxes, a bike, a shelf
  const boxes = [[2.6, 0, 1.6, 0.6, 0.45, 0.5, 0.1], [2.62, 0.45, 1.58, 0.5, 0.35, 0.42, -0.15], [2.0, 0, 2.3, 0.5, 0.4, 0.4, 0.3], [2.9, 0, 0.8, 0.45, 0.6, 0.45, 0]];
  for (const [x, y, z, w, h, d, r] of boxes) {
    sk.box(w, h, d, { position: [x, y + h / 2, z], rotation: [0, r, 0], color: '#EFE6D2' });
  }
  bike(sk, [2.7, 0, -1.6]);

  // ---- whiteboard on the side of a shelf unit, covered with coral sticky notes
  sk.block(-3.3, 0.8, 1.2, -3.25, 2.1, 2.8, { color: '#FFFFFF', tintRange: 0.05 });
  const bx = -3.249;
  sk.polyline([V(bx, 1.75, 1.35), V(bx, 1.75, 1.9), V(bx, 1.45, 2.2)]);
  sk.polyline([V(bx, 1.2, 1.4), V(bx, 1.35, 1.7), V(bx, 1.1, 2.0)], { layer: 'pale' });
  for (let i = 0; i < 14; i++) {
    const z = 1.35 + (i % 5) * 0.27 + sk.r(-0.03, 0.03), y = 1.95 - Math.floor(i / 5) * 0.32 + sk.r(-0.03, 0.03);
    sk.box(0.003, 0.1, 0.1, { position: [bx + 0.002, y, z], rotation: [sk.r(-0.15, 0.15), 0, 0], color: i % 4 ? PALETTE.accent : '#FFFFFF', tintRange: 0.1, edgeOpts: { overshoot: 0.3, double: 0 } });
  }

  // ---- folding table: beige tower and CRT
  const TY = 0.74;
  sk.block(-1.0, TY - 0.03, -0.35, 0.9, TY, 0.45);
  for (const x of [-0.95, 0.85]) {
    sk.polyline([V(x, TY - 0.03, -0.3), V(x, 0, 0.4)]);
    sk.polyline([V(x, TY - 0.03, 0.4), V(x, 0, -0.3)]);
  }
  const screen = crt(sk, { at: [-0.05, TY, -0.05], color: BEIGE });
  const { g } = place(sk, { at: [0.6, TY, -0.05] });
  sk.box(0.2, 0.42, 0.42, { parent: g, position: [0, 0.21, 0], color: BEIGE });
  sk.stroke(V(0.52, TY + 0.36, 0.161), V(0.68, TY + 0.36, 0.161), { double: 0 });
  sk.box(0.12, 0.02, 0.005, { parent: g, position: [0, 0.3, 0.212] }); // floppy slot
  keyboard(sk, { at: [-0.05, TY, 0.3] });
  mouse(sk, { at: [0.4, TY, 0.3], pad: false });
  sk.solid(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), { position: [-0.7, TY + 0.05, 0.2], outline: true, edgeOpts: { threshold: 40 } });
  officeChair(sk, { at: [0.0, 0, 0.95], ry: 0.2 });

  // ---- a co-founder at the workbench
  person(sk, { at: [X0 + 1.05, 0, -1.2], ry: -Math.PI / 2, arms: 'type', reach: 0.45, handY: 0.95 });

  // ---- the bulb on its cord (own drawing, swings)
  const bulb = new THREE.Group();
  bulb.position.set(0.1, H, 0.3);
  sk.dynamic.add(bulb);
  bulb.add(sub(60, (s) => {
    s.stroke(V(0, 0, 0), V(0, -0.85, 0), { overshoot: 0, double: 0 });
    s.solid(new THREE.CylinderGeometry(0.02, 0.025, 0.05, 12), { position: [0, -0.87, 0], outline: true, strokes: false });
    const glass = new THREE.LatheGeometry([new THREE.Vector2(0.018, 0), new THREE.Vector2(0.05, -0.05), new THREE.Vector2(0.045, -0.11), new THREE.Vector2(0.001, -0.13)], 18);
    s.solid(glass, { position: [0, -0.89, 0], outline: true, strokes: false, color: '#FFFDF5' });
  }, { outline: 0.0025 }));

  return finishScene(sk, {
    name: 'garage',
    screen,
    shots: {
      desk: { pos: V(0.8, 1.45, 1.35), target: V(-0.15, 0.95, -0.9), fov: 45 },
      room: { pos: V(6.4, 5.6, 7.4), target: V(-0.2, 0.8, -0.2) },
    },
    update(progress, time) {
      bulb.rotation.z = 0.08 * Math.sin(time * 1.4);
      bulb.rotation.x = 0.05 * Math.sin(time * 1.1 + 0.7);
    },
  });
}

function bike(sk, [x, y, z]) {
  const wheel = (cx) => {
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      pts.push(V(x + cx + Math.cos(a) * 0.33, y + 0.34 + Math.sin(a) * 0.33, z));
    }
    sk.polyline(pts);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI;
      sk.stroke(V(x + cx + Math.cos(a) * 0.32, y + 0.34 + Math.sin(a) * 0.32, z), V(x + cx - Math.cos(a) * 0.32, y + 0.34 - Math.sin(a) * 0.32, z), { layer: 'pale', overshoot: 0, double: 0 });
    }
  };
  wheel(-0.52); wheel(0.52);
  const p = (dx, dy) => V(x + dx, y + dy, z);
  sk.polyline([p(-0.52, 0.34), p(-0.05, 0.34), p(0.3, 0.78), p(-0.2, 0.78), p(-0.52, 0.34)]);
  sk.polyline([p(-0.05, 0.34), p(-0.2, 0.78), p(-0.24, 0.88)]);
  sk.polyline([p(0.52, 0.34), p(0.33, 0.85), p(0.28, 0.98), p(0.4, 1.0)]);
  sk.box(0.22, 0.04, 0.08, { position: [x - 0.24, y + 0.9, z] });
}
