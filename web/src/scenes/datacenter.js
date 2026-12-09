// Scene "datacenter": a server hall with a raised floor, rows of racks in hot and
// cold aisles, cable trays overhead, cooling units. LEDs blink on the rack fronts;
// one rack is in alarm (coral LEDs and beacon). Our screen is on a crash cart in
// the cold aisle.

import * as THREE from 'three';
import { Sketch } from '../scene/sketch.js';
import { monitor, keyboard, person, place } from '../scene/props.js';
import { finishScene, floorSlab, wall, floorGrid, V } from './common.js';
import { PALETTE } from '../palette.js';

const X0 = -6, X1 = 6, Z0 = -5, Z1 = 5, H = 3.6, T = 0.3;
const RW = 0.6, RH = 2.0, RD = 1.1; // rack size
const ALARM = { row: 0, i: 5 };

export function build() {
  const sk = new Sketch(1946); // ENIAC

  // ---- shell: raised floor tiles (some perforated), walls
  floorSlab(sk, X0 - T, Z0 - T, X1, Z1);
  floorGrid(sk, X0, Z0, X1, Z1, 0.6);
  wall(sk, { axis: 'x', a0: X0 - T, a1: X1, c0: Z0 - T, c1: Z0, h: H });
  wall(sk, { axis: 'z', a0: Z0 - T, a1: Z1, c0: X0 - T, c1: X0, h: H });
  // perforated tiles in the cold aisles
  for (const zc of [-1.7, 2.3]) {
    for (let x = -2.4; x < 2.4; x += 1.2) sk.hatchQuad(V(x + 0.05, 0.003, zc - 0.25), V(0.5, 0, 0), V(0, 0, 0.5), { spacing: 0.06 });
  }
  // fire-suppression pipe and a door with a card reader on the left wall
  sk.block(X0 + 0.001, 0, 3.2, X0 + 0.03, 2.2, 4.2, { tintRange: 0.05 });
  sk.box(0.03, 0.12, 0.08, { position: [X0 + 0.03, 1.2, 3.0] });
  sk.solid(new THREE.CylinderGeometry(0.05, 0.05, 2 * X1, 12), { position: [0, H - 0.25, Z0 + 0.35], rotation: [0, 0, Math.PI / 2], outline: true, strokes: false });

  // ---- cooling units against the back wall
  for (const x of [-4.2, 0, 4.2]) {
    sk.box(1.8, 2.1, 0.85, { position: [x, 1.05, Z0 + 0.45] });
    for (let k = 0; k < 9; k++) sk.stroke(V(x - 0.8, 0.3 + k * 0.18, Z0 + 0.876), V(x + 0.8, 0.3 + k * 0.18, Z0 + 0.876), { layer: 'pale', overshoot: 0, double: 0 });
  }

  // ---- rack rows: fronts face the cold aisles (z = -1.7 and 2.3)
  const rows = [{ z: -3.0, dir: 1 }, { z: -0.4, dir: -1 }, { z: 1.0, dir: 1 }, { z: 3.6, dir: -1 }];
  const leds = [];
  rows.forEach((r, ri) => {
    for (let i = 0; i < 8; i++) {
      const x = -2.1 + i * RW;
      rack(sk, x, r.z, r.dir, leds, ri === ALARM.row && i === ALARM.i);
    }
    // cable tray above the row
    const zt = r.z;
    sk.block(-2.5, 2.55, zt - 0.2, 2.5, 2.58, zt + 0.2);
    for (const s of [-1, 1]) sk.block(-2.5, 2.58, zt + s * 0.2 - 0.01, 2.5, 2.66, zt + s * 0.2 + 0.01);
    for (let x = -2.5; x < 2.5; x += 0.3) sk.stroke(V(x, 2.585, zt - 0.2), V(x, 2.585, zt + 0.2), { layer: 'pale', overshoot: 0, double: 0 });
    for (const x of [-2.4, 0, 2.4]) sk.stroke(V(x, 2.66, zt), V(x, H, zt), { overshoot: 0, double: 0 });
    // end panels of the row
    for (const s of [-1, 1]) sk.box(0.04, RH + 0.05, RD + 0.02, { position: [s * 2.42, (RH + 0.05) / 2, r.z] });
  });

  // ---- crash cart in the cold aisle, screen toward +x
  const cx = 2.75, cz = -1.7;
  const { g } = place(sk, { at: [cx, 0, cz], ry: Math.PI / 2 });
  sk.box(0.5, 0.03, 0.6, { parent: g, position: [0, 0.95, 0] });
  sk.box(0.5, 0.03, 0.6, { parent: g, position: [0, 0.3, 0] });
  for (const [x, z] of [[-0.23, -0.28], [0.23, -0.28], [-0.23, 0.28], [0.23, 0.28]]) {
    sk.box(0.025, 0.9, 0.025, { parent: g, position: [x, 0.5, z] });
    sk.solid(new THREE.SphereGeometry(0.035, 10, 8), { parent: g, position: [x, 0.035, z], outline: true, strokes: false });
  }
  sk.box(0.35, 0.08, 0.3, { parent: g, position: [0, 0.36, -0.05] }); // a spare server
  const screen = monitor(sk, { at: [cx - 0.08, 0.965, cz], ry: Math.PI / 2, width: 0.5 });
  keyboard(sk, { at: [cx + 0.15, 0.965, cz], ry: Math.PI / 2 });
  // a patch cable from the cart to a rack
  sk.polyline(new THREE.QuadraticBezierCurve3(V(cx - 0.2, 0.95, cz - 0.25), V(2.6, 0.4, -2.2), V(2.1, 1.0, -2.44)).getPoints(14));

  // ---- technicians
  person(sk, { at: [0.2, 0, 2.3], ry: Math.PI, arms: 'type', reach: 0.4, handY: 1.2 });
  person(sk, { at: [-1.6, 0, 2.2], ry: Math.PI / 2, arms: 'chat' });
  person(sk, { at: [-4.2, 0, -1.6], ry: Math.PI / 2, pose: 'walk' });

  // ---- the beacon above the alarm rack (blinks)
  const ar = rows[ALARM.row];
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: PALETTE.accent }));
  beacon.position.set(-2.1 + ALARM.i * RW, RH + 0.1, ar.z + ar.dir * 0.3);
  sk.dynamic.add(beacon);

  return finishScene(sk, {
    name: 'datacenter',
    screen,
    shots: {
      desk: { pos: V(4.3, 1.75, -1.25), target: V(1.4, 1.05, -1.9), fov: 50 },
      room: { pos: V(9.5, 8.2, 10.5), target: V(-0.2, 0.8, -0.2) },
    },
    update(progress, time) {
      for (const l of leds) l.visible = l.userData.alarm ? Math.sin(time * 6) > 0 : Math.sin(time * l.userData.f + l.userData.ph) > -0.2;
      beacon.visible = Math.sin(time * 6) > 0;
    },
  });
}

const ledGeo = new THREE.BoxGeometry(0.012, 0.012, 0.004);
const ledInk = new THREE.MeshBasicMaterial({ color: PALETTE.panel });
const ledAlarm = new THREE.MeshBasicMaterial({ color: PALETTE.accent });

// One rack at x (center), row center z, front toward dir·z. Dark front with server
// faces in chalk strokes and blinking LEDs (added to sk.dynamic).
function rack(sk, x, z, dir, leds, alarm) {
  sk.box(RW - 0.02, RH, RD, { position: [x, RH / 2, z] });
  const fz = z + dir * (RD / 2 + 0.002);
  sk.block(x - RW / 2 + 0.03, 0.05, Math.min(fz, fz - dir * 0.004), x + RW / 2 - 0.03, RH - 0.05, Math.max(fz, fz - dir * 0.004), { color: PALETTE.ink2, tintRange: 0.08 });
  const lz = fz + dir * 0.003;
  let y = 0.12;
  while (y < RH - 0.2) {
    const u = sk.rand() < 0.3 ? 2 : 1;
    const top = y + u * 0.09;
    sk.stroke(V(x - RW / 2 + 0.05, top, lz), V(x + RW / 2 - 0.05, top, lz), { layer: 'chalk', overshoot: 0, double: 0 });
    for (let k = 0; k < (u === 2 ? 2 : 1); k++) {
      const led = new THREE.Mesh(ledGeo, alarm && sk.rand() < 0.6 ? ledAlarm : ledInk);
      led.position.set(x + RW / 2 - 0.08 - k * 0.03, y + 0.045, lz + dir * 0.002);
      led.userData = { f: sk.r(1.5, 9), ph: sk.r(0, 6), alarm: led.material === ledAlarm };
      sk.dynamic.add(led);
      leds.push(led);
    }
    y = top + 0.01;
  }
}
