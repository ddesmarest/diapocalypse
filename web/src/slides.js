// Markdown → slide HTML.
//
// Plain Markdown plus container blocks:
//
//   :::name optional args
//   body
//   :::
//
// Blocks may be nested. Components: cols, cards, bignum, key, ask, story, visual,
// source, timeline, bars, cycle, mermaid, terminal (see the README section in CLAUDE.md).

import { Marked } from 'marked';

const md = new Marked({ gfm: true, breaks: false });

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inline = (s) => md.parseInline(s.trim());
const block = (s) => md.parse(s);

// Split a body on lines that are exactly "+++" (column / card separator),
// ignoring separators that belong to nested ::: blocks.
function splitParts(body) {
  const parts = [[]];
  let depth = 0;
  for (const line of body.split('\n')) {
    if (/^:::\w/.test(line)) depth++;
    else if (/^:::\s*$/.test(line)) depth--;
    if (depth === 0 && /^\+\+\+[ \t]*$/.test(line)) parts.push([]);
    else parts[parts.length - 1].push(line);
  }
  return parts.map((p) => p.join('\n').trim()).filter(Boolean);
}

// List items "- a | b | c" → [['a','b','c'], …]
const rows = (body) =>
  body.split('\n').map((l) => l.trim()).filter((l) => /^[-*]\s+/.test(l))
    .map((l) => l.replace(/^[-*]\s+/, '').split('|').map((c) => c.trim()));

// "active=2 small" → { active: '2', small: true }
function parseArgs(args) {
  const out = {};
  for (const m of args.matchAll(/(\w+)(?:=("[^"]*"|\S+))?/g)) out[m[1]] = m[2] ? m[2].replace(/^"|"$/g, '') : true;
  return out;
}

// A trailing "!" on a part or row marks it as highlighted.
const hiMark = (s) => (/\s*!\s*$/.test(s) ? [s.replace(/\s*!\s*$/, ''), true] : [s, false]);

function cycleSvg(n) {
  // Arcs with arrowheads between the n step positions on an ellipse.
  const cx = 50, cy = 50, rx = 42, ry = 40, gap = 0.42;
  let paths = '';
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + (i / n) * 2 * Math.PI + gap;
    const a1 = -Math.PI / 2 + ((i + 1) / n) * 2 * Math.PI - gap;
    const p = (a) => `${(cx + rx * Math.cos(a)).toFixed(2)} ${(cy + ry * Math.sin(a)).toFixed(2)}`;
    paths += `<path d="M ${p(a0)} A ${rx} ${ry} 0 0 1 ${p(a1)}" marker-end="url(#arr)"/>`;
  }
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#1C1B18"/></marker></defs>
    <g fill="none" stroke="#1C1B18" stroke-width="0.9" vector-effect="non-scaling-stroke" stroke-linecap="round">${paths}</g></svg>`;
}

// Terminal text with ANSI SGR color codes (from `tmux capture-pane -e`) → HTML spans.
// The 16 base colors map to the --ansi-N variables of style.css; 256-color and
// truecolor codes become inline colors. Other escape sequences are dropped.
function xterm256(n) {
  if (n < 16) return `var(--ansi-${n})`;
  if (n >= 232) { const v = 8 + (n - 232) * 10; return `rgb(${v},${v},${v})`; }
  const c = n - 16, k = (v) => (v ? 55 + v * 40 : 0);
  return `rgb(${k(Math.floor(c / 36))},${k(Math.floor(c / 6) % 6)},${k(c % 6)})`;
}
export function ansiToHtml(text) {
  let st = {};
  let out = '';
  const color = (codes, i, base) => { // 38;5;n or 38;2;r;g;b starting at codes[i]
    if (codes[i + 1] === 5) return [xterm256(codes[i + 2]), i + 2];
    if (codes[i + 1] === 2) return [`rgb(${codes[i + 2]},${codes[i + 3]},${codes[i + 4]})`, i + 4];
    return [base, i];
  };
  const apply = (codes) => {
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) st = {};
      else if (c === 1) st.bold = true;
      else if (c === 2) st.dim = true;
      else if (c === 3) st.italic = true;
      else if (c === 4) st.under = true;
      else if (c === 7) st.rev = true;
      else if (c === 22) st.bold = st.dim = false;
      else if (c === 23) st.italic = false;
      else if (c === 24) st.under = false;
      else if (c === 27) st.rev = false;
      else if (c >= 30 && c <= 37) st.fg = `var(--ansi-${c - 30})`;
      else if (c >= 90 && c <= 97) st.fg = `var(--ansi-${c - 90 + 8})`;
      else if (c >= 40 && c <= 47) st.bg = `var(--ansi-${c - 40})`;
      else if (c >= 100 && c <= 107) st.bg = `var(--ansi-${c - 100 + 8})`;
      else if (c === 39) st.fg = undefined;
      else if (c === 49) st.bg = undefined;
      else if (c === 38) [st.fg, i] = color(codes, i, st.fg);
      else if (c === 48) [st.bg, i] = color(codes, i, st.bg);
    }
  };
  const span = (t) => {
    if (!t) return;
    let fg = st.fg, bg = st.bg;
    if (st.rev) [fg, bg] = [bg || 'var(--term-bg)', fg || 'var(--term-fg)'];
    const css = [fg && `color:${fg}`, bg && `background:${bg}`, st.bold && 'font-weight:700',
      st.dim && 'opacity:.6', st.italic && 'font-style:italic', st.under && 'text-decoration:underline'].filter(Boolean);
    out += css.length ? `<span style="${css.join(';')}">${esc(t)}</span>` : esc(t);
  };
  const re = /\x1b\[([0-9;]*)([A-Za-z])|\x1b[()][0-9A-Za-z]|\x1b./g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    span(text.slice(last, m.index));
    last = re.lastIndex;
    if (m[2] === 'm') apply(m[1] === '' ? [0] : m[1].split(';').map(Number));
  }
  span(text.slice(last));
  return out;
}

const COMPONENTS = {
  cols: (body) => `<div class="c-cols">${splitParts(body).map((p) => `<div>${block(p)}</div>`).join('')}</div>`,

  cards: (body) =>
    `<div class="c-cards">${splitParts(body).map((p) => {
      // a first line ending with " !" highlights the card
      const [first, ...rest] = p.split('\n');
      const [head, hi] = hiMark(first);
      return `<div class="c-card${hi ? ' hi' : ''}">${block([head, ...rest].join('\n'))}</div>`;
    }).join('')}</div>`,

  // Parts separated by +++; in each, first line = value, rest = caption.
  bignum: (body) =>
    `<div class="c-bignum-row">${splitParts(body).map((p) => {
      const [value, ...rest] = p.split('\n');
      return `<div class="c-bignum"><div class="value">${inline(value)}</div><div class="caption">${inline(rest.join(' '))}</div></div>`;
    }).join('')}</div>`,

  key: (body) => `<div class="c-key">${block(body)}</div>`,

  // Raw Mermaid source, drawn later by renderDiagrams() (src/diagrams.js).
  // Terminal window: body = text with optional ANSI colors (build.mjs inlines
  // `:::terminal assets/NAME.ans` captures). args: title="…" for the title bar.
  terminal: (body, args) => {
    const a = parseArgs(args);
    const text = body.replace(/\s+$/, '');
    const lines = text.split('\n');
    const cols = Math.max(20, ...lines.map((l) => l.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').length));
    return `<div class="c-terminal" style="--cols:${cols};--rows:${lines.length}"><div class="term-bar"><i></i><i></i><i></i>` +
      `<span>${esc(a.title || '')}</span></div><pre class="term">${ansiToHtml(text)}</pre></div>`;
  },

  // Raw Mermaid source, drawn later by renderDiagrams() (src/diagrams.js).
  mermaid: (body) => `<div class="c-mermaid" data-src="${esc(body)}"></div>`,

  ask: (body) => `<div class="c-ask"><div>${block(body)}</div></div>`,

  // args: "title", or "tag | title" to replace the default tag
  story: (body, args) => {
    const [tag, title] = args.includes('|') ? args.split('|').map((s) => s.trim()) : ["Retour d'expérience", args];
    return `<div class="c-story"><div class="story-head"><span class="story-tag">${inline(tag)}</span>` +
      `<span class="story-title">${inline(title)}</span></div><div class="story-body">${block(body)}</div></div>`;
  },

  visual: (body) => `<div class="c-visual"><span class="label">Visuel à venir</span>${block(body)}</div>`,

  source: (body) => `<div class="c-source">${block(body)}</div>`,

  // - label | text      (append " !" to highlight an item)
  timeline: (body) =>
    `<div class="c-timeline">${rows(body).map(([label, text = '']) => {
      const [l, hiL] = hiMark(label);
      const [t, hiT] = hiMark(text);
      // "head · description": the description goes on a second line
      const sep = t.indexOf(' · ');
      const body = sep < 0 ? (t ? inline(t) : '')
        : `<span class="t-head">${inline(t.slice(0, sep))}</span><span class="t-desc">${inline(t.slice(sep + 3))}</span>`;
      return `<div class="item${hiL || hiT ? ' hi' : ''}"><div class="label">${inline(l)}</div>` +
        `<div class="dot"></div><div class="text">${body}</div></div>`;
    }).join('')}</div>`,

  // - label | numeric value | displayed value   (append " !" to highlight)
  bars: (body) => {
    const items = rows(body).map(([label, value, shown = value]) => {
      const [s, hi] = hiMark(shown);
      return { label, value: parseFloat(String(value).replace(',', '.')), shown: s, hi };
    });
    const max = Math.max(...items.map((i) => i.value));
    return `<div class="c-bars">${items.map((i) =>
      `<div class="label">${inline(i.label)}</div><div class="track"><div class="fill${i.hi ? ' hi' : ''}" style="width:${((i.value / max) * 100).toFixed(1)}%"></div></div>` +
      `<div class="val">${inline(i.shown)}</div>`).join('')}</div>`;
  },

  // - step       args: active=N (1-based), small (corner reminder)
  cycle: (body, args) => {
    const a = parseArgs(args);
    const steps = rows(body).map((r) => r[0]);
    const n = steps.length;
    const items = steps.map((s, i) => {
      const ang = -Math.PI / 2 + (i / n) * 2 * Math.PI;
      const x = 50 + 42 * Math.cos(ang), y = 50 + 40 * Math.sin(ang);
      return `<div class="step${String(i + 1) === a.active ? ' hi' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">` +
        `<span class="n">${i + 1}</span>${inline(s)}</div>`;
    }).join('');
    return `<div class="c-cycle${a.small ? ' small' : ''}">${cycleSvg(n)}${items}</div>`;
  },
};

md.use({
  extensions: [{
    name: 'container',
    level: 'block',
    start(src) {
      const m = /^:::\w/m.exec(src);
      return m ? m.index : undefined;
    },
    tokenizer(src) {
      const open = /^:::(\w+)[ \t]*([^\n]*)\n/.exec(src);
      if (!open) return undefined;
      let depth = 1;
      let pos = open[0].length;
      const bodyStart = pos;
      while (pos < src.length) {
        const nl = src.indexOf('\n', pos);
        const end = nl === -1 ? src.length : nl;
        const line = src.slice(pos, end);
        if (/^:::\w/.test(line)) depth++;
        else if (/^:::\s*$/.test(line) && --depth === 0) {
          return {
            type: 'container', raw: src.slice(0, nl === -1 ? end : nl + 1),
            name: open[1], args: open[2].trim(), body: src.slice(bodyStart, pos),
          };
        }
        pos = end + 1;
      }
      return undefined; // unclosed block: treat as plain text
    },
    renderer(token) {
      const fn = COMPONENTS[token.name];
      if (!fn) return `<div class="c-${esc(token.name)}">${block(token.body)}</div>`;
      return fn(token.body, token.args);
    },
  }],
});

// French typography on rendered text nodes: narrow no-break space before ; : ! ? % »
// and after «, replacing an ordinary space; typographic apostrophe.
const NNBSP = '\u202F';
export function frenchTypography(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (n.parentElement.closest('code, pre, svg')) continue;
    n.nodeValue = n.nodeValue
      .replace(/[ \u00A0]+([;:!?%»])/g, `${NNBSP}$1`)
      .replace(/«[ \u00A0]+/g, `«${NNBSP}`)
      .replace(/'/g, '\u2019');
  }
}

// Build the inner HTML of a slide. `slide` comes from the build (file, meta, markdown, notes).
export function renderSlide(slide, index, total, partLabel) {
  const layout = slide.meta.layout || 'default';
  // The first "# heading" is the slide title, rendered outside the shrinkable content.
  let body = slide.markdown;
  let title = '';
  const h = /^#\s+(.+)$/m.exec(body);
  if (h) { title = h[1]; body = body.slice(0, h.index) + body.slice(h.index + h[0].length); }

  let head = '';
  if (layout === 'section') {
    head = `<div class="section-num">${esc(slide.meta.num || '')}</div><h1>${inline(title)}</h1>`;
  } else if (layout === 'title') {
    const kicker = slide.meta.kicker ? `<div class="kicker">${inline(slide.meta.kicker)}</div>` : '';
    head = `${kicker}<hr class="title-rule"><h1>${inline(title)}</h1>`;
  } else {
    const kicker = slide.meta.kicker ? `<div class="kicker">${inline(slide.meta.kicker)}</div>` : '';
    const lede = slide.meta.lede ? `<p class="lede">${inline(slide.meta.lede)}</p>` : '';
    head = `${kicker}<h1>${inline(title)}</h1>${lede}<hr class="title-rule">`;
  }
  const footer = `<div class="slide-footer"><span class="part">${esc(partLabel)}</span>` +
    `<span class="num">${index + 1} / ${total}</span></div>`;
  return { layout, html: `${head}<div class="slide-content">${block(body)}</div>${footer}` };
}

export const renderNotes = (notes) => (notes ? md.parse(notes) : '');

// Shrink the content font-size until it fits its box. Returns the final scale.
export function fitSlide(slideEl) {
  const content = slideEl.querySelector('.slide-content');
  if (!content) return 1;
  content.style.fontSize = '';
  const base = parseFloat(getComputedStyle(content).fontSize);
  let scale = 1;
  while (content.scrollHeight > content.clientHeight + 1 && scale > 0.62) {
    scale -= 0.04;
    content.style.fontSize = `${(base * scale).toFixed(2)}px`;
  }
  return scale;
}

// Part label shown in each footer: the title of the latest section slide;
// `part:` in the front matter sets the label from that slide on.
export function partsOfSlides(slides) {
  let current = 'Ouverture';
  return slides.map((s) => {
    if (s.meta.layout === 'section') current = slideTitle(s);
    if (s.meta.part) current = s.meta.part;
    return current;
  });
}

// Title of a slide (for the notes panel), without Markdown.
export const slideTitle = (slide) => ((/^#\s+(.+)$/m.exec(slide.markdown) || [])[1] || slide.file).replace(/[*_`]/g, '');
