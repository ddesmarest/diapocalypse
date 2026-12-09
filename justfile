# Diapocalypse — common commands.
# Run `just` without arguments to list the recipes.
# Slide set to build (a folder of web/): `just slides=my-slides build`
slides := env("SLIDES", "slides-demo")

default:
    @just --list

# Install the web deck's npm dependencies, if missing
setup:
    @test -d web/node_modules || (cd web && npm ci --silent)

# Build the static web deck into web/dist/ (open dist/index.html directly, no server needed)
build: setup
    cd web && SLIDES={{slides}} node build.mjs

# Rebuild the web deck on every change (reload the browser page by hand)
watch: setup
    cd web && SLIDES={{slides}} node build.mjs --watch

# Open the built web deck in the default browser
open:
    xdg-open web/dist/index.html

# Open the scene viewer (every 3D set, with a slide on its screen)
scenes:
    xdg-open web/dist/scenes.html

# Screenshot a scene in the viewer (e.g. `just scene chalet desk`; shot = screen|desk|room)
scene name shot="room": build
    web/shot.sh scene {{name}} {{shot}}

# Screenshot a web slide with headless Chrome (e.g. `just shot 8 desk`; shot = screen|desk|room)
shot slide shot="screen": build
    web/shot.sh {{slide}} {{shot}}

# Report which web slides had to shrink their content to fit
check: build
    web/shot.sh check

# Capture a terminal program with its colors into assets/NAME.ans (e.g. `just term top 100 20 top`; needs tmux)
term name cols rows +cmd:
    web/term.sh {{name}} {{cols}} {{rows}} -- {{cmd}}

# Export the deck to PDF in web/pdf/ (`just pdf`: slides only; `just pdf notes`: A4 pages with speaker notes)
pdf notes="": build
    web/shot.sh pdf {{notes}}

# Create a new slide set in web/NAME/ with starter slides (e.g. `just new my-talk "My talk"`)
new name title="My presentation":
    #!/usr/bin/env bash
    set -euo pipefail
    [[ "{{name}}" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "error: use letters, digits, '.', '_' or '-' for the folder name" >&2; exit 1; }
    dir="web/{{name}}"
    [[ ! -e "$dir" ]] || { echo "error: $dir already exists" >&2; exit 1; }
    mkdir -p "$dir"
    cat > "$dir/01-title.md" <<'MD'
    ---
    layout: title
    kicker: ✏️ Event · Date
    duration: 1
    part: Introduction
    scene: office
    ---
    # {{title}}

    **✏️ A subtitle**

    ✏️ Your name · Your role

    Note:
    ✏️ What to say while the title is on screen.
    MD
    cat > "$dir/02-section.md" <<'MD'
    ---
    layout: section
    num: 1
    duration: 0.5
    ---
    # ✏️ First part

    Note:
    A section slide sets the footer label for the slides that follow. Add `scene: <name>` to change the 3D set.
    MD
    cat > "$dir/03-first-slide.md" <<'MD'
    ---
    duration: 2
    ---
    # ✏️ A slide title

    :::cards
    ### ✏️ First idea
    One or two sentences.
    +++
    ### ✏️ Second idea !
    A highlighted card.
    :::

    :::key
    ✏️ The message to remember, revealed by →.
    :::

    Note:
    ✏️ Speaker notes, shown only in the presenter window (P).
    MD
    sed -i 's/^    //' "$dir"/*.md
    echo "Created $dir/ with $(ls "$dir" | wc -l) slides."
    echo "Next: just slides={{name}} build && just open    (or: just slides={{name}} watch)"
