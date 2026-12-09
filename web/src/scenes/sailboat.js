// Scene "sailboat": the saloon of a sailing yacht, cut open at deck level. A chart
// table with our laptop, portholes on the sea, a U-shaped settee around the saloon
// table, the companionway ladder, the mast post and a swinging oil lamp (coral).
// Outside, the hull floats on a gently moving sea.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, bookshelf, wallClock, liveLine, sub } from '../scene/props.js';
import { finishScene, poche, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -2.4, X1 = 2.6, Z0 = -1.25, Z1 = 1.25, H = 1.95;
const SEA = 0.75; // water level (the cabin sole is below it)

export function build() {
  const sk = new Sketch(1895);

  horizon(sk);
  hull(sk);

  // ---- cabin: sole, side linings (cut at deck level), bulkheads
  sk.block(X0, -0.06, Z0, X1, 0, Z1, { tintRange: 0.05 });
  for (let x = X0 + 0.25; x < X1; x += 0.25) sk.stroke(V(x, 0.001, Z0), V(x, 0.001, Z1), { layer: 'pale', overshoot: 0, double: 0 });
  sk.block(X0, 0, Z0 - 0.08, X1, H, Z0);
  poche(sk, X0, Z0 - 0.08, X1, Z0, H);
  sk.block(X0 - 0.08, 0, Z0 - 0.08, X0, H, Z1);
  poche(sk, X0 - 0.08, Z0 - 0.08, X0, Z1, H);
  for (let y = 0.9; y < H; y += 0.12) sk.stroke(V(X0, y, Z0 + 0.001), V(X1, y, Z0 + 0.001), { layer: 'pale', overshoot: 0, double: 0 });
  // portholes (round, bronze rims)
  for (const x of [-1.6, -0.2, 1.1]) {
    sk.solid(new THREE.TorusGeometry(0.15, 0.025, 8, 28), { position: [x, 1.45, Z0 + 0.01], outline: true, strokes: false });
    sk.solid(new THREE.CircleGeometry(0.15, 28), { position: [x, 1.45, Z0 + 0.002], strokes: false, color: '#FFFFFF', tintRange: 0 });
  }

  // ---- chart table against the hull, forward: our laptop
  const TY = 0.78;
  sk.block(-2.1, 0, Z0, -1.95, TY, Z0 + 0.6);
  sk.block(-2.25, TY - 0.04, Z0, -0.85, TY, Z0 + 0.65);
  sk.block(-2.25, TY, Z0 + 0.6, -0.85, TY + 0.03, Z0 + 0.65); // fiddle rail
  sk.block(-1.15, 0, Z0, -1.0, TY - 0.04, Z0 + 0.6);
  // a paper chart, dividers and the seat
  sk.box(0.45, 0.003, 0.32, { position: [-1.95, TY + 0.002, Z0 + 0.3], rotation: [0, 0.2, 0], color: '#FFFFFF' });
  sk.polyline([V(-2.05, TY + 0.005, Z0 + 0.25), V(-1.9, TY + 0.005, Z0 + 0.33), V(-1.8, TY + 0.005, Z0 + 0.28)], { layer: 'pale' });
  const screen = laptop(sk, { at: [-1.45, TY, Z0 + 0.32], open: 106 });
  const mug = glassMug(sk, V(-1.1, TY, Z0 + 0.45));
  sk.block(-1.75, 0, Z0 + 0.95, -1.15, 0.45, Z0 + 1.35);
  // instruments and books above the chart table
  bookshelf(sk, { at: [-1.55, 1.75, Z0 + 0.12], w: 1.2, h: 0.2, d: 0.2, shelf: 0.18, bay: 1.2 });
  const clock = wallClock(sk, { at: [-2.4 + 0.001, 1.45, -0.5], ry: Math.PI / 2, r: 0.12 });

  // ---- saloon: U-shaped settee and table, mast post
  sk.block(0.0, 0, Z0, 2.0, 0.42, Z0 + 0.5);
  sk.block(0.0, 0.42, Z0, 2.0, 0.8, Z0 + 0.12);
  sk.block(1.6, 0, Z0 + 0.5, 2.0, 0.42, Z1 - 0.3);
  sk.block(0.5, 0.68, Z0 + 0.65, 1.45, 0.72, Z0 + 1.35);
  sk.block(0.94, 0, Z0 + 0.95, 1.0, 0.68, Z0 + 1.05);
  sk.solid(new THREE.CylinderGeometry(0.06, 0.06, H, 14), { position: [0.2, H / 2, 0.15], outline: true, strokes: false });
  // two cushions and a rolled chart
  sk.box(0.4, 0.12, 0.3, { position: [0.4, 0.48, Z0 + 0.3], rotation: [0, 0.2, 0], tintRange: 0.2 });
  sk.solid(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 10), { position: [0.9, 0.73, Z0 + 0.95], rotation: [0, 0.4, Math.PI / 2], outline: true, strokes: false });
  // ---- companionway ladder aft
  const lx = X1 - 0.3;
  for (const z of [-0.3, 0.3]) sk.polyline([V(lx - 0.35, 0, z), V(lx + 0.15, H, z)]);
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    sk.block(lx - 0.35 + 0.5 * t - 0.1, H * t - 0.02, -0.3, lx - 0.35 + 0.5 * t + 0.1, H * t, 0.3);
  }

  // ---- swinging oil lamp over the saloon table (coral glass)
  const lamp = new THREE.Group();
  lamp.position.set(0.95, H, Z0 + 1.0);
  sk.dynamic.add(lamp);
  lamp.add(sub(77, (s) => {
    s.stroke(V(0, 0, 0), V(0, -0.35, 0), { overshoot: 0, double: 0 });
    s.solid(new THREE.CylinderGeometry(0.06, 0.08, 0.04, 16), { position: [0, -0.37, 0], outline: true, strokes: false });
    const glass = new THREE.LatheGeometry([new THREE.Vector2(0.03, 0), new THREE.Vector2(0.075, 0.07), new THREE.Vector2(0.045, 0.16), new THREE.Vector2(0.035, 0.2)], 18);
    s.solid(glass, { position: [0, -0.6, 0], outline: true, strokes: false, color: PALETTE.accent, tintRange: 0.3 });
    s.solid(new THREE.CylinderGeometry(0.06, 0.05, 0.05, 16), { position: [0, -0.62, 0], outline: true, strokes: false });
  }, { outline: 0.003 }));

  // ---- sea: moving wave strokes around the hull and through the portholes
  const waves = [];
  for (let k = 0; k < 9; k++) {
    const z = k < 4 ? 2.2 + k * 1.3 : -2.6 - (k - 4) * 3.5;
    waves.push({ set: liveLine(sk.dynamic, 40, { width: 1.0, color: PALETTE.stone, opacity: 0.7 }), z, len: 10 + k * 3, ph: k * 1.3 });
  }

  return finishScene(sk, {
    name: 'sailboat',
    screen,
    shots: {
      desk: { pos: V(-0.75, 1.5, 0.75), target: V(-1.5, 0.95, -1.1) },
      room: { pos: V(5.2, 5.4, 6.5), target: V(0.1, 0.6, 0) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      clock.update();
      lamp.rotation.z = 0.12 * Math.sin(time * 1.1);
      lamp.rotation.x = 0.05 * Math.sin(time * 0.8 + 1);
      for (const w of waves) {
        w.set((i, out) => {
          const x = -w.len / 2 + (w.len * i) / 39;
          out.set(x, SEA + 0.04 * Math.sin(x * 1.3 + time * 1.6 + w.ph), w.z + 0.08 * Math.sin(x * 0.7 - time + w.ph));
        });
      }
    },
  });
}

// Hull lines: sheer, waterline and a few sections, from bow (-x) to stern (+x).
function hull(sk) {
  const sheer = (x) => 1.32 - 0.25 * ((x - 0.5) / 5) ** 2;           // deck edge half-beam
  const deckY = (x) => H + 0.05 + 0.25 * ((x - 0.5) / 5) ** 2;
  const xs = [];
  for (let x = -5; x <= 5.2; x += 0.34) xs.push(x);
  const halfBeam = (x) => Math.max(0.02, sheer(x) * Math.sqrt(Math.max(0, 1 - ((x - 0.4) / 4.9) ** 2)));
  for (const s of [-1, 1]) {
    sk.polyline(xs.map((x) => V(x, deckY(x), s * (halfBeam(x) + 0.1))));
    sk.polyline(xs.map((x) => V(x, SEA, s * halfBeam(x) * 0.88)), { layer: 'pale' });
  }
  sk.polyline(xs.map((x) => V(x, -0.35 + 0.2 * ((x - 0.4) / 4.6) ** 2, 0)), { layer: 'pale' });
  for (const x of [-3.6, -2.4, X1 + 0.6, 3.8, 4.8]) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      const hb = halfBeam(x) + 0.1;
      pts.push(V(x, deckY(x) - (deckY(x) + 0.3) * Math.sin(a / 2) ** 1.6, -Math.cos(a) * hb * Math.cos(a / 2) ** 0.4 * (i <= 6 ? 1 : 1)));
    }
    sk.polyline(pts, { layer: 'pale' });
  }
  // keel fin and rudder
  sk.block(-0.4, -1.4, -0.06, 0.6, -0.3, 0.06);
  sk.block(3.9, -0.9, -0.04, 4.3, 0.2, 0.04);
  // mast stump above the cut and the boom (drawn short, the rest is off the sheet)
  sk.solid(new THREE.CylinderGeometry(0.08, 0.09, 1.6, 14), { position: [0.2, H + 0.8, 0.15], outline: true, strokes: false });
  sk.stroke(V(0.2, H + 1.2, 0.15), V(3.6, H + 1.1, 0.15));
}

function horizon(sk) {
  sk.stroke(V(-400, SEA, -300), V(400, SEA, -300), { layer: 'pale', double: 0, overshoot: 0 });
  // a far headland with a lighthouse
  sk.polyline([V(-180, SEA, -280), V(-150, 12, -280), V(-110, 18, -280), V(-70, 9, -280), V(-40, SEA, -280)], { layer: 'pale' });
  sk.box(2.5, 14, 2.5, { position: [-112, 25, -280] });
}
