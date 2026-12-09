// Scene "van": a converted camper van parked by a mountain lake. Cut-away roof
// (poché on the wall tops), side door open toward the lake; inside, a bed, a
// kitchen block with a kettle, a curtain (the coral touch) and a small table with
// the laptop and the glass mug. Outside: campfire, camping chair, pines, mountains.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, flame, liveLine, plant } from '../scene/props.js';
import { finishScene, poche, V } from './common.js';
import { PALETTE } from '../palette.js';

const FLOOR = 0.55;  // van floor height above the ground
const IH = 1.55;     // interior height up to the cut
const X0 = -2.4, X1 = 2.4, Z0 = -0.95, Z1 = 0.95, T = 0.06;

export function build() {
  const sk = new Sketch(1968);

  landscape(sk);
  const fire = campfire(sk, [1.2, 0, 3.4]);

  // ---- body: floor, walls cut at IH, wheels, cab
  sk.block(X0, FLOOR - 0.08, Z0, X1, FLOOR, Z1, { tintRange: 0.05 });
  const top = FLOOR + IH;
  sk.block(X0, FLOOR, Z0 - T, X1, top, Z0);                       // back side wall
  sk.block(X1, FLOOR, Z0, X1 + T, top, Z1);                       // rear
  // front side wall with the sliding door opening (x -1.75..-0.35) and a window
  sk.block(X0, FLOOR, Z1, -1.75, top, Z1 + T);
  sk.block(-0.35, FLOOR, Z1, X1, FLOOR + 0.55, Z1 + T);
  sk.block(-0.35, FLOOR + 1.2, Z1, X1, top, Z1 + T);
  sk.block(-0.35, FLOOR + 0.55, Z1, 0.0, FLOOR + 1.2, Z1 + T);
  sk.block(1.2, FLOOR + 0.55, Z1, X1, FLOOR + 1.2, Z1 + T);
  poche(sk, X0, Z0 - T, X1 + T, Z0, top);
  poche(sk, X1, Z0, X1 + T, Z1, top);
  poche(sk, X0, Z1, -1.75, Z1 + T, top);
  poche(sk, -0.35, Z1, X1, Z1 + T, top);
  // slid-open door panel, outside the rear part of the wall
  sk.block(0.0, FLOOR + 0.02, Z1 + T + 0.01, 1.4, top - 0.05, Z1 + T + 0.05);
  // cab: seats and dashboard, low nose
  sk.block(X0 - 0.9, 0.45, Z0, X0, 1.15, Z1);
  sk.block(X0 - 0.75, 1.15, Z0, X0 - 0.2, 1.3, Z1);
  for (const z of [-0.5, 0.5]) {
    sk.box(0.5, 0.12, 0.5, { position: [X0 + 0.3, FLOOR + 0.4, z] });
    sk.box(0.12, 0.6, 0.5, { position: [X0 + 0.58, FLOOR + 0.75, z], rotation: [0, 0, -0.12] });
  }
  for (const x of [X0 + 0.6, X1 - 0.6]) {
    for (const z of [Z0 - 0.02, Z1 + 0.02]) {
      sk.solid(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 22), { position: [x, 0.33, z], rotation: [Math.PI / 2, 0, 0], outline: true, edgeOpts: { threshold: 40 }, color: PALETTE.ink2, tintRange: 0.2 });
    }
  }
  // wood lining: horizontal planks on the back wall
  for (let y = FLOOR + 0.15; y < top; y += 0.15) sk.stroke(V(X0, y, Z0 + 0.001), V(X1, y, Z0 + 0.001), { layer: 'pale', overshoot: 0, double: 0 });

  // ---- bed at the rear, with pillow and a folded blanket
  sk.block(1.0, FLOOR, Z0, X1, FLOOR + 0.55, Z1);
  sk.block(1.02, FLOOR + 0.55, Z0 + 0.02, X1 - 0.02, FLOOR + 0.7, Z1 - 0.02, { tintRange: 0.18 });
  sk.box(0.35, 0.1, 0.6, { position: [X1 - 0.25, FLOOR + 0.75, -0.3] });
  sk.box(0.7, 0.06, 1.6, { position: [1.55, FLOOR + 0.73, 0] });

  // ---- kitchen block against the back wall: stove, kettle, sink, window + curtain
  sk.block(-0.3, FLOOR, Z0, 0.95, FLOOR + 0.85, Z0 + 0.55);
  for (const x of [0.32]) sk.stroke(V(x, FLOOR + 0.05, Z0 + 0.551), V(x, FLOOR + 0.8, Z0 + 0.551), { double: 0 });
  sk.solid(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20), { position: [0.0, FLOOR + 0.86, Z0 + 0.28], outline: true, edgeOpts: { threshold: 40 } });
  const kettle = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.09, 0), new THREE.Vector2(0.1, 0.07), new THREE.Vector2(0.06, 0.15), new THREE.Vector2(0.02, 0.17)], 20);
  sk.solid(kettle, { position: [0.0, FLOOR + 0.87, Z0 + 0.28], outline: true, edgeOpts: { threshold: 40 } });
  sk.polyline([V(0.08, FLOOR + 0.95, Z0 + 0.28), V(0.16, FLOOR + 1.02, Z0 + 0.28)]);
  sk.box(0.36, 0.02, 0.3, { position: [0.62, FLOOR + 0.86, Z0 + 0.28] });
  // window in the back wall above the kitchen, with a coral curtain half drawn
  const wy0 = FLOOR + 1.0, wy1 = FLOOR + 1.45;
  sk.block(-0.3, wy0, Z0 + 0.001, 0.95, wy1, Z0 + 0.01, { color: '#FFFFFF', tintRange: 0 });
  sk.stroke(V(-0.32, wy1 + 0.04, Z0 + 0.05), V(0.97, wy1 + 0.04, Z0 + 0.05));
  sk.box(0.42, 0.52, 0.03, { position: [-0.1, (wy0 + wy1) / 2 + 0.02, Z0 + 0.05], color: PALETTE.accent, tintRange: 0.2 });
  for (let x = -0.28; x < 0.1; x += 0.07) sk.stroke(V(x, wy0 - 0.03, Z0 + 0.066), V(x, wy1 + 0.03, Z0 + 0.066), { layer: 'pale', overshoot: 0, double: 0 });

  // ---- fold-out table on the back wall and a swivel stool: our laptop
  const TT = FLOOR + 0.72;
  sk.block(-1.65, TT - 0.03, Z0, -0.8, TT, Z0 + 0.5);
  sk.polyline([V(-1.6, TT - 0.03, Z0 + 0.45), V(-1.6, FLOOR, Z0 + 0.1)]);
  sk.solid(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), { position: [-1.22, FLOOR + 0.47, 0.2], outline: true, edgeOpts: { threshold: 40 } });
  sk.solid(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 10), { position: [-1.22, FLOOR + 0.22, 0.2], outline: true, strokes: false });
  const screen = laptop(sk, { at: [-1.25, TT, Z0 + 0.24], open: 108 });
  const mug = glassMug(sk, V(-0.95, TT, Z0 + 0.3));
  plant(sk, { at: [0.85, FLOOR + 0.85, Z0 + 0.42], size: 0.35 });
  // steam from the kettle
  const steam = liveLine(sk.dynamic, 14, { width: 1.2, color: PALETTE.stone, opacity: 0.6 });

  // hatched shadow under the van
  sk.hatch((x, z) => x > X0 - 0.8 && x < X1 && z > Z0 - 0.05 && z < Z1 + 0.6, [X0 - 0.9, Z0, X1 + 0.1, Z1 + 0.7]);

  return finishScene(sk, {
    name: 'van',
    screen,
    shots: {
      desk: { pos: V(-0.55, 1.75, 1.75), target: V(-1.2, 1.2, -0.7) },
      room: { pos: V(4.2, 7.2, 7.4), target: V(-0.2, 0.7, 0.5) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      fire.update(time, camera);
      steam((i, out) => {
        const u = i / 13;
        out.set(0.16 + u * 0.05 + Math.sin(u * 6 + time * 1.6) * 0.012, FLOOR + 1.03 + u * 0.22, Z0 + 0.28 + Math.cos(u * 5 + time) * 0.01);
      });
    },
  });
}

function campfire(sk, [x, y, z]) {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    sk.solid(new THREE.SphereGeometry(0.08, 8, 6), { position: [x + Math.cos(a) * 0.32, y + 0.04, z + Math.sin(a) * 0.32], scale: [1.2, 0.7, 1], outline: true, strokes: false });
  }
  for (const a of [0.3, 1.4, 2.6]) {
    sk.solid(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), { position: [x, y + 0.08, z], rotation: [Math.PI / 2 - 0.25, a, 0], outline: true, strokes: false });
  }
  // camping chair facing the fire
  const cx = x + 1.0, cz = z - 0.2;
  sk.polyline([V(cx - 0.25, 0, cz - 0.25), V(cx + 0.25, 0.4, cz + 0.25)]);
  sk.polyline([V(cx - 0.25, 0, cz + 0.25), V(cx + 0.25, 0.4, cz - 0.25)]);
  sk.box(0.05, 0.5, 0.55, { position: [cx + 0.27, 0.65, cz], rotation: [0, 0, -0.2] });
  sk.box(0.5, 0.04, 0.55, { position: [cx, 0.4, cz] });
  return flame(sk, { at: [x, y + 0.08, z], size: 0.45 });
}

function landscape(sk) {
  const L = (a, b) => sk.stroke(a, b, { layer: 'pale', double: 0, overshoot: 0 });
  // ground: grass tufts around, a lake shoreline in front
  for (let i = 0; i < 70; i++) {
    const x = sk.r(-9, 9), z = sk.r(-6, 3);
    if (Math.abs(z) < 1.4 && Math.abs(x) < 3.4) continue;
    sk.polyline([V(x - 0.06, 0, z), V(x - 0.02, 0.12, z), V(x, 0, z), V(x + 0.03, 0.1, z), V(x + 0.06, 0, z)], { layer: 'pale' });
  }
  const shore = [];
  for (let i = 0; i <= 30; i++) {
    const x = -14 + i;
    shore.push(V(x, 0, 6 + Math.sin(i * 0.7) * 0.6 + Math.sin(i * 1.9) * 0.3));
  }
  sk.polyline(shore);
  for (let k = 0; k < 6; k++) {
    const z = 8 + k * 2.5;
    for (let x = -12 + (k % 2) * 2; x < 14; x += 5) L(V(x, 0, z), V(x + 1.6, 0, z));
  }
  // mountains behind the van
  const ridge = (z, h, seed) => {
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const x = -90 + i * 7;
      pts.push(V(x, h * (0.45 + 0.35 * Math.abs(Math.sin(i * 0.6 + seed)) + 0.2 * Math.sin(i * 1.7 + seed)), z));
    }
    sk.polyline(pts, { layer: z < -60 ? 'pale' : 'ink' });
  };
  ridge(-55, 22, 0.3);
  ridge(-85, 34, 1.7);
  L(V(-120, 0, -50), V(120, 0, -50));
  // pines
  const pine = (x, z, h) => {
    sk.solid(new THREE.ConeGeometry(h * 0.28, h * 0.8, 12), { position: [x, h * 0.2 + h * 0.4, z], outline: true, strokes: false });
    sk.solid(new THREE.CylinderGeometry(h * 0.03, h * 0.03, h * 0.2, 6), { position: [x, h * 0.1, z], outline: true, strokes: false });
  };
  [[-6, -4, 4.2], [-7.4, -2.2, 3.4], [-4.8, -6, 5], [5.5, -4.5, 4.6], [7.2, -2.5, 3.6], [6.4, -7, 5.4], [-9, -6.5, 4.4], [9, -5.5, 4]].forEach(([x, z, h]) => pine(x, z, h));
}
