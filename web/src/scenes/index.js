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
  office: { build: office, title: 'Bureau', computer: 'écran de bureau', blurb: 'Un petit bureau : table, lampe, étagère, fenêtre et mug en verre.' },
  openspace: { build: openspace, title: 'Open space', computer: 'tour et écran', blurb: 'Rangées de cubicles, horloge murale à l’heure réelle, collègues.' },
  cafe: { build: cafe, title: 'Café new-yorkais', computer: 'portable', blurb: 'Mur de briques, comptoir et espresso, vitrine sur une rue de brownstones.' },
  airport: { build: airport, title: 'Hall d’aéroport', computer: 'portable sur les genoux', blurb: 'Façade vitrée, sièges, tableau des départs, avions qui atterrissent.' },
  van: { build: van, title: 'Van aménagé', computer: 'portable sur une tablette', blurb: 'Van au bord d’un lac de montagne, porte ouverte, feu de camp, rideau corail.' },
  train: { build: train, title: 'Train à grande vitesse', computer: 'portable sur la tablette', blurb: 'Un carré côté fenêtre ; le paysage défile, les collines restent.' },
  sailboat: { build: sailboat, title: 'Carré de voilier', computer: 'portable sur la table à cartes', blurb: 'Table à cartes, hublots, banquette, lampe-tempête qui se balance.' },
  library: { build: library, title: 'Bibliothèque', computer: 'portable sur une table de lecture', blurb: 'Rayonnages jusqu’au plafond, galerie, échelle qui glisse, lampes de banquier.' },
  chalet: { build: chalet, title: 'Chalet de montagne', computer: 'portable sur la table basse', blurb: 'Cheminée qui flambe, canapé et plaid corail, neige qui tombe derrière la baie.' },
  studio: { build: studio, title: 'Agence d’architecture', computer: 'portable sur la grande table', blurb: 'Planche à dessin, maquettes ; dehors, un chantier et une grue qui tourne.' },
  datacenter: { build: datacenter, title: 'Data center', computer: 'écran sur un chariot de console', blurb: 'Allées de baies, faux plancher, LED qui clignotent, une baie en alarme.' },
  warroom: { build: warroom, title: 'Salle de crise', computer: 'portable au bout de la table', blurb: 'Mur d’écrans de supervision, courbe d’incident, pizzas, tableau blanc.' },
  garage: { build: garage, title: 'Garage de startup', computer: 'tour beige et écran cathodique', blurb: 'Établi, cartons, vélo, post-it corail, ampoule qui se balance.' },
  terrasse: { build: terrasse, title: 'Terrasse parisienne', computer: 'portable sur un guéridon', blurb: 'Façade haussmannienne, store corail, chaises bistrot, colonne Morris, passants.' },
  amphi: { build: amphi, title: 'Amphithéâtre', computer: 'portable sur un gradin', blurb: 'Gradins, tableau noir couvert d’équations, pupitre, grandes fenêtres.' },
  iss: { build: iss, title: 'Station spatiale internationale', computer: 'portable sur un bras de fixation', blurb: 'Module laboratoire en apesanteur : racks, mains courantes, outils et astronaute qui flottent, la Terre derrière.' },
  workshop: { build: workshop, title: 'Atelier d’horloger', computer: 'écran sur l’établi', blurb: 'Établi, loupe, engrenages, mur d’horloges à l’heure, balancier d’une comtoise.' },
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
    else if (s.meta.scene) console.warn(`unknown scene "${s.meta.scene}" in ${s.file}`);
    return current;
  });
}
