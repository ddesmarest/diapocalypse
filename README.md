<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="slides/demo/assets/logo-wordmark-dark.png">
    <img src="slides/demo/assets/logo-wordmark.png" alt="Diapocalypse" width="480">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/ddesmarest/diapocalypse/actions/workflows/docker.yml"><img src="https://github.com/ddesmarest/diapocalypse/actions/workflows/docker.yml/badge.svg?branch=main" alt="Docker image build status"></a>
</p>

# Diapocalypse

**The end of the world, as PowerPoint knows it.**

Diapocalypse turns a folder of Markdown files into a presentation shown on a computer screen inside a hand-drawn 3D set (an architect's office, a mountain chalet, a war room…). It is made for people who would rather write text than drag boxes around.

- **Slides are text.** One Markdown file per slide, versioned in Git, with readable diffs.
- **No server, no install to present.** The build is a static folder. Double-click `index.html`, even offline or from a USB stick.
- **Sketched 3D sets.** Seventeen sets drawn like an architect's sketch with [three.js](https://threejs.org). They draw themselves stroke by stroke, and the camera flies between them when the set changes.
- **Presenter window.** Speaker notes, a preview of the next slide, a timer against each slide's planned duration, and a ruler to jump to any slide.
- **Components for common slide shapes:** cards, big numbers, bar charts, timelines, cycles, stories, key messages revealed one by one, [Mermaid](https://mermaid.js.org) diagrams, and terminal captures with their colors.

*Diapo* is French for slide.

## Quick start

You need [Node.js](https://nodejs.org) (with npm) and [just](https://github.com/casey/just). Chrome or Chromium is only needed for screenshots and PDF export, and [tmux](https://github.com/tmux/tmux) only for terminal captures.

```bash
git clone https://github.com/ddesmarest/diapocalypse.git
cd diapocalypse
just build   # installs the npm dependencies on first run, then builds dist/demo/
just open    # opens dist/demo/index.html in your browser
```

The demo deck in `slides/demo/` presents diapocalypse itself. Use it as a starting point.

## Writing slides

Start a new slide set with `just new`:

```bash
just new my-talk "My talk"     # creates slides/my-talk/ with three starter slides
just slides=my-talk watch      # rebuilds on every save; open dist/my-talk/index.html and reload
```

The starter slides (a title, a section and a content slide) are marked with `✏️` where you still have to write. The build lists those markers until none are left. Folder names can use letters, digits, `.`, `_` and `-`, and `just new` refuses a folder that already exists.

You can also create the folder in `slides/` by hand. Either way, build it with `just slides=my-talk build` (or `SLIDES=my-talk just build`). To skip `slides=` every time, `export SLIDES=my-talk` in your shell.

The slide folder can also live outside this repository: `just slides=../my-talk build` (a path relative to where you run `just`, or an absolute path). Each slide set builds into its own folder, `dist/<folder name>/`, at the repository root.

### One file per slide

Slides are ordered by file name (`01-title.md`, `02-why.md`, …):

```markdown
---
layout: default
kicker: Chapter 2
duration: 3
scene: openspace
---
# The slide title

Any Markdown: **bold**, lists, tables, `code`, images.

Note:
Everything after the `Note:` line is a speaker note, shown only in the presenter window.
```

- The first `# heading` is the slide title.
- A line containing only `Note:` (or `Notes:`) starts the speaker notes. Avoid such a line inside a code block.
- The build lists every `✏️` marker it finds, so you can mark content still to write.
- Images go in the slide folder's own `assets/` folder (e.g. `slides/my-talk/assets/`) and are referenced as `assets/<file>`. Only that folder is searched: each slide set carries its own assets. Percent-encode spaces in file names. The build copies the images the slides use.

### Front matter

All keys are optional:

| Key | Meaning |
|---|---|
| `layout` | `title`, `section` or `default` |
| `kicker` | Small colored line above the title (`title` and `default` layouts) |
| `lede` | Introductory sentence |
| `num` | Section number (`section` layout) |
| `part` | Footer label from this slide on (defaults to the title of the latest section slide) |
| `scene` | 3D set from this slide on (see [Sets](#sets)), `office` by default |
| `duration` | Planned time in minutes, decimals allowed, used by the presenter timer |

### Components

Components are container blocks, `:::name args` … `:::`. They can be nested, and `+++` separates parts.

| Block | Content |
|---|---|
| `:::cols` | Columns, separated by `+++` |
| `:::cards` | Cards, separated by `+++`. A first line ending in ` !` highlights the card |
| `:::bignum` | Value line + caption, items separated by `+++` |
| `:::bars` | `- label \| number \| shown text`, a trailing ` !` highlights |
| `:::timeline` | `- label \| text`, `head · description` for two lines, a trailing ` !` highlights |
| `:::cycle` | `- step` lines; `:::cycle small active=N` for a corner reminder |
| `:::key` | Key message, revealed by → |
| `:::ask` | Question to the audience, revealed by → |
| `:::story Title` | Framed anecdote; `:::story Tag \| Title` sets the tag |
| `:::source` | Small print: sources, footnotes |
| `:::visual` | Placeholder for a drawing to come |
| `:::mermaid` | Raw Mermaid source, drawn in the deck's colors |
| `:::terminal [title="…"]` | A terminal window: text with optional ANSI colors, or `:::terminal assets/NAME.ans` with an empty body for a capture |

Example:

```markdown
:::cards
### Fast
Builds in a second.
+++
### Offline !
Works from file://.
:::

:::timeline
- 2004 | Markdown
- Today | Diapocalypse !
:::
```

### Terminal captures

A terminal capture is kept as text with its colors, so it stays sharp on the 3D screen, at any zoom and in the PDF. `just term` runs a program in a hidden tmux terminal of the given size and saves its screen to `assets/NAME.ans` in the slide folder (`slides=<folder>` picks it, as for the other recipes):

```bash
just term just-list 150 16 just --list --color always   # slides/demo/assets/just-list.ans
KEYS="Escape" DELAY=3 just term htop 120 30 htop        # full-screen program: wait 3 s, press Escape, capture
```

Then show it in a slide. The build inlines the file, since nothing can be loaded under `file://`:

```markdown
:::terminal title="just --list" assets/just-list.ans
:::
```

Commands that color only for a terminal still color here (the capture runs in a real one); others need a flag such as `--color=always`. `DELAY` (default 2 s) gives the program time to draw, and `KEYS` sends tmux key names, one by one, before the capture. The font size adapts to the longest line and the number of lines. You can also write the text between `:::terminal` and `:::` yourself.

Slides are authored at 1600×900. When content overflows, it is scaled down (to 62% at most). `just check` lists the slides that had to shrink.

## Presenting

| Key | Action |
|---|---|
| → ← (PageDown/PageUp, Space, Backspace) | Next / previous. `:::key` and `:::ask` blocks are revealed one per press first |
| Home / End | First / last slide |
| ↓ ↑ | Camera shots: `screen` → `desk` → `room` |
| Mouse (away from the screen) | Drag to orbit, right-drag to pan, wheel to zoom |
| P | Presenter window |
| F | Fullscreen |
| H | Help |

When the set changes, the first press only pulls the camera back to the desk. The second press erases the old set and draws the new one. Press the opposite arrow to cancel.

The presenter window (P) shows the notes, the next slide, the elapsed time (click it to reset), the slide's planned duration and the target time, and the clock. In the ruler at the bottom, click a tick, or type a slide number and press Enter, to jump to that slide.

The state is kept in the URL, e.g. `index.html#s=12&shot=desk`, so a reload keeps your place and a link opens a precise slide.

## Exporting to PDF

`just pdf` builds the deck and prints it to PDF with headless Chrome, for handouts, for sharing, or as a backup if the projector computer cannot run the deck:

```bash
just pdf                        # dist/pdf/demo.pdf: one 16:9 page per slide
just pdf notes                  # dist/pdf/demo-notes.pdf: A4 pages with speaker notes
just slides=my-talk pdf notes   # the same for another slide folder
```

- **Without `notes`**, each slide fills a 1600×900 page.
- **With `notes`**, each page is A4 portrait. The slide is at the top. Below it are the slide's title, its number, its planned `duration`, and its speaker notes. Long notes continue on the next page.

The PDF is flat: there are no 3D sets, and every `:::key` and `:::ask` block is shown, as at the end of the slide. Mermaid diagrams are drawn before printing. The file goes to `dist/pdf/` (or `PDF_DIR`), which Git ignores, and is named after the slide folder: each export overwrites the previous one of the same kind for that folder. Don't name a slide folder `pdf`. The export uses the page `dist/<set>/print.html`, which you can also open in a browser to preview it (add `#notes` to the URL for the notes version).

You need Chrome or Chromium. The script finds `google-chrome`, `chromium` or `chromium-browser` on your `PATH`, or you can set `CHROME=/path/to/browser`.

## Docker

The Docker image contains everything the build needs: Node.js, Chromium and tmux. You don't have to install any of them. It is published for amd64 and arm64 on Docker Hub (`ddesmarest/diapocalypse`) and on the GitHub Container Registry (`ghcr.io/ddesmarest/diapocalypse`).

If no image is available locally, `docker/diapocalypse.sh` asks whether to pull one of them or to build it from the repository. It builds without asking when it isn't run from a terminal. After that, it reuses the local image, checking in this order: `diapocalypse` (your own build), then ghcr.io, then Docker Hub. A pulled image is not updated automatically: run `docker pull <image>` to update it. You can also choose yourself:

```bash
just image                                                  # build it (or: docker build -t diapocalypse .)
docker pull ghcr.io/ddesmarest/diapocalypse                 # or: docker pull ddesmarest/diapocalypse
export DIAPOCALYPSE_IMAGE=ghcr.io/ddesmarest/diapocalypse   # force the image used by the wrapper, no question
```

The image is published by `.github/workflows/docker.yml`. Every push to `main` that changes the image updates `latest`, and a `vX.Y.Z` tag publishes `X.Y.Z` and `X.Y`.

Then pass the slide folder and the output folder on the command line. The wrapper script mounts both folders, names the output after the slide folder, and creates the output folder if it is missing:

```bash
docker/diapocalypse.sh slides/my-talk out             # out/my-talk/index.html
docker/diapocalypse.sh slides/my-talk out all         # deck + out/pdf/my-talk.pdf + out/pdf/my-talk-notes.pdf
docker/diapocalypse.sh slides/my-talk out pdf notes   # out/pdf/my-talk-notes.pdf
docker/diapocalypse.sh slides/my-talk out shot 8 desk # out/shots/s08-desk.png
DELAY=1 docker/diapocalypse.sh slides/my-talk out term ls 100 12 ls --color=always /   # slides/my-talk/assets/ls.ans
```

The same with `docker run`: mount the slide folder on `/slides` and the output folder on `/out`. `NAME` names the output (default `deck`):

```bash
mkdir -p out
docker run --rm -v "$PWD/slides/my-talk:/slides" -v "$PWD/out:/out" -e NAME=my-talk diapocalypse all
```

| Command | What it does |
|---|---|
| `build` (default) | Build `/out/<NAME>/` |
| `watch` | Rebuild on every change (add `-it` so that Ctrl-C works) |
| `pdf [notes]` | Build, then export `/out/pdf/<NAME>[-notes].pdf` |
| `all` | Build, then export both PDFs |
| `shot N [screen\|desk\|room]` | Build, then screenshot slide N into `/out/shots/` |
| `scene NAME [screen\|desk\|room]` | Build, then screenshot a set into `/out/shots/` |
| `check` | Build, then report the slides whose content had to shrink |
| `term NAME COLS ROWS CMD…` | Capture a terminal program into `/slides/assets/NAME.ans` (`-e DELAY=…`, `-e KEYS=…`) |
| `help` | List the commands |

- **File ownership.** The container runs as the user and group that own the output folder (or the slide folder, if no output folder is mounted), so the files it writes belong to you, not to root. Create the output folder before you run `docker run`: if Docker creates a missing folder, root owns it and the files are written as root. The container warns you when that happens. Passing `--user "$(id -u):$(id -g)"` works too. With rootless Docker or Podman, files already belong to you.
- **Terminal captures** run the command *inside the container*, so only the programs installed in the image are available. To capture another program, extend the image (`FROM diapocalypse` followed by `RUN apt-get update && apt-get install -y …`) and set `DIAPOCALYPSE_IMAGE` to the new image's name for the wrapper.
- Without a `/slides` mount, the image builds the demo deck.

## Sets

| `scene:` | Set |
|---|---|
| `office` | Small office: desk, lamp, shelf, glass mug |
| `openspace` | Rows of cubicles, wall clock, colleagues |
| `cafe` | New York café: brick wall, espresso counter |
| `airport` | Airport hall, departure board, landing planes |
| `van` | Camper van by a mountain lake, campfire |
| `train` | High-speed train, landscape passing by |
| `sailboat` | Sailboat cabin, chart table, swinging lantern |
| `library` | Library with gallery and sliding ladder |
| `chalet` | Mountain chalet, fireplace, falling snow |
| `studio` | Architect's studio, crane turning outside |
| `datacenter` | Data center aisles, blinking LEDs |
| `warroom` | War room, wall of dashboards, pizzas |
| `garage` | Startup garage, CRT and beige tower |
| `terrasse` | Parisian café terrace |
| `amphi` | Lecture hall, blackboard of equations |
| `workshop` | Watchmaker's workshop, wall of clocks |
| `iss` | Space station lab module, floating tools and astronaut |

`just scenes` opens the scene viewer (`dist/<set>/scenes.html`), where you can browse every set: ↑/↓ change set, ←/→ change slide, 1/2/3 pick a shot.

## Commands

| Command | What it does |
|---|---|
| `just new NAME ["Title"]` | Create the slide set `slides/NAME/` with starter slides |
| `just build` | Build `dist/<set>/` (runs `npm ci` the first time) |
| `just watch` | Rebuild on every change (reload the browser yourself) |
| `just open` | Open the deck |
| `just scenes` | Open the scene viewer |
| `just shot N [screen\|desk\|room]` | Screenshot slide N into `web/shots/` |
| `just scene NAME [screen\|desk\|room]` | Screenshot a set in the viewer |
| `just check` | Report the slides whose content had to shrink or still overflows |
| `just pdf [notes]` | PDF export into `dist/pdf/`: one page per slide, or A4 pages with notes |
| `just term NAME COLS ROWS CMD…` | Capture a terminal program, with its colors, into the set's `assets/NAME.ans` |

Every recipe takes `slides=<folder>` to pick the slide folder (default `demo`): a folder of `slides/` or a path to any folder. Screenshots and PDFs use headless Chrome with software WebGL. Set `CHROME` to choose the browser and `SIZE` (default `1600,900`) for the window size.

Debug parameters in the URL hash: `draw=0.4` freezes the drawing progress, `timers` drives rendering with `setTimeout` for headless captures, `advance=N` presses → N times after load, and `check` prints the fit report.

## How it works

- `web/build.mjs` reads the slide folder (front matter, Markdown, notes), and [esbuild](https://esbuild.github.io) bundles the slides and `web/src/` into classic scripts. Browsers block `fetch()` and ES modules under `file://`, so `dist/<set>/` works with no server.
- `web/src/slides.js` turns Markdown into HTML with [marked](https://marked.js.org) and the components. `web/src/scene/screen.js` places it on the set's screen with three.js `CSS3DRenderer`.
- `web/src/scene/sketch.js` draws the sets: unlit paper faces and jittered ink strokes. The jitter is seeded, so the drawing is the same every time. The sets are in `web/src/scenes/`, one module each, and use the props from `web/src/scene/props.js`.
- `web/src/camera.js` and `web/src/transition.js` handle the camera shots and the redraw when the set changes.

## Known limitations

- Slide text gets French typography: narrow spaces before `; : ! ? %` when a space is typed before them, and curly apostrophes. English text without spaces before punctuation is unaffected, apart from the apostrophes.
- Mermaid adds a few megabytes to the bundle.

## License

[MIT](LICENSE) © 2026 David Desmarest. Built decks include the Source Serif 4 and Source Sans 3 fonts, under the SIL Open Font License 1.1.
