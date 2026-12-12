// Build the static 3D deck into dist/.
//
//   node build.mjs           one-shot build of slides/demo (SLIDES=my-slides node build.mjs for another folder)
//   node build.mjs --watch   rebuild on every change in src/, the slide folder, the HTML pages, style.css
//
// SLIDES is a folder of slides/ (bare name) or a path to any folder, read from SLIDES_CWD (default: the
// current directory). The output goes to <repo>/dist/<NAME>/, NAME defaulting to the folder's name.
// The output folder works when opened from file:// (double-click on dist/<NAME>/index.html):
// everything is bundled into one classic (non-module) script, slides included.

import * as esbuild from 'esbuild';
import { readFileSync, readdirSync, mkdirSync, copyFileSync, existsSync, rmSync, statSync, watch } from 'node:fs';
import { join, dirname, basename, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, '..');
// Slide set to build: a folder of slides/ (bare name), or a path to any folder.
const SLIDES = process.env.SLIDES || 'demo';
const SLIDES_DIR = !/[\\/]/.test(SLIDES) && existsSync(join(REPO, 'slides', SLIDES))
  ? join(REPO, 'slides', SLIDES)
  : resolve(process.env.SLIDES_CWD || process.cwd(), SLIDES);
if (!existsSync(SLIDES_DIR)) throw new Error(`slide folder not found: ${SLIDES_DIR}`);
const NAME = process.env.NAME || basename(SLIDES_DIR);
// `assets/<name>` in a slide: a file of the set's own assets/ folder.
const ASSET_DIR = join(SLIDES_DIR, 'assets');
// DIST overrides the output folder (the justfile and the Docker image set it).
const DIST = process.env.DIST ? resolve(process.env.DIST) : join(REPO, 'dist', NAME);
const WATCH = process.argv.includes('--watch');

const FONTS = [
  ['@fontsource/source-serif-4', 'source-serif-4', ['400-normal', '400-italic', '600-normal', '700-normal']],
  ['@fontsource/source-sans-3', 'source-sans-3', ['400-normal', '400-italic', '600-normal', '700-normal']],
];

// Minimal front matter: a leading `---` block of `key: value` lines.
function parseFrontMatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^\s*([\w-]+)\s*:\s*(.*?)\s*(#.*)?$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return { meta, body: text.slice(m[0].length) };
}

function findAsset(name) {
  const path = join(ASSET_DIR, name);
  return existsSync(path) ? path : undefined;
}

// `:::terminal [title="…"] assets/NAME.ans` with an empty body: inline the capture
// (text with ANSI colors, see term.sh), since the browser cannot read files under file://.
function inlineTerminals(markdown, file) {
  return markdown.replace(/^:::terminal([^\n]*?)\s+assets\/(\S+)[ \t]*\n:::[ \t]*$/gm, (all, args, name) => {
    const src = findAsset(decodeURIComponent(name));
    if (!src) { console.warn(`warning: ${file}: missing terminal capture assets/${name} (in ${ASSET_DIR})`); return all; }
    const text = readFileSync(src, 'utf8').replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
    return `:::terminal${args}\n${text}\n:::`;
  });
}

function loadSlides() {
  const files = readdirSync(SLIDES_DIR).filter((f) => f.endsWith('.md')).sort();
  return files.map((file) => {
    const { meta, body } = parseFrontMatter(readFileSync(join(SLIDES_DIR, file), 'utf8'));
    // Speaker notes start at a line that is exactly "Note:" (or "Notes:").
    const parts = body.split(/^Notes?:\s*$/m);
    return { file, meta, markdown: inlineTerminals(parts[0].trim(), file), notes: (parts.slice(1).join('\n') || '').trim() };
  });
}

// Report the "✏️ to complete" markers left in the slides.
function reportTodos(slides) {
  const todos = [];
  slides.forEach((s, i) => {
    for (const line of (s.markdown + '\n' + s.notes).split('\n')) {
      if (line.includes('✏️')) todos.push(`  #${i + 1} ${s.file}: ${line.replace(/^[\s>*-]+/, '').trim()}`);
    }
  });
  if (todos.length) console.log(`✏️  ${todos.length} item(s) left to complete:\n${todos.join('\n')}`);
}

// Copy the images the slides reference as assets/<name>.
function copyAssets(slides) {
  mkdirSync(join(DIST, 'assets'), { recursive: true });
  const names = new Set();
  for (const s of slides) {
    for (const m of s.markdown.matchAll(/[("']assets\/([^)"'\s]+)/g)) names.add(decodeURIComponent(m[1]));
  }
  for (const name of names) {
    const src = findAsset(name);
    if (src) {
      mkdirSync(dirname(join(DIST, 'assets', name)), { recursive: true });
      copyFileSync(src, join(DIST, 'assets', name));
    } else console.warn(`warning: missing asset assets/${name} (in ${ASSET_DIR})`);
  }
}

function copyStatic() {
  mkdirSync(join(DIST, 'fonts'), { recursive: true });
  for (const [pkg, prefix, variants] of FONTS) {
    for (const v of variants) {
      const file = `${prefix}-latin-${v}.woff2`;
      copyFileSync(join(ROOT, 'node_modules', pkg, 'files', file), join(DIST, 'fonts', file));
    }
  }
  copyFileSync(join(ROOT, 'index.html'), join(DIST, 'index.html'));
  copyFileSync(join(ROOT, 'scenes.html'), join(DIST, 'scenes.html'));
  copyFileSync(join(ROOT, 'print.html'), join(DIST, 'print.html'));
  copyFileSync(join(ROOT, 'style.css'), join(DIST, 'style.css'));
}

// Virtual module "virtual:slides" exporting the parsed slide list.
const slidesPlugin = {
  name: 'slides',
  setup(build) {
    build.onResolve({ filter: /^virtual:slides$/ }, () => ({ path: 'slides', namespace: 'slides' }));
    build.onLoad({ filter: /.*/, namespace: 'slides' }, () => ({
      contents: `export default ${JSON.stringify(loadSlides())};`,
      loader: 'js',
      watchDirs: [SLIDES_DIR],
      watchFiles: readdirSync(SLIDES_DIR).map((f) => join(SLIDES_DIR, f)),
    }));
  },
};

async function buildOnce(ctx) {
  const slides = loadSlides();
  copyStatic();
  copyAssets(slides);
  await ctx.rebuild();
  console.log(`built ${DIST.startsWith(REPO + '/') ? relative(REPO, DIST) : DIST}/ (${slides.length} slides from ${SLIDES_DIR})`);
  reportTodos(slides);
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const ctx = await esbuild.context({
  // the deck (app.js), the scene viewer (viewer.js) and the PDF page (print.js)
  entryPoints: { app: join(ROOT, 'src', 'main.js'), viewer: join(ROOT, 'src', 'viewer.js'), print: join(ROOT, 'src', 'print.js') },
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: !WATCH,
  legalComments: 'none',
  outdir: DIST,
  plugins: [slidesPlugin],
  logLevel: 'warning',
});

await buildOnce(ctx);

if (WATCH) {
  let timer = null;
  const trigger = (_, file) => {
    clearTimeout(timer);
    timer = setTimeout(() => buildOnce(ctx).catch((e) => console.error(e.message)), 80);
    if (file) console.log(`changed: ${basename(file)}`);
  };
  // fs.watch({ recursive: true }) needs Node 20+ on Linux: watch every directory separately.
  const watchTree = (path) => {
    watch(path, (event, file) => trigger(event, file && join(path, file)));
    if (statSync(path).isDirectory()) {
      for (const e of readdirSync(path, { withFileTypes: true })) if (e.isDirectory()) watchTree(join(path, e.name));
    }
  };
  for (const p of ['src', 'index.html', 'scenes.html', 'print.html', 'style.css']) watchTree(join(ROOT, p));
  watchTree(SLIDES_DIR);
  console.log('watching for changes (Ctrl-C to stop)…');
} else {
  await ctx.dispose();
}
