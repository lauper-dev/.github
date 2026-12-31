// Les panneaux de l'accordéon : un par secteur, et un pour les stands.

import { Color, round, svg, text, toPath } from './drawing.mjs';

const SPEED_UP = 5;
const STEPS = 72;

/** Plan vu de dessus et courbe de vitesse, avec un secteur mis en avant. */
export function drawSector(lap, active, names, layout) {
  const { width, height, map, chart, heading } = layout;
  const place = createMap(lap, map);
  const n = lap.center.length;
  const track = Array.from({ length: n }, (_, i) => place(lap.center[i]));
  const slice = (from, to) => Array.from({ length: to - from + 1 }, (_, k) => track[(from + k) % n]);

  const sector = lap.sectors[active];
  const toX = (i) => chart.left + ((chart.right - chart.left) * lap.travelled[i]) / lap.length;
  const slowest = Math.min(50, ...lap.speed);
  const fastest = Math.max(270, ...lap.speed);
  const toY = (speed) => chart.bottom - ((speed - slowest) / (fastest - slowest)) * (chart.bottom - chart.top);
  const speedAt = (i) => lap.speed[i % n];
  const curve = (from, to) => {
    const points = [];
    for (let i = from; i < to; i += 2) points.push({ x: toX(i), y: toY(speedAt(i)) });
    points.push({ x: toX(to), y: toY(speedAt(to)) });
    return points;
  };
  const activeCurve = curve(sector.from, sector.to);

  // Le point corail avance sur le plan et sur la courbe au même instant.
  let onMap = '';
  let onChart = '';
  let onAxis = '';
  for (let k = 0; k <= STEPS; k++) {
    const time = (lap.lapTime * k) / STEPS;
    let i = 0;
    while (i < n - 1 && lap.time[i + 1] <= time) i++;
    const f = Math.min(1, (time - lap.time[i]) / (lap.time[i + 1] - lap.time[i]));
    const blend = (a, b) => a + (b - a) * f;
    const percent = round((k / STEPS) * 100, 2);
    const x = round(blend(toX(i), toX(i + 1)));
    const y = round(blend(toY(speedAt(i)), toY(speedAt(i + 1))));
    onMap += `${percent}%{stroke-dashoffset:${round(-(blend(i, i + 1) / n) * 1000)}}`;
    onChart += `${percent}%{transform:translate(${x}px,${y}px)}`;
    onAxis += `${percent}%{transform:translateX(${x}px)}`;
  }
  const duration = round(lap.lapTime / SPEED_UP, 2);

  const grid = [100, 200, 300, 400]
    .filter((speed) => speed < fastest)
    .map(
      (speed) =>
        `<path d="M${chart.left} ${round(toY(speed))}H${chart.right}" stroke="#fff" stroke-opacity=".08"/>${text(String(speed), { x: chart.left - 10, y: toY(speed) + 4, size: 12, fill: Color.mist, align: 'right' })}`,
    )
    .join('');

  const sectorLabels = lap.sectors
    .map((s, i) => {
      const from = toX(s.from);
      const to = toX(s.to);
      const on = i === active;
      return `<path d="M${round(from + 2)} ${chart.bottom + 14}H${round(to - 2)}" stroke="${on ? Color.ice : Color.steel}" stroke-width="${on ? 3 : 1.5}"/>${text(names[i], { x: (from + to) / 2, y: chart.bottom + 36, size: 14, weight: on ? 'medium' : 'regular', fill: on ? Color.snow : Color.mist, align: 'center' })}`;
    })
    .join('');

  // Deux virages proches : on écarte leurs étiquettes pour qu'elles restent lisibles.
  const labelX = lap.corners.map(({ index }) => toX(index));
  for (let i = 1; i < labelX.length; i++) {
    const overlap = 34 - (labelX[i] - labelX[i - 1]);
    if (overlap > 0) {
      labelX[i - 1] -= overlap / 2;
      labelX[i] += overlap / 2;
    }
  }

  const cornerLabels = lap.corners
    .map(({ index, speed }, i) => {
      const inSector = index >= sector.from && index < sector.to;
      const p = track[index];
      const outward = mapNormal(track, index);
      const label = text(`V${i + 1}`, {
        x: p.x + outward.x * 17,
        y: p.y + outward.y * 15 + 4,
        size: 12,
        fill: inSector ? Color.snow : Color.mist,
        align: 'center',
      });
      if (!inSector) return label;
      return `${label}${text(`V${i + 1}`, { x: labelX[i], y: toY(speed) + 18, size: 12, fill: Color.mist, align: 'center' })}${text(String(Math.round(speed)), { x: labelX[i], y: toY(speed) + 33, size: 13, weight: 'medium', align: 'center' })}`;
    })
    .join('');

  const style = `
@keyframes map{${onMap}}@keyframes chart{${onChart}}@keyframes axis{${onAxis}}
.moving path,.moving g{animation-duration:${duration}s;animation-timing-function:linear;animation-iteration-count:infinite}
.on-map{animation-name:map}.on-chart{animation-name:chart}.on-axis{animation-name:axis}`;
  const defs = `<linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${Color.ice}" stop-opacity=".26"/><stop offset="1" stop-color="${Color.ice}" stop-opacity="0"/></linearGradient>`;

  const start = track[0];
  const body = `<g fill="none" stroke-linejoin="round">
<path d="${toPath(track, true)}" stroke="${Color.steel}" stroke-width="5"/>
<path d="${toPath(slice(sector.from, sector.to))}" stroke="${Color.ice}" stroke-width="15" stroke-opacity=".13"/>
<path d="${toPath(slice(sector.from, sector.to))}" stroke="${Color.ice}" stroke-width="6"/>
<path d="M${round(start.x)} ${round(start.y - 9)}v18" stroke="${Color.snow}" stroke-width="2.5"/>
${grid}
<path d="${toPath([...activeCurve, { x: toX(sector.to), y: chart.bottom }, { x: toX(sector.from), y: chart.bottom }], true)}" fill="url(#fill)"/>
<path d="${toPath(curve(0, n))}" stroke="${Color.steel}" stroke-width="2"/>
<path d="${toPath(activeCurve)}" stroke="${Color.ice}" stroke-width="2.5"/>
${sectorLabels}</g>
${cornerLabels}
<g class="moving"><path class="on-map" d="${toPath(track, true)}" pathLength="1000" fill="none" stroke="${Color.coral}" stroke-width="13" stroke-linecap="round" stroke-dasharray=".1 999.9"/>
<g class="on-axis"><path d="M0 ${chart.top}V${chart.bottom}" stroke="${Color.coral}" stroke-opacity=".45" style="animation:none"/></g>
<g class="on-chart"><circle r="5" fill="${Color.coral}" stroke="${Color.ink}" stroke-width="2"/></g></g>
${text(`${french(sector.time)} s`, { x: heading.x, y: heading.y, size: 34, weight: 'light', tracking: -0.03 })}
${text(`Secteur ${active + 1}, sur un tour de ${french(lap.lapTime)} s`, { x: heading.x, y: heading.y + 24, size: 14, fill: Color.silver })}
${text('Vitesse simulée, en km/h', { ...layout.note, size: 13, fill: Color.mist })}`;

  return svg({
    width,
    height,
    title: `Secteur ${active + 1}, ${names[active]} : plan du circuit et courbe de vitesse simulée`,
    style,
    defs,
    body,
  });
}

/** Les stands : une version entre, passe cinq contrôles, puis repart. */
export function drawPits(lap, steps, layout) {
  const { width, height, map, heading, lights } = layout;
  const place = createMap(lap, map);
  const track = lap.center.map(place);
  const lane = [
    { x: 505, y: 4 },
    { x: 440, y: 38 },
    { x: 150, y: 38 },
    { x: 84, y: 4 },
  ].map(place);
  const laneLength = lane.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - lane[i].x, p.y - lane[i].y), 0);

  const DURATION = 9;
  const lightAt = (i) => 14 + i * 10;
  const OUT = 68;
  const lamps = steps
    .map((label, i) => {
      const cx = lights.x + i * lights.stepX;
      const cy = lights.y + i * lights.stepY;
      const caption = lights.stepX
        ? { x: cx, y: cy + 48, align: 'center' }
        : { x: cx + 32, y: cy + 5 };
      return `<circle cx="${cx}" cy="${cy}" r="${lights.r}" fill="#20252F" stroke="#fff" stroke-opacity=".08"/>
<g style="animation:lamp${i} ${DURATION}s step-end infinite"><circle cx="${cx}" cy="${cy}" r="${lights.r * 1.7}" fill="${Color.red}" opacity=".14"/><circle cx="${cx}" cy="${cy}" r="${lights.r}" fill="${Color.red}"/></g>
${text(label, { ...caption, size: 15, fill: Color.snow })}`;
    })
    .join('');

  const style = `
${steps.map((_, i) => `@keyframes lamp${i}{0%{opacity:0}${lightAt(i)}%{opacity:1}${OUT}%,100%{opacity:0}}`).join('')}
.car{animation:pit ${DURATION}s infinite;stroke-dasharray:.1 ${round(laneLength * 2)}}
@keyframes pit{0%{stroke-dashoffset:0;opacity:0;animation-timing-function:cubic-bezier(.2,.6,.3,1)}2%{opacity:1}12%,${OUT}%{stroke-dashoffset:${round(-laneLength / 2)};opacity:1;animation-timing-function:cubic-bezier(.6,0,.9,.5)}77%{stroke-dashoffset:${round(-laneLength)};opacity:1}79%,100%{stroke-dashoffset:${round(-laneLength)};opacity:0}}`;

  const start = track[0];
  const body = `<g fill="none" stroke-linejoin="round">
<path d="${toPath(track, true)}" stroke="${Color.steel}" stroke-width="5"/>
<path d="${toPath(lane)}" stroke="${Color.ice}" stroke-width="14" stroke-opacity=".13"/>
<path d="${toPath(lane)}" stroke="${Color.ice}" stroke-width="5"/>
<path d="M${round(start.x)} ${round(start.y - 9)}v18" stroke="${Color.snow}" stroke-width="2.5"/>
<path class="moving car" d="${toPath(lane)}" stroke="${Color.coral}" stroke-width="13" stroke-linecap="round"/></g>
${lamps}
${text('Cinq feux avant la mise en ligne', { x: heading.x, y: heading.y, size: heading.size, weight: 'light', tracking: -0.025 })}
${layout.captions.map((line, i) => text(line, { x: heading.x, y: heading.y + 26 + i * 21, size: 14, fill: Color.silver })).join('')}`;

  return svg({
    width,
    height,
    title: `Les stands : ${steps.join(', ')}, puis la version est en ligne`,
    style,
    body,
  });
}

const french = (seconds) => seconds.toFixed(1).replace('.', ',');

/** Place le circuit, vu de dessus, dans un cadre de la hauteur donnée. */
function createMap(lap, { x, y, height }) {
  const xs = lap.center.map((p) => p.x);
  const ys = lap.center.map((p) => p.y);
  const top = Math.max(...ys);
  const left = Math.min(...xs);
  const scale = height / (top - Math.min(...ys));
  return (p) => ({ x: x + (p.x - left) * scale, y: y + (top - p.y) * scale });
}

/** Direction qui s'éloigne de la piste, côté extérieur du virage. */
function mapNormal(points, i) {
  const n = points.length;
  const a = points[(i - 12 + n) % n];
  const b = points[(i + 12) % n];
  const p = points[i];
  const x = p.x - (a.x + b.x) / 2;
  const y = p.y - (a.y + b.y) / 2;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}
