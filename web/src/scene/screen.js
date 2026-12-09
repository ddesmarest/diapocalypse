// The slide surface: a real DOM element placed on the active scene's computer
// screen with CSS3DRenderer, seen through a transparent "hole" punched in the
// WebGL canvas above it.

import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

// .slide-frame size in CSS pixels (style.css): the 1600x900 slide scaled x2,
// so the CSS3D layer rasterizes text sharply even when the screen fills the window.
export const FRAME_W = 3200;
export const FRAME_H = 1800;

// Hole for a screen spec: writes transparent pixels (and depth), so the DOM slide
// shows through exactly where the screen is visible, and anything in front hides it.
export function makeHole(spec) {
  const hole = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width, spec.height),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: false, opacity: 0, blending: THREE.NoBlending }),
  );
  hole.position.copy(spec.center);
  hole.quaternion.copy(spec.quaternion);
  hole.translateZ(0.0005);
  return hole;
}

export function createScreen(container) {
  const css = new CSS3DRenderer();
  container.appendChild(css.domElement);
  const cssScene = new THREE.Scene();

  const frame = document.createElement('div');
  frame.className = 'slide-frame';
  const slide = document.createElement('div');
  slide.className = 'slide';
  frame.appendChild(slide);
  const obj = new CSS3DObject(frame);
  cssScene.add(obj);

  return {
    slide,
    // Move the slide onto a screen spec { center, quaternion, width, height }.
    setScreen(spec) {
      obj.position.copy(spec.center);
      obj.quaternion.copy(spec.quaternion);
      obj.scale.setScalar(spec.width / FRAME_W);
    },
    setOpacity(o) { frame.style.opacity = String(o); },
    setSize: (w, h) => css.setSize(w, h),
    render: (camera) => css.render(cssScene, camera),
  };
}
