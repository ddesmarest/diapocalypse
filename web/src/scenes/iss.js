// Scene "iss": a laboratory module of the International Space Station, cut open
// along its top and near side. Rack walls, handrails and foot loops, our laptop on
// a mounting arm; tools (screwdriver with a coral handle, wrench, pliers, hammer,
// duct tape, nuts) and an astronaut drift in zero gravity. Outside: a solar array
// wing, the curve of the Earth and stars.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { laptop, person, sub, wallClock } from '../scene/props.js';
import { finishScene, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -3.6, X1 = 3.6;   // module length
const W = 1.05;              // half width of the square rack cross-section (deck y = 0)
const YC = 1.05, R = 1.6;    // pressure hull: axis along x at y = YC, radius R
// hull point at angle a (a = π/2 top, π far side, 3π/2 bottom, 2π near side at axis height)
const hullPt = (x, a, r = R) => V(x, YC + r * Math.sin(a), r * Math.cos(a));
const A0 = Math.PI / 2, A1 = 2 * Math.PI;

export function build() {
  const sk = new Sketch(1998); // first ISS module launched

  space(sk);
  solarWing(sk);

  // ---- pressure hull: paper faces seen from both sides, ring frames and stringers
  const hullMat = sk.track(new THREE.MeshBasicMaterial({
    color: PALETTE.panel, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  }));
  sk.solid(new THREE.CylinderGeometry(R, R, X1 - X0, 48, 1, true, A0, A1 - A0), {
    position: [0, YC, 0], rotation: [0, 0, Math.PI / 2], material: hullMat, strokes: false,
  });
  for (let x = X0; x <= X1 + 1e-6; x += (X1 - X0) / 8) {
    const pts = [];
    for (let i = 0; i <= 36; i++) pts.push(hullPt(x, A0 + ((A1 - A0) * i) / 36));
    sk.polyline(pts, { layer: Math.abs(Math.abs(x) - X1) < 1e-6 ? 'ink' : 'pale' });
  }
  for (const a of [A0, A1]) sk.stroke(hullPt(X0, a), hullPt(X1, a));          // cut edges
  for (const a of [A0 + 0.5, Math.PI, Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
    sk.stroke(hullPt(X0, a), hullPt(X1, a), { layer: 'pale', overshoot: 0, double: 0 });
  }

  // ---- end bulkheads: hatch to the next module (x0), round window (x1)
  for (const x of [X0, X1]) {
    sk.solid(new THREE.CircleGeometry(R, 48, -Math.PI, (A1 - A0)), {
      position: [x, YC, 0], rotation: [0, Math.PI / 2, 0], material: hullMat, strokes: false,
    });
  }
  const hatch = 0.55;
  for (const [y0, y1, z0, z1] of [[YC - hatch, YC + hatch, -hatch - 0.08, -hatch], [YC - hatch, YC + hatch, hatch, hatch + 0.08],
    [YC - hatch - 0.08, YC - hatch, -hatch - 0.08, hatch + 0.08], [YC + hatch, YC + hatch + 0.08, -hatch - 0.08, hatch + 0.08]]) {
    sk.block(X0, y0, z0, X0 + 0.08, y1, z1);
  }
  sk.block(X0 - 0.01, YC - hatch, -hatch, X0 + 0.001, YC + hatch, hatch, { color: PALETTE.ink2, tintRange: 0 });
  sk.solid(new THREE.TorusGeometry(0.42, 0.05, 10, 36), { position: [X1 - 0.03, YC + 0.1, -0.1], rotation: [0, Math.PI / 2, 0], outline: true, strokes: false });
  sk.solid(new THREE.CircleGeometry(0.42, 36), { position: [X1 - 0.005, YC + 0.1, -0.1], rotation: [0, -Math.PI / 2, 0], color: '#FFFFFF', tintRange: 0, strokes: false });
  // the Earth's limb through the window
  sk.polyline(Array.from({ length: 11 }, (_, i) => {
    const t = (i / 10) * 2 - 1;
    return V(X1 - 0.008, YC - 0.05 + 0.12 * (1 - t * t) - 0.08 * t, -0.1 + t * 0.4 * Math.sqrt(1 - (0.12 * t) ** 2));
  }), { layer: 'pale' });

  // ---- deck: rack faces with foot loops
  sk.block(X0, -0.3, -W, X1, 0, W, { tintRange: 0.05 });
  for (let x = X0 + 0.9; x < X1; x += 0.9) sk.stroke(V(x, 0.001, -W), V(x, 0.001, W), { layer: 'pale', overshoot: 0, double: 0 });
  sk.stroke(V(X0, 0.001, 0), V(X1, 0.001, 0), { layer: 'pale', overshoot: 0, double: 0 });
  for (let x = X0 + 0.45; x < X1; x += 0.9) {
    sk.polyline([V(x - 0.15, 0.002, 0.25), V(x - 0.12, 0.06, 0.25), V(x + 0.12, 0.06, 0.25), V(x + 0.15, 0.002, 0.25)]);
  }

  // ---- back wall: a row of racks with panels, knobs, stowage bags and handrails
  const RZ = -W; // rack face
  sk.block(X0, 0, -W - 0.25, X1, 2 * W, RZ);
  const rackW = (X1 - X0) / 7;
  for (let i = 0; i < 7; i++) {
    const x0 = X0 + i * rackW, x1 = x0 + rackW;
    sk.stroke(V(x1, 0, RZ + 0.001), V(x1, 2 * W, RZ + 0.001), { overshoot: 0 });
    if (i === 3) continue; // the workstation rack, behind the laptop
    for (let k = 1; k < 5; k++) {
      const y = (k * 2 * W) / 5;
      sk.stroke(V(x0 + 0.05, y, RZ + 0.002), V(x1 - 0.05, y, RZ + 0.002), { layer: 'pale', overshoot: 0, double: 0 });
    }
    // a stowage bag strapped on some racks, panel knobs on the others
    if (i % 2 === 0) {
      sk.box(rackW * 0.7, 0.5, 0.22, { position: [(x0 + x1) / 2, 1.25 + (i % 3) * 0.12, RZ + 0.11], rotation: [0, 0, sk.r(-0.06, 0.06)], tintRange: 0.2 });
      sk.stroke(V(x0 + 0.08, 1.25, RZ + 0.225), V(x1 - 0.08, 1.25, RZ + 0.225), { double: 0 });
    } else {
      for (let k = 0; k < 4; k++) {
        sk.solid(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), {
          position: [x0 + 0.2 + k * 0.17, 1.35, RZ + 0.01], rotation: [Math.PI / 2, 0, 0], outline: true, strokes: false,
        });
      }
      sk.block(x0 + 0.15, 0.95, RZ, x1 - 0.15, 1.15, RZ + 0.01, { color: PALETTE.ink2, tintRange: 0 });
    }
    sk.box(rackW * 0.6, 0.35, 0.16, { position: [(x0 + x1) / 2, 0.4, RZ + 0.08], tintRange: 0.15 });
  }
  // handrails across the racks, on stand-offs
  for (const y of [1.85, 0.72]) {
    for (let x = X0 + 0.3; x < X1 - 0.3; x += 1.4) {
      sk.solid(new THREE.CylinderGeometry(0.016, 0.016, 0.6, 10), { position: [x + 0.3, y, RZ + 0.08], rotation: [0, 0, Math.PI / 2], outline: true, strokes: false });
      for (const s of [0, 0.6]) sk.stroke(V(x + s, y, RZ), V(x + s, y, RZ + 0.08), { double: 0 });
    }
  }
  // light panels at the top of the racks
  for (let x = X0 + 0.5; x < X1; x += 1.8) sk.block(x, 2 * W - 0.12, RZ, x + 0.8, 2 * W - 0.04, RZ + 0.04, { color: '#FFFFFF', tintRange: 0 });
  const clock = wallClock(sk, { at: [-1.25, 1.7, RZ + 0.001], r: 0.13 });

  // ---- laptop on its mounting arm, cables floating loose
  const LY = 1.0, LZ = -0.62;
  sk.block(-0.08, LY - 0.25, RZ, 0.08, LY - 0.17, LZ - 0.02);           // arm
  sk.block(-0.03, LY - 0.17, LZ - 0.12, 0.03, LY - 0.02, LZ - 0.08);    // post
  sk.box(0.4, 0.02, 0.28, { position: [0, LY - 0.01, LZ] });            // tray
  const screen = laptop(sk, { at: [0, LY, LZ], open: 104 });
  for (const [a, c, b] of [
    [V(0.16, LY + 0.01, LZ - 0.05), V(0.55, LY - 0.45, LZ + 0.1), V(0.45, 0.85, RZ + 0.01)],
    [V(-0.16, LY + 0.01, LZ - 0.08), V(-0.5, LY + 0.5, LZ + 0.05), V(-0.62, 1.6, RZ + 0.01)],
  ]) sk.polyline(new THREE.QuadraticBezierCurve3(a, c, b).getPoints(14));

  // ---- floating things: each a small drawing of its own, drifting and tumbling
  const floaters = [
    { draw: screwdriver, at: [0.78, 1.42, -0.42], rot: [0.4, 0.2, 0.9], spin: [0.13, 0.21, 0.08] },
    { draw: wrench, at: [-0.95, 1.55, -0.3], rot: [1.2, 0.4, 0.3], spin: [-0.09, 0.15, 0.11] },
    { draw: pliers, at: [-0.3, 1.8, -0.2], rot: [0.3, 1.1, 0.5], spin: [0.1, -0.12, 0.16] },
    { draw: hammer, at: [2.6, 1.65, -0.2], rot: [0.9, 0.2, -0.6], spin: [0.07, 0.1, -0.12] },
    { draw: ductTape, at: [-1.1, 0.6, -0.1], rot: [1.1, 0.3, 0.2], spin: [0.18, 0.07, 0.1] },
    { draw: nut, at: [0.62, 0.62, -0.15], rot: [0.5, 0, 0.3], spin: [0.4, 0.3, 0.2] },
    { draw: nut, at: [1.05, 1.82, -0.55], rot: [1.3, 0.2, 0], spin: [-0.3, 0.45, 0.25] },
    { draw: screw, at: [-0.55, 1.2, -0.1], rot: [0.2, 0, 1.2], spin: [0.35, -0.2, 0.5] },
    { draw: screw, at: [1.35, 1.3, -0.65], rot: [0.9, 0.5, 0], spin: [-0.25, 0.3, 0.4] },
  ].map((f, i) => {
    const g = new THREE.Group();
    g.position.set(...f.at);
    sk.dynamic.add(g);
    g.scale.setScalar(1.5); // a little larger than life, to read from the desk shot
    g.add(sub(500 + i, f.draw));
    return { g, ...f, ph: i * 1.7 };
  });

  // ---- an astronaut drifting along the module, head toward the window
  const astro = new THREE.Group();
  astro.position.set(-2.2, 1.05, 0.15);
  sk.dynamic.add(astro);
  astro.add(sub(42, (s) => person(s, { at: [0, -0.9, 0], parent: s.root, pose: 'walk', arms: 'chat' })));

  return finishScene(sk, {
    name: 'iss',
    screen,
    shots: {
      desk: { pos: V(1.25, 1.65, 1.3), target: V(-0.1, 1.1, -0.7), fov: 50 },
      room: { pos: V(6.6, 5.6, 7.4), target: V(0, 0.9, 0) },
    },
    update(progress, time) {
      clock.update();
      for (const f of floaters) {
        const t = time + f.ph;
        f.g.position.set(f.at[0] + 0.05 * Math.sin(t * 0.31), f.at[1] + 0.06 * Math.sin(t * 0.23 + 1), f.at[2] + 0.04 * Math.sin(t * 0.27 + 2));
        f.g.rotation.set(f.rot[0] + f.spin[0] * time, f.rot[1] + f.spin[1] * time, f.rot[2] + f.spin[2] * time);
      }
      astro.position.y = 1.05 + 0.06 * Math.sin(time * 0.35);
      astro.rotation.set(0.25 * Math.sin(time * 0.2), 0.3, -1.35 + 0.08 * Math.sin(time * 0.27));
    },
  });
}

// ---------------------------------------------------------------- tools (local frames, ~centered)

function screwdriver(s) {
  const handle = new THREE.LatheGeometry([
    new THREE.Vector2(0.001, 0), new THREE.Vector2(0.016, 0.005), new THREE.Vector2(0.019, 0.04),
    new THREE.Vector2(0.017, 0.09), new THREE.Vector2(0.012, 0.11), new THREE.Vector2(0.006, 0.115),
  ], 14);
  s.solid(handle, { position: [0, -0.1, 0], outline: true, strokes: false, color: PALETTE.accent, tintRange: 0.3 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    s.stroke(V(Math.cos(a) * 0.019, -0.085, Math.sin(a) * 0.019), V(Math.cos(a) * 0.018, -0.02, Math.sin(a) * 0.018), { layer: 'pale', overshoot: 0, double: 0 });
  }
  s.solid(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), { position: [0, 0.085, 0], outline: true, strokes: false });
  s.box(0.012, 0.018, 0.002, { position: [0, 0.16, 0] });
}

function wrench(s) {
  s.box(0.17, 0.022, 0.006, {});
  // open jaw at +x: a C of three bars
  s.box(0.016, 0.05, 0.007, { position: [0.095, 0, 0] });
  for (const y of [-0.022, 0.022]) s.box(0.03, 0.01, 0.007, { position: [0.115, y, 0] });
  // ring at -x
  s.solid(new THREE.TorusGeometry(0.022, 0.007, 6, 18), { position: [-0.105, 0, 0], outline: true, strokes: false });
}

function pliers(s) {
  for (const sgn of [-1, 1]) {
    // a jaw and a handle on each side of the pivot, crossing there
    s.box(0.07, 0.01, 0.006, { position: [0.035, sgn * 0.006, 0], rotation: [0, 0, -sgn * 0.1] });
    s.solid(new THREE.CapsuleGeometry(0.009, 0.11, 3, 8), {
      position: [-0.065, sgn * 0.022, 0], rotation: [0, 0, Math.PI / 2 + sgn * 0.3], outline: true, strokes: false, tintRange: 0.25,
    });
  }
  s.solid(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10), { rotation: [Math.PI / 2, 0, 0], outline: true, strokes: false });
}

function hammer(s) {
  s.box(0.022, 0.26, 0.014, { position: [0, -0.02, 0] });
  s.box(0.11, 0.032, 0.032, { position: [0.015, 0.12, 0] });
  s.box(0.03, 0.026, 0.026, { position: [-0.045, 0.12, 0], rotation: [0, 0, 0.3] });
}

function ductTape(s) {
  s.solid(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 24, 1, true), { outline: true, edgeOpts: { threshold: 40 } });
  s.solid(new THREE.CylinderGeometry(0.03, 0.03, 0.045, 18, 1, true), { strokes: false, edgeOpts: { threshold: 40 } });
  for (const y of [-0.0225, 0.0225]) {
    const ring = (r) => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return V(Math.cos(a) * r, y, Math.sin(a) * r); });
    s.polyline(ring(0.05)); s.polyline(ring(0.03));
  }
  // a loose tail of tape curling away
  s.polyline(new THREE.QuadraticBezierCurve3(V(0.05, 0.0225, 0), V(0.1, 0.03, 0.06), V(0.13, 0.0, 0.1)).getPoints(8));
  s.polyline(new THREE.QuadraticBezierCurve3(V(0.05, -0.0225, 0), V(0.1, -0.015, 0.06), V(0.13, -0.045, 0.1)).getPoints(8));
}

function nut(s) {
  s.solid(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 6), { outline: true });
  const hole = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return V(Math.cos(a) * 0.009, 0.0061, Math.sin(a) * 0.009); });
  s.polyline(hole, { layer: 'pale' });
}

function screw(s) {
  s.solid(new THREE.CylinderGeometry(0.013, 0.013, 0.006, 14), { position: [0, 0.03, 0], outline: true, strokes: false });
  s.solid(new THREE.CylinderGeometry(0.0045, 0.002, 0.055, 8), { outline: true, strokes: false });
  for (let i = 0; i < 6; i++) s.stroke(V(-0.006, -0.02 + i * 0.008, 0), V(0.006, -0.016 + i * 0.008, 0), { overshoot: 0, double: 0 });
}

// ---------------------------------------------------------------- outside

function solarWing(sk) {
  // truss leaving the far side of the hull, a blanket wing on each side
  const z0 = -R - 0.1, z1 = -11;
  for (const [y, x] of [[YC - 0.15, -0.15], [YC - 0.15, 0.15], [YC + 0.15, -0.15], [YC + 0.15, 0.15]]) sk.stroke(V(x, y, z0), V(x, y, z1));
  for (let z = z0; z > z1; z -= 0.5) {
    sk.polyline([V(-0.15, YC - 0.15, z), V(0.15, YC + 0.15, z - 0.5), V(0.15, YC - 0.15, z - 0.5)], { layer: 'pale' });
  }
  for (const sgn of [-1, 1]) {
    const xa = sgn * 0.5, xb = sgn * 3.0, za = -3.0, zb = -10.5, y = YC;
    sk.block(Math.min(xa, xb), y - 0.01, zb, Math.max(xa, xb), y + 0.01, za, { tintRange: 0.05 });
    for (let z = za - 0.5; z > zb; z -= 0.5) sk.stroke(V(xa, y + 0.012, z), V(xb, y + 0.012, z), { layer: 'pale', overshoot: 0, double: 0 });
    sk.stroke(V((xa + xb) / 2, y + 0.012, za), V((xa + xb) / 2, y + 0.012, zb), { layer: 'pale', overshoot: 0, double: 0 });
  }
}

function space(sk) {
  // the Earth's limb, far below and behind, with the thin line of the atmosphere
  const C = V(0, -260, -180);
  for (const [r, layer] of [[230, 'ink'], [234, 'pale']]) {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const a = Math.PI / 2 + ((i / 60) - 0.5) * 1.5;
      pts.push(V(C.x + r * Math.cos(a), C.y + r * Math.sin(a), C.z));
    }
    sk.polyline(pts, { layer });
  }
  // a few cloud bands on the Earth
  for (let k = 0; k < 7; k++) {
    const a = Math.PI / 2 + sk.r(-0.5, 0.5), r = sk.r(200, 225);
    const p = V(C.x + r * Math.cos(a), C.y + r * Math.sin(a), C.z + 1);
    sk.polyline([0, 1, 2, 3].map((j) => V(p.x + j * 6, p.y + Math.sin(j * 1.7 + k) * 1.5, p.z)), { layer: 'pale' });
  }
  // stars: tiny crosses on a far sphere, above the limb
  for (let i = 0; i < 140; i++) {
    const th = sk.r(0, Math.PI * 2), ph = sk.r(-0.1, 1.3);
    const d = 300;
    const p = V(d * Math.cos(ph) * Math.cos(th), d * Math.sin(ph), d * Math.cos(ph) * Math.sin(th));
    const sz = sk.r(0.6, 1.6);
    sk.segments.pale.push(p.x - sz, p.y, p.z, p.x + sz, p.y, p.z, p.x, p.y - sz, p.z, p.x, p.y + sz, p.z);
  }
}
