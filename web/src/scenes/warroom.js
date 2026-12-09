// Scene "warroom": an incident room. A wall of monitoring screens with live graphs
// (one coral incident curve spiking), a long meeting table with pizza boxes and
// cups, people standing and pointing, a whiteboard, a clock. Our laptop is at the
// near end of the table, facing the screen wall.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, glassMug, officeChair, person, sofa, wallClock, liveLine, pendant } from '../scene/props.js';
import { finishScene, floorSlab, wall, floorGrid, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -4.2, X1 = 4.2, Z0 = -3.2, Z1 = 3.6, H = 3.0, T = 0.25;
const TY = 0.75;

export function build() {
  const sk = new Sketch(2003); // the Northeast blackout

  // ---- shell
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  floorGrid(sk, X0, Z0, X1, Z1, 0.5);
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H, openings: [{ a0: 2.4, a1: 3.3, y0: 0, y1: 2.1 }] });

  // ---- screen wall: 4 × 2 dark panels with live graphs
  const panels = [];
  const PW = 1.4, PH = 0.8, GAP = 0.05, PY0 = 0.95;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const x = (c - 1.5) * (PW + GAP), y = PY0 + r * (PH + GAP) + PH / 2;
      sk.box(PW, PH, 0.05, { position: [x, y, Z0 + 0.03], color: PALETTE.ink2, tintRange: 0.1 });
      panels.push({ x, y, kind: (r * 4 + c) % 4, incident: r === 1 && c === 2 });
    }
  }
  sk.block(-3.05, PY0 - 0.12, Z0, 3.05, PY0 - 0.06, Z0 + 0.12); // shelf under the screens
  const fz = Z0 + 0.058;
  const graphs = panels.map((p) => {
    // static chrome: axes and a title bar
    const C = (a, b) => sk.stroke(a, b, { layer: 'chalk', overshoot: 0, double: 0 });
    C(V(p.x - PW / 2 + 0.08, p.y - PH / 2 + 0.1, fz), V(p.x + PW / 2 - 0.08, p.y - PH / 2 + 0.1, fz));
    C(V(p.x - PW / 2 + 0.08, p.y - PH / 2 + 0.1, fz), V(p.x - PW / 2 + 0.08, p.y + PH / 2 - 0.15, fz));
    C(V(p.x - PW / 2 + 0.08, p.y + PH / 2 - 0.07, fz), V(p.x - PW / 2 + 0.45, p.y + PH / 2 - 0.07, fz));
    const color = p.incident ? PALETTE.accent : PALETTE.panel;
    return { p, set: liveLine(sk.dynamic, 40, { width: p.incident ? 2.2 : 1.3, color }) };
  });

  // ---- meeting table along z, chairs, pizza, cups, laptops
  const tz0 = -1.6, tz1 = 2.0;
  sk.block(-0.6, TY - 0.04, tz0, 0.6, TY, tz1);
  for (const z of [tz0 + 0.3, tz1 - 0.3]) sk.block(-0.4, 0, z - 0.05, 0.4, TY - 0.04, z + 0.05);
  for (let k = 0; k < 4; k++) {
    const z = tz0 + 0.45 + k * 0.9;
    officeChair(sk, { at: [-1.05, 0, z], ry: -Math.PI / 2 - 0.1 * (k % 2) });
    if (k !== 1) officeChair(sk, { at: [1.05, 0, z], ry: Math.PI / 2 + 0.15 });
  }
  // pizza boxes, one open
  sk.box(0.42, 0.04, 0.42, { position: [-0.15, TY + 0.02, -0.6], rotation: [0, 0.2, 0] });
  sk.box(0.42, 0.04, 0.42, { position: [-0.12, TY + 0.06, -0.62], rotation: [0, 0.35, 0] });
  sk.box(0.42, 0.04, 0.42, { position: [0.2, TY + 0.02, 0.3], rotation: [0, -0.1, 0] });
  sk.box(0.42, 0.42, 0.02, { position: [0.2, TY + 0.24, 0.1], rotation: [-0.25, -0.1, 0] });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047;
    sk.polyline([V(0.2, TY + 0.045, 0.3), V(0.2 + Math.cos(a) * 0.17, TY + 0.045, 0.3 + Math.sin(a) * 0.17)], { layer: 'pale' });
  }
  for (const [x, z] of [[-0.4, 0.9], [0.35, -1.2], [0.45, 1.3], [-0.45, -0.1]]) {
    sk.solid(new THREE.CylinderGeometry(0.04, 0.032, 0.11, 14), { position: [x, TY + 0.055, z], outline: true, edgeOpts: { threshold: 40 } });
  }
  laptop(sk, { at: [-0.3, TY, -1.3], ry: Math.PI / 2 + 0.3, open: 105 });
  laptop(sk, { at: [0.3, TY, 0.95], ry: -Math.PI / 2, open: 110 });
  // ours: at the near end, facing +z (we sit at +z, looking at the screen wall)
  const screen = laptop(sk, { at: [0, TY, tz1 - 0.2], open: 106 });
  const mug = glassMug(sk, V(0.3, TY, tz1 - 0.12));
  officeChair(sk, { at: [0, 0, tz1 + 0.5], ry: 0 });

  // ---- people
  person(sk, { at: [-1.05, 0, tz0 + 2.25], ry: Math.PI / 2, pose: 'sit', seat: 0.52, arms: 'type', reach: 0.45, handY: TY + 0.02 });
  person(sk, { at: [1.05, 0, tz0 + 0.45], ry: -Math.PI / 2, pose: 'sit', seat: 0.52, arms: 'lap' });
  person(sk, { at: [1.3, 0, -2.3], ry: Math.PI + 0.4, arms: 'chat' });
  person(sk, { at: [-1.6, 0, -2.4], ry: Math.PI - 0.3, arms: 'cup' });
  person(sk, { at: [2.6, 0, 1.2], ry: -Math.PI / 2 - 0.4, pose: 'walk' });

  // ---- whiteboard with a timeline, clock, sofa, lights
  sk.block(X0, 0.9, -1.8, X0 + 0.03, 2.1, 1.2, { color: '#FFFFFF', tintRange: 0.05 });
  const wx = X0 + 0.032;
  sk.polyline([V(wx, 1.5, -1.6), V(wx, 1.5, 1.0)]);
  for (let k = 0; k < 6; k++) {
    const z = -1.5 + k * 0.48;
    sk.stroke(V(wx, 1.45, z), V(wx, 1.55, z), { overshoot: 0, double: 0 });
    sk.stroke(V(wx, 1.65 + (k % 2) * 0.2, z - 0.1), V(wx, 1.65 + (k % 2) * 0.2, z + 0.25), { layer: 'pale', overshoot: 0, double: 0 });
  }
  const clock = wallClock(sk, { at: [X0 + 0.001, 2.45, -0.3], ry: Math.PI / 2, r: 0.25 });
  sofa(sk, { at: [3.3, 0, -1.4], ry: -Math.PI / 2, w: 1.8 });
  for (const z of [-1.0, 0.9]) pendant(sk, { at: [0, H, z], drop: 1.0 });

  return finishScene(sk, {
    name: 'warroom',
    screen,
    shots: {
      desk: { pos: V(0.55, 1.5, 3.25), target: V(-0.05, 1.0, -1.5), fov: 45 },
      room: { pos: V(7.2, 6.4, 8.4), target: V(-0.3, 0.9, -0.2) },
    },
    update(progress, time, camera) {
      mug.update(progress, time, camera);
      clock.update();
      for (const { p, set } of graphs) {
        set((i, out) => {
          const u = i / 39;
          const s = u * 6 + time * 0.8;
          let v;
          if (p.incident) v = 0.15 + 0.08 * Math.sin(s * 3.1) + (u > 0.6 ? 0.42 * Math.min(1, (u - 0.6) * 5) : 0) + 0.04 * Math.sin(s * 11);
          else if (p.kind === 0) v = 0.35 + 0.15 * Math.sin(s) + 0.05 * Math.sin(s * 4.3);
          else if (p.kind === 1) v = 0.2 + 0.25 * Math.abs(Math.sin(s * 0.7)) ** 3 + 0.04 * Math.sin(s * 7);
          else if (p.kind === 2) v = 0.45 + 0.08 * Math.sin(s * 2.3) - 0.1 * u;
          else v = 0.3 + 0.12 * Math.sin(s * 1.6) * Math.cos(s * 0.4);
          out.set(p.x - PW / 2 + 0.1 + u * (PW - 0.2), p.y - PH / 2 + 0.12 + v * (PH - 0.32), Z0 + 0.06);
        });
      }
    },
  });
}
