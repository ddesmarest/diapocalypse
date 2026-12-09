// Scene viewer (scenes.html): browse every set, with a slide on its screen,
// switch shots, orbit, replay the drawing. State in the hash:
//   scenes.html#scene=cafe&shot=room&s=12   (+ &draw=0.5, &timers as in the deck)

import * as THREE from 'three';
import slides from 'virtual:slides';
import { setLineResolution } from './scene/sketch.js';
import { createScreen } from './scene/screen.js';
import { SCENES, DEFAULT_SCENE, createSceneCache, sceneOfSlides } from './scenes/index.js';
import { createCameraRig } from './camera.js';
import { createTransitions } from './transition.js';
import { renderSlide, fitSlide, frenchTypography } from './slides.js';
import { renderDiagrams, fitDiagrams } from './diagrams.js';

const names = Object.keys(SCENES);
const params = new URLSearchParams(location.hash.slice(1));
const now = () => performance.now() / 1000;

const canvas = document.getElementById('gl');
const stageEl = document.getElementById('css3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const getScene = createSceneCache(scene);

let sceneName = SCENES[params.get('scene')] ? params.get('scene') : DEFAULT_SCENE;
let index = Math.max(0, Math.min(slides.length - 1, (parseInt(params.get('s'), 10) || 1) - 1));

const screen = createScreen(stageEl);
const rig = createCameraRig(1, stageEl, getScene(sceneName));
const transitions = createTransitions({ rig, screen, getScene, autoReturn: false });
rig.controls.addEventListener('end', () => updateHash());

// ---------------------------------------------------------------- side list
// Slides that use each scene in the deck, as ranges ("5–15, 36").
const sceneOf = sceneOfSlides(slides);
function usage(name) {
  const ranges = [];
  sceneOf.forEach((n, i) => {
    if (n !== name) return;
    const last = ranges[ranges.length - 1];
    if (last && last[1] === i) last[1] = i + 1; else ranges.push([i + 1, i + 1]);
  });
  return ranges.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
}

const list = document.querySelector('#scene-list ol');
list.innerHTML = names.map((n) => {
  const d = SCENES[n];
  const used = usage(n);
  return `<li data-scene="${n}"><button>
    <strong>${d.title}</strong><span class="blurb">${d.blurb}</span>
    <span class="meta"><code>scene: ${n}</code> · ${d.computer}</span>
    ${used ? `<span class="used">slides ${used}</span>` : ''}
  </button></li>`;
}).join('');
frenchTypography(list);
list.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (li) selectScene(li.dataset.scene);
});

// ---------------------------------------------------------------- state
function updateHash() {
  history.replaceState(null, '', `#scene=${sceneName}&shot=${rig.shot}&s=${index + 1}`);
  for (const b of document.querySelectorAll('[data-shot]')) b.classList.toggle('on', b.dataset.shot === rig.shot);
}

function selectScene(name) {
  if (!SCENES[name]) return;
  sceneName = name;
  for (const li of list.children) li.classList.toggle('on', li.dataset.scene === name);
  list.querySelector('li.on')?.scrollIntoView({ block: 'nearest' });
  document.getElementById('viewer-title').textContent = SCENES[name].title;
  transitions.request(name);
  updateHash();
}

function paint() {
  const { layout, html } = renderSlide(slides[index], index, slides.length, '');
  screen.slide.className = `slide layout-${layout}`;
  screen.slide.innerHTML = html;
  frenchTypography(screen.slide);
  fitSlide(screen.slide);
  const shown = screen.slide.firstElementChild;
  renderDiagrams(screen.slide).then(() => { if (screen.slide.firstElementChild === shown) fitDiagrams(screen.slide, fitSlide); });
  document.getElementById('viewer-slide').textContent = `slide ${index + 1} / ${slides.length}`;
}

function setShot(name) {
  rig.go(name, now());
  updateHash();
}

for (const b of document.querySelectorAll('[data-shot]')) b.addEventListener('click', () => setShot(b.dataset.shot));
document.getElementById('viewer-redraw').addEventListener('click', () => transitions.redraw());

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  const step = (d) => selectScene(names[(names.indexOf(sceneName) + d + names.length) % names.length]);
  let handled = true;
  if (k === 'ArrowDown') step(1);
  else if (k === 'ArrowUp') step(-1);
  else if (k === 'ArrowRight') { index = Math.min(slides.length - 1, index + 1); paint(); updateHash(); }
  else if (k === 'ArrowLeft') { index = Math.max(0, index - 1); paint(); updateHash(); }
  else if (k === '1') setShot('screen');
  else if (k === '2') setShot('desk');
  else if (k === '3') setShot('room');
  else if (k === 'r' || k === 'R') transitions.redraw();
  else handled = false;
  if (handled) e.preventDefault();
});

function resize() {
  const r = stageEl.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  screen.setSize(r.width, r.height);
  setLineResolution(r.width, r.height);
  rig.resize(r.width / r.height);
}
window.addEventListener('resize', resize);

// ---------------------------------------------------------------- start
resize();
paint();
transitions.set(sceneName);
for (const li of list.children) li.classList.toggle('on', li.dataset.scene === sceneName);
document.getElementById('viewer-title').textContent = SCENES[sceneName].title;
rig.jumpTo(params.get('shot') || 'room');
if (params.has('draw')) transitions.current.setDraw(parseFloat(params.get('draw')));
updateHash();
document.fonts.ready.then(() => fitSlide(screen.slide));

const nextFrame = params.has('timers') ? (f) => setTimeout(f, 33) : requestAnimationFrame;
function frame() {
  const t = now();
  rig.update(t);
  transitions.update(t);
  transitions.current.update(slides.length > 1 ? index / (slides.length - 1) : 0, t, rig.camera);
  renderer.render(scene, rig.camera);
  screen.render(rig.camera);
  nextFrame(frame);
}
nextFrame(frame);
