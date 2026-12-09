// Preset camera shots, eased transitions between them, and free mouse orbit
// (OrbitControls) while the camera is away from the screen.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const SHOTS = ['screen', 'desk', 'room'];
const FOV = 35;
const DURATION = 1.4; // seconds

// Camera position + look-at target for a shot of a scene, given the viewport aspect.
function shotPose(scene, name, aspect) {
  if (name === 'screen') {
    // On the screen's normal, at the distance where it exactly fits the window ("contain").
    const { center, quaternion, width, height } = scene.screen;
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const d = Math.max(height / 2 / t, width / 2 / (t * aspect));
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(quaternion);
    return { pos: center.clone().addScaledVector(normal, d), target: center.clone(), fov: FOV };
  }
  const s = scene.shots[name];
  return { pos: s.pos.clone(), target: s.target.clone(), fov: s.fov || FOV };
}

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

export function createCameraRig(aspect, domElement, initialScene) {
  const camera = new THREE.PerspectiveCamera(FOV, aspect, 0.02, 800);
  let scene = initialScene;
  let shot = 'screen';
  let tween = null;

  // Mouse: left-drag orbits, right-drag pans, wheel dollies. Only on desk/room shots.
  const controls = new OrbitControls(camera, domElement);
  const target = controls.target; // shared: tweens and the user move the same look-at point
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.8;
  controls.minDistance = 0.25;
  controls.maxDistance = 30;
  // a little past horizontal: eye-level shots looking at a far target must not be
  // lifted by the clamp, while orbiting still cannot swing far under the floor
  controls.maxPolarAngle = THREE.MathUtils.degToRad(98);
  controls.enabled = false;
  const syncControls = () => {
    controls.enabled = !tween && shot !== 'screen';
    domElement.classList.toggle('orbit', controls.enabled);
    controls.cursorStyle = controls.enabled ? 'grab' : 'auto'; // grab / grabbing while dragging
  };

  const setFov = (fov) => {
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  };
  const apply = (pose) => {
    setFov(pose.fov);
    camera.position.copy(pose.pos);
    target.copy(pose.target);
    camera.lookAt(target);
  };
  apply(shotPose(scene, shot, aspect));

  return {
    camera,
    controls,
    get shot() { return shot; },
    get moving() { return tween !== null; },
    get scene() { return scene; },
    // Switch scene; with `jump`, cut straight to the current shot of the new scene.
    setScene(next, { jump = true } = {}) {
      scene = next;
      if (jump) { tween = null; apply(shotPose(scene, shot, camera.aspect)); syncControls(); }
    },
    // Cut (no tween) to a shot of the current scene.
    jumpTo(name) {
      if (!SHOTS.includes(name)) return;
      shot = name;
      tween = null;
      apply(shotPose(scene, shot, camera.aspect));
      syncControls();
    },
    // Fly to a preset shot (also resets a shot the user has orbited away from).
    go(name, now) {
      if (!SHOTS.includes(name)) return;
      shot = name;
      tween = { t0: now, from: { pos: camera.position.clone(), target: target.clone(), fov: camera.fov }, to: name };
      syncControls();
    },
    resize(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      // the screen shot depends on the aspect; leave a user-orbited view alone
      if (!tween && shot === 'screen') apply(shotPose(scene, shot, aspect));
    },
    update(now) {
      if (!tween) {
        if (controls.enabled) controls.update();
        return;
      }
      const k = Math.min(1, (now - tween.t0) / DURATION);
      const e = ease(k);
      const to = shotPose(scene, tween.to, camera.aspect);
      // Arc slightly upward mid-flight so the move reads as a dolly, not a zoom.
      const lift = Math.sin(Math.PI * e) * 0.12 * tween.from.pos.distanceTo(to.pos);
      camera.position.lerpVectors(tween.from.pos, to.pos, e);
      camera.position.y += lift;
      target.lerpVectors(tween.from.target, to.target, e);
      setFov(tween.from.fov + (to.fov - tween.from.fov) * e);
      camera.lookAt(target);
      if (k >= 1) { tween = null; apply(to); syncControls(); }
    },
  };
}
