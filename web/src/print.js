// Flat, printable layout of the whole deck, for `just pdf` (headless Chrome --print-to-pdf).
//   print.html         one 16:9 page per slide
//   print.html#notes   A4 portrait pages: the slide on top, its speaker notes below
// No 3D here: every key and ask is shown, and diagrams are rendered before the
// page title switches to PRINT-READY.
import slides from 'virtual:slides';
import { renderSlide, renderNotes, fitSlide, frenchTypography, slideTitle, partsOfSlides } from './slides.js';
import { renderDiagrams, fitDiagrams } from './diagrams.js';

const withNotes = location.hash.replace('#', '') === 'notes';
document.body.classList.add(withNotes ? 'print-notes' : 'print-slides');
const parts = partsOfSlides(slides);
const root = document.getElementById('print');

const fmtMin = (m) => {
  const mm = Math.floor(m), ss = Math.round((m - mm) * 60);
  return !mm ? `${ss} s` : ss ? `${mm} min ${String(ss).padStart(2, '0')}` : `${mm} min`;
};

const pages = slides.map((s, i) => {
  const page = document.createElement('section');
  page.className = 'print-page';
  const { layout, html } = renderSlide(s, i, slides.length, parts[i]);
  page.innerHTML = `<div class="print-frame"><div class="slide layout-${layout}">${html}</div></div>`;
  if (withNotes) {
    const d = parseFloat(s.meta.duration) || 0;
    const meta = `${i + 1} / ${slides.length}${d ? ` · ${fmtMin(d)}` : ''}`;
    page.insertAdjacentHTML('beforeend',
      `<div class="print-notes-head"><span class="print-title"></span><span class="print-meta">${meta}</span></div>` +
      `<div class="print-notebody">${s.notes ? renderNotes(s.notes) : '<p class="empty">Pas de notes pour cette slide.</p>'}</div>`);
    page.querySelector('.print-title').textContent = slideTitle(s);
  }
  frenchTypography(page);
  root.append(page);
  return page.querySelector('.slide');
});

(async () => {
  await Promise.all(['400 30px "Source Sans 3"', '700 30px "Source Sans 3"', '600 58px "Source Serif 4"', '700 58px "Source Serif 4"']
    .map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  for (const slide of pages) {
    fitSlide(slide);
    await renderDiagrams(slide);
    fitDiagrams(slide, fitSlide);
  }
  document.title = 'PRINT-READY';
})();
