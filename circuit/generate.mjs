// Refait toutes les images du README. Aucune dépendance, Node 22 ou plus.
//
//   node circuit/generate.mjs
//   node circuit/generate.mjs --puissance 250 --adherence 1.2

import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { Color } from './drawing.mjs';
import { drawHero } from './hero.mjs';
import { drawPits, drawSector } from './panels.mjs';
import { DEFAULT_CAR, simulateLap } from './simulation.mjs';

// ---------------------------------------------------------------------------
// Textes des images. Ceux de la page sont dans profile/README.md.

const NAME = 'lauper-dev';
const TAGLINE = ['Des applications, de l’écran au serveur,', 'et une passion pour le sport automobile.'];
const SECTORS = ['Interface', 'API', 'Données'];

/** Les étapes réelles des workflows de pokemon_api. */
const PIT_STOPS = ['Tests', 'Audit npm', 'Image Docker', 'Scan Trivy', 'Déploiement'];

// ---------------------------------------------------------------------------

const { values } = parseArgs({
  options: {
    puissance: { type: 'string', default: String(DEFAULT_CAR.power) },
    adherence: { type: 'string', default: String(DEFAULT_CAR.grip) },
  },
});
const car = {
  ...DEFAULT_CAR,
  power: readNumber('puissance', 100, 1000),
  grip: readNumber('adherence', 0.6, 3),
};

const lap = simulateLap(car);
const standingLap = simulateLap(car, { standing: true });

const heroTitle = `${NAME}. ${TAGLINE.join(' ')}`;
save('hero.svg', drawHero(lap, standingLap, {
  title: heroTitle,
  width: 960,
  height: 440,
  camera: { x: 270, back: 430, up: 560, pitch: 40, zoom: 690, turn: 8, originX: 672, originY: 212 },
  glow: { x: 690, y: 250, rx: 380, ry: 260 },
  lights: { x: 48, y: 66 },
  texts: [
    [NAME, { x: 45, y: 316, size: 66, weight: 'light', tracking: -0.035 }],
    ...TAGLINE.map((line, i) => [line, { x: 48, y: 358 + i * 26, size: 18, fill: Color.silver }]),
  ],
}));
save('hero-mobile.svg', drawHero(lap, standingLap, {
  title: heroTitle,
  width: 390,
  height: 480,
  camera: { x: 270, back: 430, up: 560, pitch: 42, zoom: 452, turn: 8, originX: 196, originY: 210 },
  glow: { x: 200, y: 230, rx: 240, ry: 200 },
  lights: { x: 24, y: 38 },
  texts: [
    [NAME, { x: 22, y: 396, size: 52, weight: 'light', tracking: -0.035 }],
    ...TAGLINE.map((line, i) => [line, { x: 24, y: 428 + i * 23, size: 16, fill: Color.silver }]),
  ],
}));

SECTORS.forEach((_, i) => {
  save(`secteur-${i + 1}.svg`, drawSector(lap, i, SECTORS, {
    width: 960,
    height: 300,
    map: { x: 52, y: 42, height: 216 },
    chart: { left: 376, right: 916, top: 100, bottom: 232 },
    heading: { x: 342, y: 52 },
    note: { x: 916, y: 48, align: 'right' },
  }));
  save(`secteur-${i + 1}-mobile.svg`, drawSector(lap, i, SECTORS, {
    width: 390,
    height: 446,
    map: { x: 34, y: 34, height: 150 },
    chart: { left: 46, right: 366, top: 278, bottom: 392 },
    heading: { x: 24, y: 236 },
    note: { x: 366, y: 222, align: 'right' },
  }));
});

save('stands.svg', drawPits(lap, PIT_STOPS, {
  width: 960,
  height: 300,
  map: { x: 52, y: 42, height: 216 },
  heading: { x: 342, y: 60, size: 28 },
  captions: ['Une étape échoue ? La version reste au stand. Tout passe ? Les feux s’éteignent.'],
  lights: { x: 392, y: 178, stepX: 119, stepY: 0, r: 17 },
}));
save('stands-mobile.svg', drawPits(lap, PIT_STOPS, {
  width: 390,
  height: 520,
  map: { x: 34, y: 34, height: 150 },
  heading: { x: 24, y: 232, size: 23 },
  captions: ['Une étape échoue ? La version reste au stand.', 'Tout passe ? Les feux s’éteignent.'],
  lights: { x: 40, y: 318, stepX: 0, stepY: 42, r: 12 },
}));

console.log(`Tour bouclé en ${lap.lapTime.toFixed(2)} s sur ${Math.round(lap.length)} m.`);
console.log(lap.sectors.map((s, i) => `  ${SECTORS[i]} : ${s.time.toFixed(2)} s`).join('\n'));
console.log(`  Pointe : ${Math.round(Math.max(...lap.speed))} km/h`);

function save(file, content) {
  writeFileSync(new URL(`../profile/images/${file}`, import.meta.url), content);
}

function readNumber(name, min, max) {
  const value = Number(values[name]);
  if (!(value >= min && value <= max)) {
    console.error(`--${name} attend un nombre entre ${min} et ${max}.`);
    process.exit(1);
  }
  return value;
}
