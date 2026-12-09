// Helpers shared by the scene modules: architectural shell pieces and the
// final assembly of a scene object.
//
// A scene object is:
//   { name, root, screen, shots: { desk, room }, update(progress, time, camera), setDraw(t) }
// where screen = { center, quaternion, width, height } and a shot = { pos, target, fov? }.

import * as THREE from 'three';
import { makeHole } from '../scene/screen.js';
import { PALETTE } from '../palette.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function finishScene(sk, { name, screen, shots, update = () => {} }) {
  sk.build();
  sk.root.add(makeHole(screen));
  sk.root.visible = false;
  return {
    name, root: sk.root, screen, shots, update,
    setDraw: (t) => sk.setDraw(t),
  };
}

// Floor slab (top at y = 0) with its cut edge.
export function floorSlab(sk, x0, z0, x1, z1) {
  sk.block(x0, -0.08, z0, x1, 0, z1, { tintRange: 0.05 });
}

// Dark "poché" fill on the cut top of a wall, like a section drawing.
export function poche(sk, x0, z0, x1, z1, y) {
  if (!sk._poche) sk._poche = sk.track(new THREE.MeshBasicMaterial({ color: PALETTE.ink2 }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), sk._poche);
  m.rotation.x = -Math.PI / 2;
  m.position.set((x0 + x1) / 2, y + 0.001, (z0 + z1) / 2);
  sk.root.add(m);
}

// Straight wall cut at height h, running along `axis` ('x' or 'z') from a0 to a1,
// with its faces at c0..c1 on the other axis. Openings: [{ a0, a1, y0, y1 }].
export function wall(sk, { axis = 'x', a0, a1, c0, c1, h, openings = [] }) {
  const blk = (u0, y0, u1, y1) => {
    if (u1 - u0 < 1e-4 || y1 - y0 < 1e-4) return;
    if (axis === 'x') sk.block(u0, y0, c0, u1, y1, c1);
    else sk.block(c0, y0, u0, c1, y1, u1);
  };
  const ops = [...openings].sort((p, q) => p.a0 - q.a0);
  let u = a0;
  for (const o of ops) {
    blk(u, 0, o.a0, h);
    blk(o.a0, 0, o.a1, o.y0);
    blk(o.a0, o.y1, o.a1, h);
    u = o.a1;
  }
  blk(u, 0, a1, h);
  if (axis === 'x') poche(sk, a0, c0, a1, c1, h);
  else poche(sk, c0, a0, c1, a1, h);
}

// Window frame with mullions in an opening of a wall (see wall()); `c` is the
// frame plane on the other axis; nx × ny panes.
export function glazing(sk, { axis = 'x', a0, a1, y0, y1, c, nx = 2, ny = 1, bar = 0.035 }) {
  const blk = (u0, v0, u1, v1, d) => {
    if (axis === 'x') sk.block(u0, v0, c - d, u1, v1, c + d);
    else sk.block(c - d, v0, u0, c + d, v1, u1);
  };
  blk(a0, y0, a0 + bar, y1, 0.025);
  blk(a1 - bar, y0, a1, y1, 0.025);
  blk(a0, y0, a1, y0 + bar, 0.025);
  blk(a0, y1 - bar, a1, y1, 0.025);
  for (let i = 1; i < nx; i++) {
    const u = a0 + ((a1 - a0) * i) / nx;
    blk(u - bar / 2, y0, u + bar / 2, y1, 0.018);
  }
  for (let j = 1; j < ny; j++) {
    const v = y0 + ((y1 - y0) * j) / ny;
    blk(a0, v - bar / 2, a1, v + bar / 2, 0.018);
  }
}

// Square floor tiles / carpet grid as pale lines.
export function floorGrid(sk, x0, z0, x1, z1, step) {
  for (let x = x0 + step; x < x1 - 1e-6; x += step) sk.stroke(V(x, 0.001, z0), V(x, 0.001, z1), { layer: 'pale', overshoot: 0, double: 0, jitter: 0.4 });
  for (let z = z0 + step; z < z1 - 1e-6; z += step) sk.stroke(V(x0, 0.001, z), V(x1, 0.001, z), { layer: 'pale', overshoot: 0, double: 0, jitter: 0.4 });
}
