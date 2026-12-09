// "Architect's sketch" rendering helpers: paper faces + ink strokes.
//
// Every solid gets unlit paper faces (vertex-tinted by orientation so volumes read)
// and its hard edges redrawn as ink strokes that overshoot the corners a little,
// with a small seeded jitter and an occasional second, paler stroke.
// Curved solids also get an inverted-hull outline for their silhouette.
// Strokes are batched into one LineSegments2 per layer.

import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { PALETTE } from '../palette.js';

// Deterministic PRNG (mulberry32) so the drawing is identical on every load.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lineMaterials = new Set();
export function lineMaterial({ width = 1.4, color = PALETTE.ink, opacity = 1 } = {}) {
  const m = new LineMaterial({
    color: new THREE.Color(color), linewidth: width, worldUnits: false,
    transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
  });
  lineMaterials.add(m);
  return m;
}
// LineMaterial needs the viewport size in pixels.
export function setLineResolution(w, h) {
  for (const m of lineMaterials) m.resolution.set(w, h);
}

export const LAYERS = {
  ink: () => lineMaterial({ width: 1.5 }),
  pale: () => lineMaterial({ width: 1.0, opacity: 0.4 }),
  hatch: () => lineMaterial({ width: 0.9, color: PALETTE.stone, opacity: 0.38 }),
  clean: () => lineMaterial({ width: 1.2 }),
  // light strokes on dark panels (chalkboard, departures board)
  chalk: () => lineMaterial({ width: 1.2, color: PALETTE.panel, opacity: 0.9 }),
};

const LIGHT = new THREE.Vector3(0.45, 1, 0.7).normalize();

// Unlit material with per-vertex tint computed from face orientation
// (cloned per Sketch, so each scene can fade its faces on its own).
const faceMaterialBase = new THREE.MeshBasicMaterial({
  vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
});

export function tint(geometry, color = PALETTE.paper, range = 0.13) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.computeVertexNormals();
  const n = g.attributes.normal;
  const base = new THREE.Color(color);
  const colors = new Float32Array(n.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(n, i);
    const k = 1 - range * (1 - (v.dot(LIGHT) * 0.5 + 0.5));
    colors[i * 3] = base.r * k; colors[i * 3 + 1] = base.g * k; colors[i * 3 + 2] = base.b * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

// Inverted hull: back faces pushed out along the normal, drawn in ink.
const outlineMaterialBase = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { thickness: { value: 0.0022 }, color: { value: new THREE.Color(PALETTE.ink) }, opacity: { value: 1 } },
  vertexShader: `uniform float thickness;
    void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * thickness, 1.0); }`,
  fragmentShader: `uniform vec3 color; uniform float opacity; void main() { gl_FragColor = vec4(color, opacity); }`,
});

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class Sketch {
  // outline: inverted-hull thickness in world units (bigger for far, large objects)
  constructor(seed = 7, { outline = 0.0022 } = {}) {
    this.rand = rng(seed);
    this.root = new THREE.Group();
    // animated parts: shown only once the drawing is complete (see setDraw)
    this.dynamic = new THREE.Group();
    this.root.add(this.dynamic);
    this.segments = { ink: [], pale: [], hatch: [], clean: [], chalk: [] };
    this.lines = [];
    this.faded = []; // { material, opacity, transparent, depthWrite } faded in by setDraw
    this.faceMaterial = this.track(faceMaterialBase.clone());
    this.outlineMaterial = outlineMaterialBase.clone();
    this.outlineMaterial.uniforms.thickness.value = outline;
    this._a = new THREE.Vector3();
    this._b = new THREE.Vector3();
  }

  r(min, max) { return min + (max - min) * this.rand(); }

  // Register a mesh material so it fades in with the drawing; returns it.
  track(material) {
    this.faded.push({ material, opacity: material.opacity, transparent: material.transparent, depthWrite: material.depthWrite });
    return material;
  }

  // Drawing progress: 0 = blank paper, 1 = finished. Strokes appear in the order they
  // were created (and retract in reverse); faces fade in over the last part.
  setDraw(t) {
    const lineT = Math.min(1, t / 0.8);
    for (const l of this.lines) l.geometry.instanceCount = Math.floor(lineT * l.userData.count);
    const f = smoothstep(0.5, 1, t);
    for (const e of this.faded) {
      e.material.opacity = e.opacity * f;
      e.material.transparent = e.transparent || f < 1;
      e.material.depthWrite = e.depthWrite && f >= 1;
    }
    // silhouettes only once the faces are solid (a fading hull would show as a dark fill)
    this.outlineMaterial.visible = f >= 0.999;
    this.dynamic.visible = t >= 0.999;
  }

  // One ink stroke from a to b. Overshoot and jitter scale with the length.
  stroke(a, b, { layer = 'ink', overshoot = 1, jitter = 1, double = 0.3 } = {}) {
    const dir = this._b.copy(b).sub(a);
    const len = dir.length();
    if (len < 1e-5) return;
    dir.divideScalar(len);
    const push = (target, amount, j) => {
      const os0 = Math.min(0.016, len * 0.07) * amount * this.r(0.4, 1.2);
      const os1 = Math.min(0.016, len * 0.07) * amount * this.r(0.4, 1.2);
      const jit = Math.min(0.0025, len * 0.012) * j;
      const p0 = a.clone().addScaledVector(dir, -os0).add(this._jit(jit));
      const p1 = b.clone().addScaledVector(dir, os1).add(this._jit(jit));
      target.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
    };
    push(this.segments[layer], overshoot, jitter);
    if (layer === 'ink' && this.rand() < double) push(this.segments.pale, overshoot * 1.4, jitter * 2.2);
  }

  _jit(s) { return new THREE.Vector3(this.r(-s, s), this.r(-s, s), this.r(-s, s)); }

  // Polyline through points (no overshoot on inner joints).
  polyline(points, opts = {}) {
    for (let i = 0; i < points.length - 1; i++) {
      this.stroke(points[i], points[i + 1], { overshoot: 0.15, double: 0, ...opts });
    }
  }

  // Strokes along the hard edges of a geometry placed with `matrix`.
  edges(geometry, matrix, { threshold = 25, ...opts } = {}) {
    const e = new THREE.EdgesGeometry(geometry, threshold);
    const p = e.attributes.position;
    for (let i = 0; i < p.count; i += 2) {
      const a = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(matrix);
      const b = new THREE.Vector3().fromBufferAttribute(p, i + 1).applyMatrix4(matrix);
      this.stroke(a, b, opts);
    }
    e.dispose();
  }

  // Add a solid: paper faces + edge strokes (+ silhouette outline if `outline`).
  solid(geometry, { position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1], color, parent = this.root,
    outline = false, strokes = true, edgeOpts = {}, tintRange, material } = {}) {
    // `material` replaces the tinted paper faces (e.g. for glass)
    if (material && !this.faded.some((e) => e.material === material)) this.track(material);
    const mesh = new THREE.Mesh(material ? geometry : tint(geometry, color, tintRange), material || this.faceMaterial);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.scale.set(...scale);
    parent.add(mesh);
    mesh.updateWorldMatrix(true, false);
    if (strokes) this.edges(geometry, mesh.matrixWorld, edgeOpts);
    if (outline) {
      const hull = new THREE.Mesh(geometry, this.outlineMaterial);
      mesh.add(hull);
    }
    return mesh;
  }

  box(w, h, d, opts = {}) {
    return this.solid(new THREE.BoxGeometry(w, h, d), opts);
  }

  // Box given by min/max corners (axis aligned), handy for architecture.
  block(x0, y0, z0, x1, y1, z1, opts = {}) {
    return this.box(x1 - x0, y1 - y0, z1 - z0, { ...opts, position: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  }

  // Diagonal hatching of the parallelogram p0 + s·u + t·v (s, t in [0, 1]), any plane.
  hatchQuad(p0, u, v, { spacing = 0.05, layer = 'hatch' } = {}) {
    const n = Math.max(1, Math.ceil((u.length() + v.length()) / spacing));
    for (let i = 1; i < n * 2; i++) {
      const c = -1 + i / n; // lines s - t = c
      const s0 = Math.max(0, c), s1 = Math.min(1, 1 + c);
      if (s1 - s0 < 1e-3) continue;
      const a = p0.clone().addScaledVector(u, s0).addScaledVector(v, s0 - c);
      const b = p0.clone().addScaledVector(u, s1).addScaledVector(v, s1 - c);
      this.segments[layer].push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }

  // Parallel 45° hatching on the floor (y = const) inside a region.
  // inside(x, z) → boolean; bounds = [x0, z0, x1, z1].
  hatch(inside, [x0, z0, x1, z1], { y = 0.002, spacing = 0.04, step = 0.008 } = {}) {
    const span = (x1 - x0) + (z1 - z0);
    for (let c = 0; c < span; c += spacing) {
      // line: x - x0 + (z - z0) = c, walked along x
      let start = null;
      const end = (px, pz) => {
        if (start) {
          this.segments.hatch.push(start[0], y, start[1], px, y, pz);
          start = null;
        }
      };
      for (let x = x0; x <= x1 + 1e-9; x += step) {
        const z = z0 + c - (x - x0);
        const ok = z >= z0 && z <= z1 && inside(x, z);
        if (ok && !start) start = [x, z];
        if (!ok && start) end(x - step, z + step);
      }
      if (start) {
        const xe = Math.min(x1, x0 + c);
        end(xe, z0 + c - (xe - x0));
      }
    }
  }

  // Build the batched line objects and return the root group.
  build() {
    for (const [name, data] of Object.entries(this.segments)) {
      if (!data.length) continue;
      const g = new LineSegmentsGeometry();
      g.setPositions(data);
      const line = new LineSegments2(g, LAYERS[name]());
      line.renderOrder = name === 'hatch' ? 0 : 2;
      line.userData.count = data.length / 6;
      this.lines.push(line);
      this.root.add(line);
    }
    return this.root;
  }
}
