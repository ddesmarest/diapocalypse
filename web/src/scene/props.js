// Reusable sketched props shared by the scenes. Each prop is built in its own
// local frame (a Group placed at `at`, turned by `ry` around y; +z is "front")
// and adds its strokes in world coordinates through the group's matrix.
// Props that hold the slide (monitor, laptop) return a screen spec:
//   { center: Vector3, quaternion: Quaternion, width, height }   (16:9, facing local +z)

import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { lineMaterial, Sketch } from './sketch.js';
import { PALETTE } from '../palette.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// A placed local frame: returns the group and W(x, y, z) → world point.
export function place(sk, { at = [0, 0, 0], ry = 0, parent = sk.root } = {}) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = ry;
  parent.add(g);
  g.updateWorldMatrix(true, false);
  const W = (x, y, z) => g.localToWorld(V(x, y, z));
  return { g, W };
}

function screenSpec(obj, width, height) {
  obj.updateWorldMatrix(true, false);
  return {
    center: obj.getWorldPosition(new THREE.Vector3()),
    quaternion: obj.getWorldQuaternion(new THREE.Quaternion()),
    width, height,
  };
}

// Capsule/cylinder from a to b (local points), with an ink silhouette.
function limb(sk, g, a, b, r, { scale = [1, 1, 1], color } = {}) {
  const len = Math.max(0.001, a.distanceTo(b));
  const geo = new THREE.CapsuleGeometry(r, len, 4, 12);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return sk.solid(geo, {
    parent: g, position: a.clone().add(b).multiplyScalar(0.5).toArray(), rotation: [e.x, e.y, e.z],
    scale, outline: true, strokes: false, color, tintRange: 0.18,
  });
}

// ---------------------------------------------------------------- computers

// Desk monitor. `at` = point on the desk top under the screen. Returns the screen spec,
// or null with `off` (a dark, switched-off screen).
export function monitor(sk, { at, ry = 0, width = 0.64, off = false }) {
  const { g, W } = place(sk, { at, ry });
  const w = width, h = (width * 9) / 16, b = 0.016, cy = h / 2 + 0.17;
  // bezel: dark, so the thin band around a full-window slide reads as the monitor
  sk.box(w + 2 * b, h + 2 * b, 0.022, {
    parent: g, position: [0, cy, -0.011], color: PALETTE.ink2, tintRange: 0.25, edgeOpts: { overshoot: 1.6 },
  });
  sk.box(w * 0.62, h * 0.62, 0.04, { parent: g, position: [0, cy, -0.042] }); // rear housing
  sk.box(0.05, cy - 0.05, 0.025, { parent: g, position: [0, (cy - 0.05) / 2, -0.07], rotation: [0.08, 0, 0] });
  sk.box(0.24, 0.012, 0.17, { parent: g, position: [0, 0.006, -0.06] });
  if (off) {
    // a few pale reflections on the black glass
    sk.stroke(W(-w * 0.35, cy + h * 0.3, 0.001), W(-w * 0.15, cy + h * 0.42, 0.001), { layer: 'chalk', double: 0 });
    return null;
  }
  const marker = new THREE.Object3D();
  marker.position.set(0, cy, 0);
  g.add(marker);
  return screenSpec(marker, w, h);
}

// Laptop. `at` = point under the base center; the lid opens `open` degrees from the base.
export function laptop(sk, { at, ry = 0, open = 108, pitch = 0, parent }) {
  const { g, W } = place(sk, { at, ry, parent });
  g.rotation.x = pitch;
  g.updateWorldMatrix(true, false);
  const BW = 0.32, BD = 0.22, BT = 0.016;
  sk.box(BW, BT, BD, { parent: g, position: [0, BT / 2, 0] });
  // keyboard area and touchpad
  const y = BT + 0.0005;
  for (let i = 0; i <= 5; i++) {
    const z = -0.09 + i * 0.022;
    sk.stroke(W(-0.13, y, z), W(0.13, y, z), { layer: 'pale', overshoot: 0, double: 0 });
  }
  for (let i = 0; i <= 13; i++) {
    const x = -0.13 + i * 0.02;
    sk.stroke(W(x, y, -0.09), W(x, y, 0.02), { layer: 'pale', overshoot: 0, double: 0 });
  }
  sk.polyline([W(-0.05, y, 0.04), W(0.05, y, 0.04), W(0.05, y, 0.095), W(-0.05, y, 0.095), W(-0.05, y, 0.04)], { layer: 'pale' });
  // lid, hinged on the back edge
  const lid = new THREE.Group();
  lid.position.set(0, BT, -BD / 2);
  lid.rotation.x = -THREE.MathUtils.degToRad(open - 90);
  g.add(lid);
  lid.updateWorldMatrix(true, false);
  const LH = 0.205;
  sk.box(BW, LH, 0.008, { parent: lid, position: [0, LH / 2, -0.004], color: PALETTE.ink2, tintRange: 0.25 });
  const sw = 0.29, sh = (sw * 9) / 16;
  const marker = new THREE.Object3D();
  marker.position.set(0, LH / 2 + 0.004, 0.0006);
  lid.add(marker);
  return screenSpec(marker, sw, sh);
}

// Desktop tower (on the floor or a desk).
export function tower(sk, { at, ry = 0 }) {
  const { g, W } = place(sk, { at, ry });
  sk.box(0.2, 0.44, 0.45, { parent: g, position: [0, 0.22, 0] });
  // front panel: drive slot, button, vents
  sk.stroke(W(-0.07, 0.38, 0.226), W(0.07, 0.38, 0.226), { double: 0 });
  sk.solid(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 16), {
    parent: g, position: [0, 0.33, 0.227], rotation: [Math.PI / 2, 0, 0], outline: true, strokes: false,
  });
  for (let i = 0; i < 6; i++) {
    const yy = 0.06 + i * 0.022;
    sk.stroke(W(-0.06, yy, 0.226), W(0.06, yy, 0.226), { layer: 'pale', overshoot: 0, double: 0 });
  }
}

export function keyboard(sk, { at, ry = 0 }) {
  const { g } = place(sk, { at, ry });
  sk.box(0.44, 0.016, 0.145, { parent: g, position: [0, 0.008, 0], rotation: [0.04, 0, 0] });
  const cols = 15, rows = 5, pitch = 0.0265, k = 0.021;
  const x0 = -((cols - 1) * pitch) / 2, z0 = -((rows - 1) * pitch) / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let width = k, x = x0 + c * pitch;
      if (r === rows - 1) {
        if (c > 4 && c < 10) continue; // space bar area
        if (c === 4) { width = 5 * pitch + k; x = x0 + 6.5 * pitch; }
      }
      sk.box(width, 0.008, k, {
        parent: g, position: [x, 0.02 + (r - 2) * 0.0011, z0 + r * pitch], edgeOpts: { overshoot: 0.3, jitter: 0.5, double: 0 },
      });
    }
  }
}

export function mouse(sk, { at, ry = 0, pad = true }) {
  const { g } = place(sk, { at, ry });
  if (pad) sk.box(0.24, 0.003, 0.24, { parent: g, position: [0, 0.0015, 0], tintRange: 0.03 });
  sk.solid(new THREE.SphereGeometry(0.03, 20, 12), {
    parent: g, position: [0, 0.012, 0], scale: [1, 0.55, 1.6], outline: true, strokes: false,
  });
}

// ---------------------------------------------------------------- glass mug

// Glass mug: the coffee level shows through it. Lives in sk.dynamic.
// Returns { update(progress, time, camera) }.
export function glassMug(sk, at) {
  const R = 0.042, H = 0.1, t = 0.004, BASE = 0.008;
  const profile = [
    new THREE.Vector2(0.0005, 0), new THREE.Vector2(R - 0.004, 0), new THREE.Vector2(R, 0.005),
    new THREE.Vector2(R, H), new THREE.Vector2(R - t, H), new THREE.Vector2(R - t, BASE), new THREE.Vector2(0.0005, BASE),
  ];
  const group = new THREE.Group();
  group.position.copy(at);
  sk.dynamic.add(group);
  group.updateWorldMatrix(true, false);

  const glass = new THREE.MeshBasicMaterial({ color: PALETTE.accent, transparent: true, opacity: 0.16, depthWrite: false });
  const body = sk.solid(new THREE.LatheGeometry(profile, 40), { parent: group, material: glass, edgeOpts: { threshold: 40 } });
  body.renderOrder = 3;
  const hp = new THREE.Vector3(R + 0.003, H * 0.52, 0);
  const hr = new THREE.Euler(0, 0, -Math.PI * 0.55);
  const handleMesh = sk.solid(new THREE.TorusGeometry(0.026, 0.0065, 10, 24, Math.PI * 1.1), {
    parent: group, position: hp.toArray(), rotation: [hr.x, hr.y, hr.z], material: glass, strokes: false,
  });
  handleMesh.renderOrder = 3;
  for (const r of [0.026 - 0.0065, 0.026 + 0.0065]) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 1.1;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0).applyEuler(hr).add(hp).add(at));
    }
    sk.polyline(pts);
  }

  // silhouette of the glass wall: two vertical strokes tangent to the cylinder,
  // recomputed for the camera every frame (a transparent cylinder has no hard side edge)
  const segment = (width) => {
    const geo = new LineGeometry();
    geo.setPositions(new Float32Array(6));
    const line = new Line2(geo, lineMaterial({ width }));
    line.frustumCulled = false;
    group.add(line);
    return (a, b) => {
      const buf = geo.attributes.instanceStart.data;
      buf.array.set([a.x, a.y, a.z, b.x, b.y, b.z]);
      buf.needsUpdate = true;
    };
  };
  const sides = [segment(1.5), segment(1.5)];

  // coffee: an opaque column whose height follows the progress, crema on top
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(R - t - 0.0004, R - t - 0.0004, 1, 40).translate(0, 0.5, 0),
    [new THREE.MeshBasicMaterial({ color: PALETTE.coffee }), new THREE.MeshBasicMaterial({ color: PALETTE.crema }),
      new THREE.MeshBasicMaterial({ color: PALETTE.coffee })],
  );
  liquid.position.y = BASE;
  group.add(liquid);
  const rimPts = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    rimPts.push(Math.cos(a) * (R - t), 0, Math.sin(a) * (R - t));
  }
  const rimGeo = new LineGeometry();
  rimGeo.setPositions(rimPts);
  const rim = new Line2(rimGeo, lineMaterial({ width: 1.1 }));
  group.add(rim);

  // steam: three wavy strokes rising from the cup
  const N = 18;
  const steam = [];
  for (let i = 0; i < 3; i++) {
    const mat = lineMaterial({ width: 1.3, color: PALETTE.stone, opacity: 0.6 });
    mat.transparent = true;
    mat.depthWrite = false;
    const geo = new LineGeometry();
    geo.setPositions(new Float32Array((N + 1) * 3)); // allocated once, updated in place
    const line = new Line2(geo, mat);
    line.frustumCulled = false;
    group.add(line);
    steam.push({ line, geo, mat, phase: i * 2.1, x: (i - 1) * 0.016 });
  }

  const local = new THREE.Vector3();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    update(progress, time, camera) {
      const p = THREE.MathUtils.clamp(progress, 0, 1);
      // full near the brim at the start, a few drops left at the end
      const level = 0.003 + (H - BASE - 0.018) * (1 - p);
      liquid.scale.y = level;
      rim.position.y = BASE + level + 0.0003;

      // tangent points of the camera's view on the outer wall (in the mug's frame)
      local.copy(camera.position).sub(group.position);
      const d = Math.hypot(local.x, local.z);
      if (d > R) {
        const base = Math.atan2(local.z, local.x);
        const off = Math.acos(R / d);
        [base + off, base - off].forEach((ang, i) => {
          a.set(Math.cos(ang) * R, 0.005, Math.sin(ang) * R);
          b.set(a.x, H, a.z);
          sides[i](a, b);
        });
      }

      const strength = THREE.MathUtils.clamp(1 - p * 1.08, 0, 1);
      for (const s of steam) {
        s.line.visible = strength > 0.02;
        if (!s.line.visible) continue;
        s.mat.opacity = 0.65 * strength;
        const height = 0.05 + 0.09 * strength;
        // segment buffer layout: [x0 y0 z0 x1 y1 z1] per segment
        const buf = s.geo.attributes.instanceStart.data;
        const arr = buf.array;
        let prev = null;
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const sway = Math.sin(u * 7 + time * 1.7 + s.phase) * 0.008 * (0.3 + u);
          const cur = [s.x + sway, H + 0.015 + u * height, Math.cos(u * 5 + time * 1.3 + s.phase) * 0.004 * u];
          if (prev) arr.set([...prev, ...cur], (i - 1) * 6);
          prev = cur;
        }
        buf.needsUpdate = true;
      }
    },
  };
}

// ---------------------------------------------------------------- furniture

// Office chair; the seat faces local -z (toward a desk in front of it).
export function officeChair(sk, { at, ry = 0 }) {
  const { g } = place(sk, { at, ry });
  const o = (p, extra = {}) => ({ parent: g, position: p, ...extra });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    sk.box(0.3, 0.035, 0.045, o([Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15], { rotation: [0, -a, 0] }));
    sk.solid(new THREE.SphereGeometry(0.028, 12, 8), o([Math.cos(a) * 0.28, 0.028, Math.sin(a) * 0.28], { outline: true, strokes: false }));
  }
  sk.solid(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 20), o([0, 0.27, 0], { outline: true, edgeOpts: { threshold: 40 } }));
  sk.box(0.48, 0.07, 0.46, o([0, 0.48, 0]));
  sk.box(0.06, 0.32, 0.04, o([0, 0.66, 0.24]));
  sk.box(0.46, 0.42, 0.06, o([0, 0.98, 0.27], { rotation: [-0.12, 0, 0] }));
  for (const s of [-1, 1]) {
    sk.box(0.03, 0.2, 0.03, o([s * 0.22, 0.6, 0.02]));
    sk.box(0.06, 0.03, 0.26, o([s * 0.22, 0.71, 0.0]));
  }
}

// Simple wooden chair (café); the seat faces local -z.
export function cafeChair(sk, { at, ry = 0 }) {
  const { g } = place(sk, { at, ry });
  const o = (p, extra = {}) => ({ parent: g, position: p, ...extra });
  sk.box(0.42, 0.035, 0.4, o([0, 0.46, 0]));
  for (const [x, z] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
    sk.box(0.03, 0.45, 0.03, o([x, 0.225, z]));
  }
  for (const x of [-0.18, 0.18]) sk.box(0.03, 0.42, 0.03, o([x, 0.68, 0.185], { rotation: [-0.1, 0, 0] }));
  sk.box(0.4, 0.1, 0.025, o([0, 0.84, 0.205], { rotation: [-0.1, 0, 0] }));
  sk.box(0.36, 0.03, 0.02, o([0, 0.66, 0.195], { rotation: [-0.1, 0, 0] }));
}

export function stool(sk, { at, h = 0.75 }) {
  const { g } = place(sk, { at });
  sk.solid(new THREE.CylinderGeometry(0.19, 0.18, 0.05, 28), {
    parent: g, position: [0, h, 0], outline: true, edgeOpts: { threshold: 40 },
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const top = V(Math.cos(a) * 0.12, h - 0.02, Math.sin(a) * 0.12);
    const foot = V(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2);
    limb(sk, g, top, foot, 0.012);
  }
  sk.solid(new THREE.TorusGeometry(0.16, 0.008, 6, 28), {
    parent: g, position: [0, h * 0.35, 0], rotation: [Math.PI / 2, 0, 0], outline: true, strokes: false,
  });
}

export function roundTable(sk, { at, r = 0.35, h = 0.74 }) {
  const { g } = place(sk, { at });
  sk.solid(new THREE.CylinderGeometry(r, r, 0.03, 40), { parent: g, position: [0, h - 0.015, 0], outline: true, edgeOpts: { threshold: 40 } });
  sk.solid(new THREE.CylinderGeometry(0.03, 0.03, h - 0.03, 14), { parent: g, position: [0, (h - 0.03) / 2, 0], outline: true, strokes: false });
  sk.solid(new THREE.CylinderGeometry(0.22, 0.24, 0.025, 32), { parent: g, position: [0, 0.0125, 0], outline: true, edgeOpts: { threshold: 40 } });
}

export function plant(sk, { at, size = 1 }) {
  const [px, , pz] = at;
  const pot = new THREE.LatheGeometry(
    [V(0.001, 0, 0), V(0.1, 0, 0), V(0.135, 0.32, 0), V(0.12, 0.32, 0), V(0.001, 0.29, 0)].map((v) => new THREE.Vector2(v.x * size, v.y * size)),
    28,
  );
  sk.solid(pot, { position: [px, at[1], pz], outline: true, edgeOpts: { threshold: 40 } });
  const top = at[1] + 0.31 * size;
  for (let i = 0; i < 11; i++) {
    const ang = (i / 11) * Math.PI * 2 + sk.r(-0.2, 0.2);
    const len = sk.r(0.35, 0.65) * size;
    const rise = sk.r(0.35, 0.8) * size;
    const base = V(px, top, pz);
    const tip = V(px + Math.cos(ang) * len * 0.6, top + rise, pz + Math.sin(ang) * len * 0.6);
    const ctrl = V(px + Math.cos(ang) * len * 0.15, top + rise * 1.15, pz + Math.sin(ang) * len * 0.15);
    const side = V(-Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(0.05 * size);
    sk.polyline(new THREE.QuadraticBezierCurve3(base, ctrl.clone().add(side), tip).getPoints(10));
    sk.polyline(new THREE.QuadraticBezierCurve3(base, ctrl.clone().sub(side), tip).getPoints(10), { layer: 'pale' });
  }
}

// Edison bulb hanging from `at` (the ceiling point) by a cord of length `drop`.
export function pendant(sk, { at, drop = 1.0 }) {
  const [x, y, z] = at;
  sk.stroke(V(x, y, z), V(x, y - drop, z), { overshoot: 0, double: 0 });
  sk.solid(new THREE.CylinderGeometry(0.018, 0.022, 0.05, 14), { position: [x, y - drop - 0.025, z], outline: true, strokes: false });
  const bulb = new THREE.LatheGeometry(
    [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.045, 0.04), new THREE.Vector2(0.05, 0.09), new THREE.Vector2(0.02, 0.15), new THREE.Vector2(0.016, 0.16)],
    20,
  );
  sk.solid(bulb, { position: [x, y - drop - 0.21, z], outline: true, strokes: false, color: '#FFFDF5' });
  const fy = y - drop - 0.13;
  sk.polyline([V(x - 0.02, fy, z), V(x - 0.01, fy + 0.02, z), V(x, fy, z), V(x + 0.01, fy + 0.02, z), V(x + 0.02, fy, z)], { layer: 'pale' });
}

// Wall clock showing the real time; the face looks along local +z.
// Returns { update() }.
export function wallClock(sk, { at, ry = 0, r = 0.3 }) {
  const { g, W } = place(sk, { at, ry });
  sk.solid(new THREE.CylinderGeometry(r, r, 0.05, 48), {
    parent: g, position: [0, 0, 0.025], rotation: [Math.PI / 2, 0, 0], outline: true, edgeOpts: { threshold: 40 }, color: '#FFFFFF',
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? r * 0.74 : r * 0.82;
    sk.stroke(W(Math.sin(a) * r0, Math.cos(a) * r0, 0.051), W(Math.sin(a) * r * 0.9, Math.cos(a) * r * 0.9, 0.051), { overshoot: 0, double: 0 });
  }
  // hands: thick lines rotating in the clock's plane
  const hands = new THREE.Group();
  hands.position.copy(g.position);
  hands.rotation.copy(g.rotation);
  sk.dynamic.add(hands);
  const hand = (len, width, color, z) => {
    const geo = new LineGeometry();
    geo.setPositions([0, -len * 0.15, 0, 0, len, 0]);
    const pivot = new THREE.Group();
    pivot.position.z = z;
    pivot.add(new Line2(geo, lineMaterial({ width, color })));
    hands.add(pivot);
    return pivot;
  };
  const hh = hand(r * 0.5, 4, PALETTE.ink, 0.056);
  const mm = hand(r * 0.78, 2.6, PALETTE.ink, 0.058);
  const ss = hand(r * 0.85, 1.4, PALETTE.accent, 0.06);
  return {
    update() {
      const d = new Date();
      const s = d.getSeconds() + d.getMilliseconds() / 1000;
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      hh.rotation.z = -(h / 12) * Math.PI * 2;
      mm.rotation.z = -(m / 60) * Math.PI * 2;
      ss.rotation.z = -(Math.floor(s) / 60) * Math.PI * 2; // ticking second hand
    },
  };
}

export function suitcase(sk, { at, ry = 0 }) {
  const { g, W } = place(sk, { at, ry });
  sk.box(0.38, 0.55, 0.22, { parent: g, position: [0, 0.3, 0] });
  for (const x of [-0.12, 0.12]) sk.stroke(W(x, 0.58, -0.08), W(x, 0.92, -0.08), { double: 0 });
  sk.stroke(W(-0.13, 0.92, -0.08), W(0.13, 0.92, -0.08), { double: 0 });
  for (const x of [-0.14, 0.14]) {
    sk.solid(new THREE.SphereGeometry(0.025, 10, 8), { parent: g, position: [x, 0.025, -0.08], outline: true, strokes: false });
  }
  sk.stroke(W(-0.19, 0.3, 0.111), W(0.19, 0.3, 0.111), { layer: 'pale', double: 0 });
}

// ---------------------------------------------------------------- people

// Faceless "scale figure", as on architects' drawings. Faces local +z.
//   pose: 'stand' | 'walk' | 'sit'      arms: 'down' | 'chat' | 'lap' | 'type' | 'cup'
//   seat: seat height when sitting; reach: how far forward typing hands go
// Returns { g, head } (head: world position of the head center).
export function person(sk, { at, ry = 0, pose = 'stand', arms = 'down', seat = 0.46, reach = 0.36, handY, color, parent } = {}) {
  const { g, W } = place(sk, { at, ry, parent });
  const L = (a, b, r, opt) => limb(sk, g, a, b, r, { color, ...opt });
  let hip, shoulderY, headY, lean = 0;
  if (pose === 'sit') {
    hip = seat + 0.07;
    for (const s of [-1, 1]) {
      const h = V(s * 0.1, hip, 0), k = V(s * 0.1, hip + 0.02, 0.42), f = V(s * 0.1, 0.1, 0.47);
      L(h, k, 0.065); L(k, f, 0.052);
      sk.box(0.1, 0.06, 0.24, { parent: g, position: [s * 0.1, 0.03, 0.53], color });
    }
    lean = -0.05;
  } else {
    hip = 0.93;
    const walk = pose === 'walk';
    for (const s of [-1, 1]) {
      const h = V(s * 0.1, hip, 0);
      const fz = walk ? s * 0.2 : 0.02;
      const k = V(s * 0.1, 0.5, walk ? fz * 0.55 + 0.03 : 0.03);
      const f = V(s * 0.1, 0.1, fz);
      L(h, k, 0.068); L(k, f, 0.055);
      sk.box(0.1, 0.06, 0.24, { parent: g, position: [s * 0.1, 0.03, fz + 0.06], color });
    }
  }
  shoulderY = hip + 0.47;
  headY = hip + 0.69;
  // torso and head
  L(V(0, hip + 0.06, lean * 0.4), V(0, shoulderY - 0.04, lean), 0.15, { scale: [1, 1, 0.68] });
  L(V(0, shoulderY, lean), V(0, shoulderY + 0.07, lean), 0.045);
  sk.solid(new THREE.SphereGeometry(0.105, 18, 14), {
    parent: g, position: [0, headY, lean], scale: [1, 1.15, 1.05], outline: true, strokes: false, color, tintRange: 0.18,
  });
  // arms
  const hy = handY ?? hip + 0.12;
  for (const s of [-1, 1]) {
    const sh = V(s * 0.21, shoulderY - 0.03, lean);
    let el, hd;
    if (arms === 'lap') { el = V(s * 0.24, shoulderY - 0.28, lean + 0.06); hd = V(s * 0.13, hip + 0.1, 0.28); }
    else if (arms === 'type') { el = V(s * 0.24, shoulderY - 0.28, lean + 0.1); hd = V(s * 0.12, hy, reach); }
    else if (arms === 'cup' && s === 1) { el = V(0.25, shoulderY - 0.28, lean + 0.08); hd = V(0.15, shoulderY - 0.12, 0.25); }
    else if (arms === 'chat' && s === 1) { el = V(0.34, shoulderY - 0.24, 0); hd = V(0.2, hip + 0.06, 0.06); }
    else if (arms === 'chat') { el = V(-0.26, shoulderY - 0.26, 0.12); hd = V(-0.2, shoulderY - 0.16, 0.36); }
    else if (pose === 'walk') { el = V(s * 0.25, shoulderY - 0.27, -s * 0.1); hd = V(s * 0.26, shoulderY - 0.52, -s * 0.2); }
    else { el = V(s * 0.25, shoulderY - 0.28, 0.02); hd = V(s * 0.25, shoulderY - 0.55, 0.05); }
    L(sh, el, 0.045); L(el, hd, 0.04);
  }
  return { g, head: W(0, headY, lean) };
}

// ---------------------------------------------------------------- animated strokes

// A polyline of n points whose shape changes every frame (buffers allocated once).
// Returns set(fn): fn(i, out) writes point i into the Vector3 `out` (local to parent).
export function liveLine(parent, n, { width = 1.3, color = PALETTE.ink, opacity = 1 } = {}) {
  const geo = new LineGeometry();
  geo.setPositions(new Float32Array(n * 3));
  const line = new Line2(geo, lineMaterial({ width, color, opacity }));
  line.frustumCulled = false;
  parent.add(line);
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  const set = (fn) => {
    const buf = geo.attributes.instanceStart.data;
    const arr = buf.array;
    fn(0, p);
    for (let i = 1; i < n; i++) {
      fn(i, q);
      arr.set([p.x, p.y, p.z, q.x, q.y, q.z], (i - 1) * 6);
      p.copy(q);
    }
    buf.needsUpdate = true;
  };
  set.line = line;
  return set;
}

// n independent short strokes updated every frame (snow, rain, sparks).
// Returns set(fn): fn(i, a, b) writes the ends of stroke i.
export function liveSegments(parent, n, { width = 1.2, color = PALETTE.ink, opacity = 1 } = {}) {
  const geo = new LineGeometry();
  geo.setPositions(new Float32Array(n * 6));
  const line = new Line2(geo, lineMaterial({ width, color, opacity }));
  line.frustumCulled = false;
  parent.add(line);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return (fn) => {
    const buf = geo.attributes.instanceStart.data;
    for (let i = 0; i < n; i++) {
      fn(i, a, b);
      buf.array.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    }
    buf.needsUpdate = true;
  };
}

const _w = new THREE.Vector3(), _q = new THREE.Quaternion();
// Flickering flame: three nested teardrop outlines over a point (fireplace, campfire,
// oil lamp). Lives in sk.dynamic (or `parent`). Returns { update(time) }.
export function flame(sk, { at, size = 0.3, parent = sk.dynamic, color = PALETTE.ink }) {
  const g = new THREE.Group();
  g.position.set(...at);
  parent.add(g);
  const N = 15;
  const tongues = [0, 1, 2].map((k) => ({
    set: liveLine(g, N * 2 - 1, { width: k === 0 ? 1.6 : 1.1, color, opacity: k === 0 ? 1 : 0.6 }),
    h: size * (1 - k * 0.28), w: size * (0.42 - k * 0.1), x: (k - 1) * size * 0.12, ph: k * 1.9,
  }));
  return {
    // camera: turn the flame plane toward it (a flat flame seen edge-on would vanish)
    update(time, camera) {
      if (camera) {
        g.getWorldPosition(_w);
        const yaw = Math.atan2(camera.position.x - _w.x, camera.position.z - _w.z);
        g.parent.getWorldQuaternion(_q);
        g.rotation.y = yaw - new THREE.Euler().setFromQuaternion(_q, 'YXZ').y;
      }
      for (const f of tongues) {
        const h = f.h * (1 + 0.12 * Math.sin(time * 9 + f.ph) + 0.06 * Math.sin(time * 23 + f.ph));
        f.set((i, out) => {
          // left side bottom → tip, then right side tip → bottom
          const side = i < N ? -1 : 1;
          const v = i < N ? i / (N - 1) : (2 * N - 2 - i) / (N - 1);
          const half = f.w * Math.sin(Math.PI * Math.min(1, v * 1.15) ** 0.8) * (1 - v) ** 0.35;
          const sway = Math.sin(time * 6 + v * 4 + f.ph) * f.w * 0.35 * v;
          out.set(f.x + side * half + sway, v * h, 0);
        });
      }
    },
  };
}

// ---------------------------------------------------------------- furniture (more)

// Shelving unit, front toward local +z: w × h × d, boards every `shelf`, dividers
// every `bay`; books drawn as spine strokes (cheap, so whole walls can be lined).
export function bookshelf(sk, { at, ry = 0, w = 1.2, h = 2.0, d = 0.32, shelf = 0.38, bay = 0.9, fill = 0.85 }) {
  const { g, W } = place(sk, { at, ry });
  const o = (p, extra = {}) => ({ parent: g, position: p, ...extra });
  sk.box(w, h, 0.02, o([0, h / 2, -d / 2 + 0.01], { tintRange: 0.05 }));
  const nb = Math.max(1, Math.round(w / bay));
  for (let i = 0; i <= nb; i++) sk.box(0.025, h, d, o([-w / 2 + (w * i) / nb, h / 2, 0]));
  const levels = Math.max(1, Math.floor((h - 0.05) / shelf));
  for (let j = 0; j <= levels; j++) sk.box(w, 0.025, d, o([0, Math.min(h - 0.0125, 0.06 + j * shelf), 0]));
  const zf = d / 2 - 0.03;
  for (let j = 0; j < levels; j++) {
    const y0 = 0.075 + j * shelf;
    for (let i = 0; i < nb; i++) {
      let x = -w / 2 + (w * i) / nb + 0.02;
      const x1 = -w / 2 + (w * (i + 1)) / nb - 0.02;
      while (x < x1) {
        const bw = sk.r(0.022, 0.05);
        if (x + bw > x1) break;
        if (sk.rand() > fill) { x += bw * 2; continue; }
        const bh = shelf * sk.r(0.55, 0.85);
        const lean = sk.rand() < 0.06 ? 0.04 : 0;
        sk.stroke(W(x, y0, zf), W(x + lean, y0 + bh, zf), { overshoot: 0.2, double: 0 });
        sk.stroke(W(x + lean, y0 + bh, zf), W(x + bw + lean, y0 + bh, zf), { overshoot: 0.2, double: 0 });
        if (sk.rand() < 0.3) sk.stroke(W(x + 0.004, y0 + bh * 0.75, zf), W(x + bw - 0.004, y0 + bh * 0.75, zf), { layer: 'pale', overshoot: 0, double: 0 });
        x += bw;
      }
      sk.stroke(W(x, y0, zf), W(x, y0 + shelf * 0.6, zf), { overshoot: 0.2, double: 0 });
    }
  }
}

// Sofa, seat facing local +z; w wide. `color` tints the cushions.
export function sofa(sk, { at, ry = 0, w = 1.9, color }) {
  const { g } = place(sk, { at, ry });
  const o = (p, extra = {}) => ({ parent: g, position: p, color, ...extra });
  sk.box(w, 0.25, 0.85, o([0, 0.2, 0]));
  sk.box(w - 0.36, 0.15, 0.65, o([0, 0.4, 0.08], { tintRange: 0.18 }));
  sk.box(w, 0.5, 0.2, o([0, 0.55, -0.33]));
  for (const s of [-1, 1]) sk.box(0.18, 0.32, 0.85, o([s * (w / 2 - 0.09), 0.47, 0]));
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) for (const z of [-0.36, 0.36]) sk.box(0.05, 0.08, 0.05, o([x, 0.04, z]));
}

// Old cathode-ray monitor on a desk (`at` = desk point under it); returns the screen spec.
export function crt(sk, { at, ry = 0, color = '#E8E0CB' }) {
  const { g } = place(sk, { at, ry });
  const o = (p, extra = {}) => ({ parent: g, position: p, color, ...extra });
  sk.box(0.3, 0.03, 0.28, o([0, 0.015, -0.05]));            // swivel foot
  sk.box(0.62, 0.46, 0.08, o([0, 0.29, 0.0]));               // front bezel
  sk.box(0.5, 0.38, 0.3, o([0, 0.29, -0.19]));               // tube housing
  sk.box(0.32, 0.24, 0.12, o([0, 0.29, -0.39]));             // neck
  sk.box(0.48, 0.28, 0.01, o([0, 0.3, 0.04], { color: PALETTE.ink2, tintRange: 0.2 }));
  sk.box(0.06, 0.02, 0.01, o([0.24, 0.085, 0.041]));         // power button
  const marker = new THREE.Object3D();
  marker.position.set(0, 0.3, 0.0455);
  g.add(marker);
  return screenSpec(marker, 0.44, 0.2475);
}

// A movable sub-drawing (planes, crane jib, ladder, pendulum…): its own Sketch,
// built and returned as a group to add to sk.dynamic.
export function sub(seed, draw, { outline = 0.0022 } = {}) {
  const s = new Sketch(seed, { outline });
  draw(s);
  return s.build();
}
