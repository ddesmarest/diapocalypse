// Scene registry. A slide's scene is set with `scene: <name>` in its front matter
// and carries over to the following slides. Scenes are built lazily, on first use
// (17 sets built up front would cost seconds and a lot of GPU memory).

import { build as office } from './office.js';
import { build as openspace } from './openspace.js';
import { build as cafe } from './cafe.js';
import { build as airport } from './airport.js';
import { build as van } from './van.js';
import { build as train } from './train.js';
import { build as sailboat } from './sailboat.js';
import { build as library } from './library.js';
import { build as chalet } from './chalet.js';
import { build as studio } from './studio.js';
import { build as datacenter } from './datacenter.js';
import { build as warroom } from './warroom.js';
import { build as garage } from './garage.js';
import { build as terrasse } from './terrasse.js';
import { build as amphi } from './amphi.js';
import { build as workshop } from './workshop.js';
import { build as iss } from './iss.js';

export const DEFAULT_SCENE = 'office';

// name → { build, title, blurb, computer } (titles and blurbs are shown in scenes.html)
export const SCENES = {
  office: { build: office, title: 'Office', computer: 'desk monitor', blurb: 'A small office: desk, lamp, shelf, window and a glass mug.' },
  openspace: { build: openspace, title: 'Open space', computer: 'tower and monitor', blurb: 'Rows of cubicles, a wall clock showing the real time, colleagues.' },
  cafe: { build: cafe, title: 'New York café', computer: 'laptop', blurb: 'Brick wall, espresso counter, a shop window on a street of brownstones.' },
  airport: { build: airport, title: 'Airport hall', computer: 'laptop on the lap', blurb: 'Glass façade, seats, departures board, landing planes.' },
  van: { build: van, title: 'Camper van', computer: 'laptop on a fold-out table', blurb: 'A van by a mountain lake, side door open, campfire, coral curtain.' },
  train: { build: train, title: 'High-speed train', computer: 'laptop on the tray table', blurb: 'A window seat; the landscape rushes past, the hills stay put.' },
  sailboat: { build: sailboat, title: 'Sailboat cabin', computer: 'laptop on the chart table', blurb: 'Chart table, portholes, settee, a swinging storm lantern.' },
  library: { build: library, title: 'Library', computer: 'laptop on a reading table', blurb: 'Floor-to-ceiling shelves, a gallery, a sliding ladder, banker’s lamps.' },
  chalet: { build: chalet, title: 'Mountain chalet', computer: 'laptop on the coffee table', blurb: 'A blazing fireplace, sofa and coral throw, snow falling behind the picture window.' },
  studio: { build: studio, title: 'Architecture studio', computer: 'laptop on the big table', blurb: 'Drafting board, scale models; outside, a building site and a turning crane.' },
  datacenter: { build: datacenter, title: 'Data center', computer: 'monitor on a console cart', blurb: 'Aisles of racks, raised floor, blinking LEDs, one rack in alarm.' },
  warroom: { build: warroom, title: 'War room', computer: 'laptop at the end of the table', blurb: 'A wall of monitoring screens, an incident graph, pizzas, a whiteboard.' },
  garage: { build: garage, title: 'Startup garage', computer: 'beige tower and CRT monitor', blurb: 'Workbench, cardboard boxes, a bike, coral sticky notes, a swinging light bulb.' },
  terrasse: { build: terrasse, title: 'Parisian café terrace', computer: 'laptop on a bistro table', blurb: 'Haussmann façade, coral awning, bistro chairs, a Morris column, passers-by.' },
  amphi: { build: amphi, title: 'Lecture hall', computer: 'laptop on a tier', blurb: 'Tiered seats, a blackboard covered in equations, a lectern, tall windows.' },
  iss: { build: iss, title: 'International Space Station', computer: 'laptop on a mounting arm', blurb: 'A lab module in zero gravity: racks, handrails, floating tools and an astronaut, the Earth outside.' },
  workshop: { build: workshop, title: 'Watchmaker’s workshop', computer: 'monitor on the workbench', blurb: 'Workbench, magnifier, gears, a wall of clocks on time, a grandfather clock’s pendulum.' },
};

// Returns getScene(name): builds a scene on first request, adds its root to
// `threeScene` and caches it.
export function createSceneCache(threeScene) {
  const cache = {};
  return (name) => {
    if (!cache[name]) {
      const def = SCENES[name] || SCENES[DEFAULT_SCENE];
      cache[name] = def.build();
      threeScene.add(cache[name].root);
    }
    return cache[name];
  };
}

// Scene of each slide: the latest `scene:` met at or before it.
export function sceneOfSlides(slides) {
  let current = DEFAULT_SCENE;
  return slides.map((s) => {
    if (s.meta.scene && SCENES[s.meta.scene]) current = s.meta.scene;
    else if (s.meta.scene) console.warn(`unknown scene '${s.meta.scene}' in ${s.file}`);
    return current;
  });
}
