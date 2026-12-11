---
duration: 1.5
---
# Terminal captures

:::terminal title="just --list" assets/just-list.ans
:::

:::key
Real terminal output, colors included, sharp at any zoom and in the PDF.
:::

Note:
The capture is text, not an image: `just term NAME COLS ROWS command` runs the program in a hidden tmux terminal and saves the screen, with its colors, to NAME.ans in the assets folder. The build inlines it into the slide. Full-screen programs work too: KEYS="Escape" sends keys before the capture, DELAY gives the program time to draw.
