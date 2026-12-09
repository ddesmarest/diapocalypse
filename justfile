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

# Export the deck to PDF in web/pdf/ (`just pdf`: slides only; `just pdf notes`: A4 pages with speaker notes)
pdf notes="": build
    web/shot.sh pdf {{notes}}
