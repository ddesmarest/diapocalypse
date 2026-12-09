// Entry point: scenes, slide state, keyboard/wheel controls, presenter window, URL hash.

import * as THREE from 'three';
import slides from 'virtual:slides';
import { setLineResolution } from './scene/sketch.js';
import { createScreen } from './scene/screen.js';
import { createSceneCache, sceneOfSlides } from './scenes/index.js';
import { createCameraRig, SHOTS } from './camera.js';
import { createTransitions } from './transition.js';
import { renderSlide, renderNotes, fitSlide, frenchTypography, slideTitle, partsOfSlides } from './slides.js';
import { renderDiagrams, fitDiagrams } from './diagrams.js';

const SECTION_HOLD = 2.6; // seconds spent on the desk shot when a section slide opens

// ---------------------------------------------------------------- scene
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();

// Scene of each slide (front matter `scene:`); only the sets the deck uses are
// built, up front, so transitions do not stall. Only the active one is visible.
const sceneOf = sceneOfSlides(slides);
const getScene = createSceneCache(scene);
for (const name of new Set(sceneOf)) getScene(name);

const screen = createScreen(document.getElementById('css3d'));
const rig = createCameraRig(window.innerWidth / window.innerHeight, document.getElementById('css3d'), getScene(sceneOf[0]));
const transitions = createTransitions({ rig, screen, getScene });
// Grabbing the scene with the mouse cancels the automatic return to the screen.
rig.controls.addEventListener('start', () => { clearTimeout(autoReturn); autoReturn = null; transitions.hold(); });
rig.controls.addEventListener('end', () => updateHash());

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  screen.setSize(w, h);
  setLineResolution(w, h);
  rig.resize(w / h);
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- slides
// Part label shown in each footer: the title of the latest section slide.
const parts = partsOfSlides(slides);


let index = 0;
const hud = document.getElementById('hud');
let hudTimer = null;

function showHud(text) {
  hud.textContent = text;
  hud.classList.add('show');
  clearTimeout(hudTimer);
  hudTimer = setTimeout(() => hud.classList.remove('show'), 1600);
}

function paint(i) {
  const s = slides[i];
  const { layout, html } = renderSlide(s, i, slides.length, parts[i]);
  screen.slide.className = `slide layout-${layout}`;
  screen.slide.innerHTML = html;
  // Hide the keys before anything computes styles (fitSlide does): set later,
  // the class would run the fade-out transition from a visible key.
  applyReveal();
  frenchTypography(screen.slide);
  fitSlide(screen.slide);
  // Diagrams arrive asynchronously, after the typography pass: refit if still shown.
  const shown = screen.slide.firstElementChild;
  renderDiagrams(screen.slide).then(() => { if (screen.slide.firstElementChild === shown) fitDiagrams(screen.slide, fitSlide); });
}

// `:::key` and `:::ask` blocks are revealed one per → press, in document order.
// `revealed` counts the blocks shown on the current slide; hidden ones keep their
// space (class `pending`, opacity 0).
const REVEAL = '.c-key, .c-ask';
// Planned time (front matter `duration:`, minutes): where the presenter timer should be on each slide.
const duration = slides.map((s) => parseFloat(s.meta.duration) || 0);
const planStart = duration.map((_, i) => duration.slice(0, i).reduce((a, b) => a + b, 0));
const fmtMin = (m) => { const mm = Math.floor(m), ss = Math.round((m - mm) * 60); return !mm ? `${ss} s` : ss ? `${mm} min ${pad(ss)}` : `${mm} min`; };
const keyCount = slides.map((s) => (s.markdown.match(/^:::(key|ask)\b/gm) || []).length);
let revealed = 0;
function applyReveal() {
  screen.slide.querySelectorAll(REVEAL).forEach((el, k) => el.classList.toggle('pending', k >= revealed));
}
function setRevealed(n) {
  revealed = n;
  applyReveal();
  renderPresenter();
  updateHash();
}

function updateHash() {
  const k = keyCount[index] ? `&k=${revealed}` : '';
  history.replaceState(null, '', `#s=${index + 1}&shot=${rig.shot}${k}`);
}

// Arriving forwards hides the slide's keys; arriving backwards shows them all.
function go(i, { animate = true, reveal } = {}) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  armed = null;
  if (i === index && animate) return;
  const prevIndex = index;
  index = i;
  revealed = Math.min(keyCount[i], reveal ?? (i > prevIndex ? 0 : keyCount[i]));
  if (animate) {
    screen.slide.classList.add('swapping');
    setTimeout(() => { paint(index); screen.slide.classList.remove('swapping'); }, 140);
  } else {
    paint(index);
  }
  renderPresenter();
  showHud(`${index + 1} / ${slides.length}`);

  // A new set: redraw the scene. Otherwise, step back to the desk when a new
  // part opens, then return to the screen.
  if (sceneOf[i] !== sceneOf[prevIndex] || (transitions.busy && sceneOf[i] !== transitions.current.name)) {
    clearTimeout(autoReturn);
    autoReturn = null;
    transitions.request(sceneOf[i]);
  } else if (animate && i > prevIndex && slides[i].meta.layout === 'section' && rig.shot === 'screen' && !transitions.busy) {
    setShot('desk', { auto: true });
  }
  updateHash();
}

// Scene changes are manual: the first step across a set boundary only flies the
// camera back to the desk shot; the next step in the same direction changes the
// slide and redraws the set. Stepping the other way cancels.
let armed = null; // slide index waiting for confirmation
function step(dir) {
  const i = index + dir;
  if (armed === null && dir > 0 && revealed < keyCount[index]) { setRevealed(revealed + 1); return; }
  if (armed === null && dir < 0 && revealed > 0) { setRevealed(revealed - 1); return; }
  if (i < 0 || i >= slides.length) return;
  if (armed !== null) {
    const target = armed;
    armed = null;
    if (target === i) { go(i); return; }
    setShot('screen');        // other direction: cancel and stay on this slide
    renderPresenter();
    return;
  }
  if (sceneOf[i] !== sceneOf[index] && rig.shot === 'screen' && !transitions.busy) {
    armed = i;
    setShot('desk');
    renderPresenter();
    showHud(dir > 0 ? 'décor suivant : →' : 'décor précédent : ←');
    return;
  }
  go(i);
}

// ---------------------------------------------------------------- camera control
let autoReturn = null;
function setShot(name, { auto = false, force = false } = {}) {
  clearTimeout(autoReturn);
  autoReturn = null;
  if (name === rig.shot && !force) return;
  rig.go(name, clock.getElapsedTime());
  if (auto) {
    autoReturn = setTimeout(() => { autoReturn = null; rig.go('screen', clock.getElapsedTime()); updateHash(); }, (1.4 + SECTION_HOLD) * 1000);
  }
  updateHash();
}
// Up/down: step to the previous/next preset shot. At either end, re-apply the
// current preset, which resets a view the user has orbited away from.
const zoom = (delta) => {
  const k = Math.max(0, Math.min(SHOTS.length - 1, SHOTS.indexOf(rig.shot) + delta));
  setShot(SHOTS[k], { force: true });
};

function toggle(el, on = el.hidden) {
  el.hidden = !on;
}

function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  let handled = true;
  if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') step(+1);
  else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') step(-1);
  else if (k === 'ArrowDown' || k === '-') zoom(+1);
  else if (k === 'ArrowUp' || k === '+' || k === '=') zoom(-1);
  else if (k === 'Home') go(0);
  else if (k === 'End') go(slides.length - 1);
  else if (k === 'p' || k === 'P') openPresenter();
  else if (k === 'h' || k === 'H' || k === '?') toggle(document.getElementById('help'));
  else if (k === 'f' || k === 'F') {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen();
  } else if (k === 'Escape') toggle(document.getElementById('help'), false);
  else handled = false;
  if (handled) e.preventDefault();
}
window.addEventListener('keydown', onKey);

// ---------------------------------------------------------------- presenter window
// Key P opens the speaker notes in a popup, to put on another screen. It is an
// about:blank window: same-origin with the deck even under file://, so the deck
// writes and updates its DOM directly (no messaging between pages).
let presenter = null;
let presenterStart = 0;
let presenterTimer = null;
const PREVIEW_W = 1600; // the slide's authored width

function openPresenter() {
  if (presenter && !presenter.closed) { presenter.focus(); return; }
  presenter = window.open('', 'notes-presenter', 'popup,width=1000,height=720');
  if (!presenter) { showHud('Fenêtre bloquée : autorisez les popups'); return; }
  const doc = presenter.document;
  if (!doc.getElementById('p-toc')) {
    const css = new URL('style.css', location.href).href;
    doc.open();
    doc.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><base href="${location.href}">
<title>Notes · ${document.title}</title><link rel="stylesheet" href="${css}"></head>
<body class="presenter">
<header><span id="p-pos"></span><span id="p-part"></span><button id="p-timer" title="Remettre à zéro"></button><button id="p-reset" type="button" title="Remettre le chrono à zéro" aria-label="Remettre le chrono à zéro">↺ Zéro</button><span id="p-plan" title="Durée prévue · temps du chrono visé en arrivant sur la slide"></span><span id="p-clock"></span></header>
<main>
  <section><h2 id="p-title"></h2><div id="p-armed" hidden>→ le prochain appui change de décor</div><div id="p-reveal" hidden></div><div id="p-notes"></div></section>
  <aside><div class="p-label">Suivante</div><div id="p-next-title"></div><div id="p-preview"><div class="slide" id="p-slide"></div></div></aside>
</main>
<nav id="p-toc" aria-label="Aller à une slide"><div id="p-toc-read"></div><div id="p-toc-rule"></div></nav>
</body></html>`);
    doc.close();
    presenterStart = performance.now();
    const resetTimer = (e) => { presenterStart = performance.now(); tickPresenter(); e.currentTarget.blur(); };
    doc.getElementById('p-timer').addEventListener('click', resetTimer);
    doc.getElementById('p-reset').addEventListener('click', resetTimer);
    presenter.addEventListener('keydown', presenterKey);
    presenter.addEventListener('resize', fitPreview);
    buildToc(doc);
    doc.fonts.ready.then(() => { const el = doc.getElementById('p-slide'); if (el) fitSlide(el); });
  }
  clearInterval(presenterTimer);
  presenterTimer = setInterval(tickPresenter, 1000);
  renderPresenter();
  tickPresenter();
  presenter.focus();
}

const pad = (n) => String(n).padStart(2, '0');
function tickPresenter() {
  if (!presenter || presenter.closed) { clearInterval(presenterTimer); presenter = null; return; }
  const doc = presenter.document;
  const t = Math.floor((performance.now() - presenterStart) / 1000);
  doc.getElementById('p-timer').textContent = `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
  const d = new Date();
  doc.getElementById('p-clock').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  doc.getElementById('p-plan').classList.toggle('late', duration[index] > 0 && t > (planStart[index] + duration[index]) * 60);
}

function fitPreview() {
  if (!presenter || presenter.closed) return;
  const box = presenter.document.getElementById('p-preview');
  box.style.setProperty('--k', box.clientWidth / PREVIEW_W);
}

function renderPresenter() {
  if (!presenter || presenter.closed) return;
  const doc = presenter.document;
  const s = slides[index], next = slides[index + 1];
  doc.getElementById('p-pos').textContent = `${index + 1} / ${slides.length}`;
  doc.getElementById('p-part').textContent = parts[index];
  const target = Math.round(planStart[index] * 60);
  doc.getElementById('p-plan').textContent = duration[index] ? `⏱ ${fmtMin(duration[index])} · cible ${pad(Math.floor(target / 60))}:${pad(target % 60)}` : '';
  doc.getElementById('p-title').textContent = slideTitle(s);
  doc.getElementById('p-armed').hidden = armed === null;
  const pr = doc.getElementById('p-reveal');
  if (pr) {
    pr.hidden = revealed >= keyCount[index];
    const nextEl = screen.slide.querySelectorAll(REVEAL)[revealed];
    const what = nextEl?.classList.contains('c-ask') ? 'la question' : 'le point clé';
    pr.textContent = `→ révèle ${what} (${revealed + 1} / ${keyCount[index]})`;
  }
  const notes = doc.getElementById('p-notes');
  notes.innerHTML = s.notes ? renderNotes(s.notes) : '<p class="empty">Pas de notes pour cette slide.</p>';
  frenchTypography(notes);
  doc.getElementById('p-next-title').textContent = next ? slideTitle(next) : 'Fin';
  for (const id of ['p-part', 'p-title', 'p-next-title']) frenchTypography(doc.getElementById(id));
  const slide = doc.getElementById('p-slide');
  doc.getElementById('p-preview').hidden = !next;
  if (next) {
    const { layout, html } = renderSlide(next, index + 1, slides.length, parts[index + 1]);
    slide.className = `slide layout-${layout}`;
    slide.innerHTML = html;
    frenchTypography(slide);
    fitSlide(slide);
    const shown = slide.firstElementChild;
    renderDiagrams(slide).then(() => { if (slide.firstElementChild === shown) { fitDiagrams(slide, fitSlide); fitPreview(); } });
  }
  fitPreview();
  renderToc();
}

// The ruler at the bottom of the presenter window: one tick per slide, grouped
// by part, ◆ where the set changes. Click a tick, or type its number + Enter.
let tocHover = -1;  // tick under the mouse, -1 when none
let tocTyped = '';  // digits typed in the presenter window
let tocTypedTimer = null;

function buildToc(doc) {
  const rule = doc.getElementById('p-toc-rule');
  rule.textContent = '';
  let seg = null, ticks = null, count = 0;
  slides.forEach((s, i) => {
    if (!seg || parts[i] !== parts[i - 1]) {
      if (seg) seg.style.flex = count;
      seg = doc.createElement('div');
      seg.className = 'p-seg';
      const name = doc.createElement('div');
      name.className = 'p-seg-name';
      name.textContent = parts[i];
      frenchTypography(name);
      ticks = doc.createElement('div');
      ticks.className = 'p-ticks';
      seg.append(name, ticks);
      rule.append(seg);
      count = 0;
    }
    count++;
    const b = doc.createElement('button');
    b.className = 'p-tick';
    b.dataset.n = i + 1;
    if ((i + 1) % 5 === 0 || i === 0) b.classList.add('five');
    if (i > 0 && sceneOf[i] !== sceneOf[i - 1]) {
      b.classList.add('scene');
      b.append(doc.createElement('i'));
    }
    if (s.meta.layout === 'section') b.classList.add('section');
    b.setAttribute('aria-label', `${i + 1} · ${slideTitle(s)}`);
    b.addEventListener('click', () => { b.blur(); clearTyped(); go(i); });
    b.addEventListener('mouseenter', () => { tocHover = i; renderToc(); });
    b.addEventListener('mouseleave', () => { tocHover = -1; renderToc(); });
    b.addEventListener('focus', () => { tocHover = i; renderToc(); });
    b.addEventListener('blur', () => { tocHover = -1; renderToc(); });
    ticks.append(b);
  });
  if (seg) seg.style.flex = count;
}

function typedTarget() {
  const n = parseInt(tocTyped, 10);
  return n >= 1 && n <= slides.length ? n - 1 : -1;
}

function renderToc() {
  if (!presenter || presenter.closed) return;
  const doc = presenter.document;
  const read = doc.getElementById('p-toc-read');
  if (!read) return;
  const target = tocTyped ? typedTarget() : -1;
  doc.querySelectorAll('.p-tick').forEach((b, i) => {
    b.classList.toggle('current', i === index);
    b.classList.toggle('done', i < index);
    b.classList.toggle('target', i === target);
  });
  let n, title, lead = '';
  if (tocTyped) {
    lead = 'Aller à ';
    n = tocTyped;
    title = target >= 0 ? slideTitle(slides[target]) : `pas de slide ${tocTyped}`;
  } else {
    const i = tocHover >= 0 ? tocHover : index;
    if (i !== index) lead = 'Aller à ';
    n = i + 1;
    title = slideTitle(slides[i]);
  }
  read.innerHTML = '';
  const num = doc.createElement('span');
  num.className = 'n';
  num.textContent = `${lead}${n}`;
  const t = doc.createElement('span');
  t.className = 't';
  t.textContent = title;
  read.append(num, t);
  read.classList.toggle('pointing', !!lead);
  frenchTypography(read);
}

function clearTyped() {
  clearTimeout(tocTypedTimer);
  tocTyped = '';
}

// Digits, then Enter, jump to a slide; with nothing typed, keys drive the deck.
function presenterKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (/^[0-9]$/.test(k) && tocTyped.length < 2) {
    tocTyped += k;
  } else if (tocTyped && k === 'Enter') {
    const target = typedTarget();
    clearTyped();
    if (target >= 0) go(target);
  } else if (tocTyped && k === 'Backspace') {
    tocTyped = tocTyped.slice(0, -1);
  } else if (tocTyped && k === 'Escape') {
    clearTyped();
  } else {
    onKey(e);
    return;
  }
  e.preventDefault();
  clearTimeout(tocTypedTimer);
  if (tocTyped) tocTypedTimer = setTimeout(() => { tocTyped = ''; renderToc(); }, 4000);
  renderToc();
}
window.addEventListener('beforeunload', () => { if (presenter && !presenter.closed) presenter.close(); });

let lastWheel = 0;
// Wheel on the screen shot steps back to the desk; once away from the screen,
// the wheel belongs to the orbit controls (dolly).
window.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (rig.shot !== 'screen' || rig.moving || e.deltaY <= 0) return;
  const now = performance.now();
  if (now - lastWheel < 650 || Math.abs(e.deltaY) < 4) return;
  lastWheel = now;
  zoom(+1);
}, { passive: false });

// ---------------------------------------------------------------- start
// Seconds since page load (THREE.Clock is deprecated).
const clock = { getElapsedTime: () => performance.now() / 1000 };
const params = new URLSearchParams(location.hash.slice(1));
index = Math.max(0, Math.min(slides.length - 1, (parseInt(params.get('s'), 10) || 1) - 1));
// #…&k=N: keys revealed on that slide; without k, all are shown (screenshots, links)
revealed = params.has('k') ? Math.min(keyCount[index], parseInt(params.get('k'), 10) || 0) : keyCount[index];
paint(index);
transitions.set(sceneOf[index]);
if (params.get('shot') && params.get('shot') !== 'screen') rig.jumpTo(params.get('shot'));
// #…&draw=0.4: freeze the drawing progress (screenshots of the drawing animation)
if (params.has('draw')) transitions.current.setDraw(parseFloat(params.get('draw')));
// #…&advance[=N]: press → N times (default 1) right after loading, 1.6 s apart
// (to test transitions headless; a scene change takes two presses)
if (params.has('advance')) {
  const n = parseInt(params.get('advance'), 10) || 1;
  for (let k = 0; k < n; k++) setTimeout(() => step(+1), 300 + k * 1600);
}

// Fonts change text metrics: refit once they are loaded.
document.fonts.ready.then(() => fitSlide(screen.slide));

function frame() {
  const t = clock.getElapsedTime();
  rig.update(t);
  transitions.update(t);
  transitions.current.update(slides.length > 1 ? index / (slides.length - 1) : 0, t, rig.camera);
  renderer.render(scene, rig.camera);
  screen.render(rig.camera);
  nextFrame(frame);
}
// #…&timers: drive the loop with timers instead of requestAnimationFrame, which
// headless Chrome does not fire (lets screenshots capture animations and transitions)
const nextFrame = params.has('timers') ? (f) => setTimeout(f, 33) : requestAnimationFrame;
nextFrame(frame);

// ---------------------------------------------------------------- check mode
// #check: render every slide, report the ones whose content had to shrink or still overflows.
if (params.has('check')) {
  (async () => {
    await Promise.all(['400 30px "Source Sans 3"', '700 30px "Source Sans 3"', '600 58px "Source Serif 4"', '700 58px "Source Serif 4"']
      .map((f) => document.fonts.load(f)));
    const lines = [];
    for (const [i, s] of slides.entries()) {
      paint(i);
      await renderDiagrams(screen.slide);
      const scale = fitDiagrams(screen.slide, fitSlide);
      const c = screen.slide.querySelector('.slide-content');
      const overflow = c ? c.scrollHeight > c.clientHeight + 1 : false;
      lines.push(`${String(i + 1).padStart(2)} ${s.file.padEnd(28)} scale=${scale.toFixed(2)}${overflow ? ' OVERFLOW' : ''}`);
    }
    const out = document.getElementById('check');
    out.textContent = lines.join('\n');
    out.hidden = false;
    document.title = 'CHECK-DONE';
  })();
}
