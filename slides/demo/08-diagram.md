---
duration: 2
---
# From Markdown to a 3D screen

:::mermaid
flowchart LR
  md["slides/*.md"] --> bm["build.mjs<br/>front matter, notes"]
  bm --> es["esbuild"]
  src["src/*.js<br/>three.js, marked"] --> es
  es --> app["dist/app.js"]
  app --> br["browser<br/>file://"]
  classDef hi fill:#D8524A,stroke:#D8524A,color:#fff
  class app hi
:::

:::key
One classic script with the slides inlined: double-click `index.html`, no server.
:::

Note:
Browsers block fetch() and ES modules under file://, so esbuild bundles everything, slides included, into a single script.
