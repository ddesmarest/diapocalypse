// Mermaid diagrams for `:::mermaid` blocks, rendered in the browser (offline:
// mermaid is bundled into app.js). Each diagram is rendered once and cached by
// source, so revisits and the presenter preview reuse the same SVG.

import mermaid from 'mermaid';
import { PALETTE } from './palette.js';

let ready = false;
const cache = new Map(); // source -> Promise<svg string>
let seq = 0;

function init() {
  if (ready) return;
  ready = true;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: '"Source Sans 3", sans-serif',
    themeVariables: {
      fontFamily: '"Source Sans 3", sans-serif',
      fontSize: '18px',
      background: PALETTE.paper,
      primaryColor: '#FFFFFF',
      primaryBorderColor: PALETTE.ink,
      primaryTextColor: PALETTE.ink,
      secondaryColor: PALETTE.panel,
      tertiaryColor: PALETTE.sectionbg,
      lineColor: PALETTE.ink2,
      textColor: PALETTE.ink,
      clusterBkg: PALETTE.panel,
      clusterBorder: PALETTE.rule,
      edgeLabelBackground: PALETTE.paper,
    },
    flowchart: { htmlLabels: false, curve: 'basis' },
  });
}

function svgFor(source) {
  if (!cache.has(source)) {
    init();
    cache.set(source, mermaid.render(`mmd-${++seq}`, source).then((r) => r.svg));
  }
  return cache.get(source);
}

// Fill every not-yet-rendered `.c-mermaid` under root. Resolves once all are done.
export function renderDiagrams(root) {
  const nodes = [...root.querySelectorAll('.c-mermaid:not([data-done])')];
  return Promise.all(nodes.map((el) => {
    el.dataset.done = '1';
    const source = el.dataset.src || '';
    return svgFor(source)
      .then((svg) => { el.innerHTML = svg; })
      .catch((err) => {
        el.innerHTML = '';
        const pre = el.ownerDocument.createElement('pre');
        pre.textContent = `Mermaid : ${err?.message || err}\n\n${source}`;
        el.appendChild(pre);
      });
  }));
}

// Diagrams are sized in px, so fitSlide()'s font-size shrinking cannot fit them.
// Shrink the diagrams first (down to 40 % of their height) until the content fits,
// then let fitSlide() handle any remaining text overflow.
export function fitDiagrams(slideEl, fitSlide) {
  const content = slideEl.querySelector('.slide-content');
  const svgs = content ? [...content.querySelectorAll('.c-mermaid svg')] : [];
  if (content && svgs.length) {
    content.style.fontSize = '';
    for (const svg of svgs) { svg.style.height = ''; svg.style.width = ''; svg.style.maxWidth = '100%'; }
    for (const svg of svgs.reverse()) {
      const overflow = content.scrollHeight - content.clientHeight;
      if (overflow <= 1) break;
      const h = svg.clientHeight;
      const target = Math.max(h * 0.4, h - overflow - 2);
      svg.style.height = `${target}px`;
      svg.style.width = 'auto';
    }
  }
  return fitSlide(slideEl);
}
