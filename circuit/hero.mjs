// L'image du haut : le circuit de nuit, photographié en pose longue.

import { Color, mix, round, svg, text, toPath } from './drawing.mjs';

/** Un tour de 48 s passe en une dizaine de secondes à l'écran. */
const SPEED_UP = 5;

/** La piste est dessinée plus large que nature, sinon on ne la verrait pas. */
const HALF_WIDTH = 20;

/** Secondes avant l'extinction des feux. */
const LIGHTS_OUT = 3.1;

export function drawHero(lap, standingLap, layout) {
  const { width, height, camera } = layout;
  const project = createCamera(camera);
  const { center, side, offset } = lap;
  const n = center.length;

  /** Position à l'écran, avec un écart latéral entre -1 et 1. */
  const at = (i, lateral) => {
    const j = ((i % n) + n) % n;
    return project({
      x: center[j].x + side[j].x * lateral * HALF_WIDTH,
      y: center[j].y + side[j].y * lateral * HALF_WIDTH,
    });
  };
  const range = (from, to, lateral) =>
    Array.from({ length: to - from + 1 }, (_, k) => at(from + k, lateral));
  const loop = (lateral) => range(0, n - 1, lateral);

  // --- La piste -----------------------------------------------------------
  const surface = `${toPath(loop(1), true)}${toPath(loop(-1), true)}`;
  const track = `
<ellipse cx="${layout.glow.x}" cy="${layout.glow.y}" rx="${layout.glow.rx}" ry="${layout.glow.ry}" fill="url(#pool)"/>
<path d="${surface}" fill="${Color.asphalt}" fill-rule="evenodd"/>
<path d="${surface}" fill="none" stroke="${Color.snow}" stroke-opacity=".3" stroke-width=".9"/>`;

  // Vibreurs : à la corde de chaque virage, puis à l'extérieur en sortie.
  const kerbs = lap.corners
    .map(({ index }) => {
      const inside = Math.sign(offset[index]) || 1;
      return [
        range(index - 13, index + 13, inside * 1.05),
        range(index + 24, index + 42, -inside * 1.05),
      ]
        .map((points) => {
          const d = toPath(points);
          return `<path d="${d}" stroke="${Color.snow}"/><path d="${d}" stroke="${Color.coral}" stroke-dasharray="5 5"/>`;
        })
        .join('');
    })
    .join('');

  // Damier de la ligne d'arrivée.
  let chequer = '';
  for (let row = 0; row < 2; row++) {
    for (let cell = 0; cell < 8; cell++) {
      const a = -1 + cell / 4;
      const quad = [at(row * 2, a), at(row * 2, a + 0.25), at(row * 2 + 2, a + 0.25), at(row * 2 + 2, a)];
      chequer += `<path d="${toPath(quad, true)}" fill="${(row + cell) % 2 ? Color.ink : Color.snow}"/>`;
    }
  }

  // --- Les traînées -------------------------------------------------------
  // Comme sur une vraie photo : une voiture qui s'éloigne laisse le rouge de
  // ses feux arrière, une voiture qui revient laisse le blanc de ses phares.
  const TONES = 7;
  const tone = Array.from({ length: n }, (_, i) => {
    const a = project(center[i]);
    const b = project(center[(i + 3) % n]);
    const away = (a.y - b.y) / Math.hypot(a.x - b.x, a.y - b.y);
    return Math.round(((away + 1) / 2) * (TONES - 1));
  });
  const toneColor = (k) => {
    const t = k / (TONES - 1);
    return t < 0.5 ? mix(Color.ice, '#FFF1EA', t * 2) : mix('#FFF1EA', Color.coral, t * 2 - 1);
  };

  const cars = Array.from({ length: 12 }, (_, i) => {
    const spread = (i / 11) * 2 - 1;
    return offset.map((o) => clamp(o * (0.62 + 0.2 * Math.abs(spread)) + spread * 0.3, -0.92, 0.92));
  });
  const exposures = [0, 1, 2, 3].map((group) => {
    const paths = Array.from({ length: TONES }, () => '');
    cars.forEach((lateral, car) => {
      if (car % 4 !== group) return;
      for (let i = 0; i < n; ) {
        let end = i + 1;
        while (end < n && tone[end] === tone[i]) end++;
        const points = [];
        for (let k = i; k < end; k += 3) points.push(at(k, lateral[k % n]));
        points.push(at(end, lateral[end % n]));
        paths[tone[i]] += toPath(points);
        i = end;
      }
    });
    const id = `t${group}`;
    const strokes = paths
      .map((d, k) => (d ? `<path d="${d}" stroke="${toneColor(k)}"/>` : ''))
      .join('');
    return `<g class="exposure" style="animation-delay:${round(LIGHTS_OUT + 0.6 + group * 1.7)}s">
<g id="${id}" stroke-opacity=".78">${strokes}</g>
<use href="#${id}" stroke-width="4.5" opacity=".16"/><use href="#${id}" stroke-width="11" opacity=".07"/></g>`;
  });

  // --- Les voitures en mouvement -------------------------------------------
  const reference = loopLengths(range(0, n, 0).map((p, i) => at(i, offset[i % n])));
  const layers = [
    { name: 'tail', seconds: 2.6 },
    { name: 'body', seconds: 1.1 },
    { name: 'head', seconds: 0.2 },
  ];
  const keyframes = layers
    .map(({ name, seconds }) =>
      [
        toKeyframes(`${name}-start`, standingLap, reference, seconds, true),
        toKeyframes(`${name}-lap`, lap, reference, seconds, false),
      ].join(''),
    )
    .join('');

  const firstLap = standingLap.lapTime / SPEED_UP;
  const flyingLap = lap.lapTime / SPEED_UP;
  const racers = [cars[4], cars[9], cars[1]].map((lateral, i) => {
    const d = toPath(
      Array.from({ length: Math.ceil(n / 5) }, (_, k) => at(k * 5, lateral[(k * 5) % n])),
      true,
    );
    const start = LIGHTS_OUT + i * 0.22;
    const pace = 1 + i * 0.012;
    const lines = layers
      .map(
        ({ name }) =>
          `<path class="${name}" d="${d}" pathLength="1000" style="animation:${name}-start ${round(firstLap * pace, 2)}s linear ${round(start, 2)}s backwards,${name}-lap ${round(flyingLap * pace, 2)}s linear ${round(start + firstLap * pace, 2)}s infinite"/>`,
      )
      .join('');
    return lines;
  });

  // Les mêmes voitures deux fois, découpées par zone : feux ou phares.
  const turnIn = tone.findIndex((t) => t > TONES * 0.6);
  const hairpin = tone.findLastIndex((t) => t > TONES * 0.6);
  const zone = (from, to) =>
    toPath([...range(from, to, 1.6), ...range(from, to, -1.6).reverse()], true);
  const defs = `<clipPath id="away"><path d="${zone(turnIn, hairpin)}"/></clipPath><clipPath id="toward"><path d="${zone(hairpin, turnIn + n)}"/></clipPath>
<radialGradient id="pool"><stop offset="0" stop-color="#2A3550" stop-opacity=".55"/><stop offset="1" stop-color="#2A3550" stop-opacity="0"/></radialGradient>`;

  // --- Les feux de départ ---------------------------------------------------
  const { lights } = layout;
  const gantry = Array.from({ length: 5 }, (_, i) => {
    const cx = lights.x + 15 + i * 23;
    const on = 0.5 + i * 0.4;
    return `<circle cx="${cx}" cy="${lights.y}" r="7" fill="#262B36"/><g class="light" style="animation:light ${round(LIGHTS_OUT - on, 2)}s step-end ${on}s"><circle cx="${cx}" cy="${lights.y}" r="13" fill="${Color.red}" opacity=".22"/><circle cx="${cx}" cy="${lights.y}" r="7" fill="${Color.red}"/></g>`;
  }).join('');

  const style = `
.exposure{animation:expose 3.2s ease-out backwards}
@keyframes expose{from{opacity:0}}
.light{opacity:0}
@keyframes light{from,to{opacity:1}}
.tail,.body,.head{fill:none;stroke-linecap:butt;stroke-linejoin:round}
.tail{stroke-width:2.2;stroke-opacity:.45}.body{stroke-width:3.2;stroke-opacity:.8}.head{stroke-width:5}
${keyframes}`;

  const body = `${track}
<g fill="none" stroke-width="2.4">${kerbs}</g>${chequer}
<g fill="none" stroke-width="1" stroke-linejoin="round">${exposures.join('')}</g>
<g class="moving"><g clip-path="url(#away)" stroke="#FF8A70">${racers.join('')}</g><g clip-path="url(#toward)" stroke="#fff">${racers.join('')}</g></g>
<rect x="${lights.x}" y="${lights.y - 15}" width="122" height="30" rx="15" fill="${Color.coal}" stroke="#fff" stroke-opacity=".1"/>${gantry}
${layout.texts.map(([content, options]) => text(content, options)).join('\n')}`;

  return svg({ width, height, title: layout.title, style, defs, body });
}

/** Caméra au-dessus du bas du circuit, tournée vers le haut du L. */
function createCamera({ x, back, up, pitch, zoom, turn, originX, originY }) {
  const p = (pitch * Math.PI) / 180;
  const r = (turn * Math.PI) / 180;
  return (point) => {
    const px = point.x * Math.cos(r) - point.y * Math.sin(r) - x;
    const py = point.x * Math.sin(r) + point.y * Math.cos(r) + back;
    const depth = py * Math.cos(p) + up * Math.sin(p);
    return {
      x: originX + (zoom * px) / depth,
      y: originY - (zoom * (py * Math.sin(p) - up * Math.cos(p))) / depth,
    };
  };
}

/** Distance parcourue à l'écran, ramenée entre 0 et 1000. */
function loopLengths(points) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  return lengths.map((l) => (l / lengths.at(-1)) * 1000);
}

/**
 * Le mouvement suit le tour simulé : le trait couvre les dernières secondes de
 * course, il s'allonge en ligne droite et se tasse au freinage.
 */
function toKeyframes(name, lap, reference, seconds, standing) {
  const steps = 44;
  const positionAt = (time) => {
    const laps = Math.floor(time / lap.lapTime);
    const t = time - laps * lap.lapTime;
    let i = 0;
    while (i < lap.time.length - 2 && lap.time[i + 1] <= t) i++;
    const f = (t - lap.time[i]) / (lap.time[i + 1] - lap.time[i]);
    return laps * 1000 + reference[i] + (reference[i + 1] - reference[i]) * f;
  };
  let frames = '';
  for (let k = 0; k <= steps; k++) {
    const time = (lap.lapTime * k) / steps;
    const head = positionAt(time);
    const from = time - seconds;
    const tail = standing && from < 0 ? 0 : positionAt(from);
    const length = Math.max(standing ? 3 : 0.5, head - tail);
    frames += `${round((k / steps) * 100, 2)}%{stroke-dasharray:${round(length)} ${round(1000 - length)};stroke-dashoffset:${round(length - head)}}`;
  }
  return `@keyframes ${name}{${frames}}`;
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
