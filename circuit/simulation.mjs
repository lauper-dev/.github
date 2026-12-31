// Le circuit et le tour simulé.
//
// Le tracé reprend le L du logo. On cherche d'abord une trajectoire, la moins
// courbée possible dans la largeur de la piste, puis on y fait rouler une
// voiture réduite à un point : vitesse de passage dans les virages, freinage,
// accélération. Tout est en mètres, secondes et kilos.

const G = 9.81;

/** Sommets du L avant l'inclinaison, dans le sens de la course. */
const CORNERS = [
  { x: 0, y: 0, radius: 74 },
  { x: 0, y: 640, radius: 42 },
  { x: 158, y: 640, radius: 54 },
  { x: 158, y: 172, radius: 40 },
  { x: 560, y: 172, radius: 46 },
  { x: 560, y: 0, radius: 58 },
];

/** Inclinaison du L, comme sur le logo. */
const SLANT = 0.2;

const TRACK_WIDTH = 14;
const STEP = 3;

/** Voiture type GT. La puissance et l'adhérence se règlent depuis generate.mjs. */
export const DEFAULT_CAR = {
  power: 400, // kW
  grip: 1.5, // coefficient d'adhérence des pneus
  mass: 1350, // kg, pilote compris
  downforce: 1.6, // N par (m/s)², appui aérodynamique
  drag: 0.62, // N par (m/s)², traînée
};

/** Ligne centrale : des droites reliées par des arcs de cercle. */
function buildCenterline() {
  const points = CORNERS.map((c) => ({ ...c, x: c.x + c.y * SLANT }));
  const raw = [];

  points.forEach((corner, i) => {
    const before = points.at(i - 1);
    const after = points[(i + 1) % points.length];
    const toBefore = unit(before.x - corner.x, before.y - corner.y);
    const toAfter = unit(after.x - corner.x, after.y - corner.y);
    const half = Math.acos(toBefore.x * toAfter.x + toBefore.y * toAfter.y) / 2;
    const cut = corner.radius / Math.tan(half);
    const middle = unit(toBefore.x + toAfter.x, toBefore.y + toAfter.y);
    const center = {
      x: corner.x + (middle.x * corner.radius) / Math.sin(half),
      y: corner.y + (middle.y * corner.radius) / Math.sin(half),
    };
    const start = Math.atan2(
      corner.y + toBefore.y * cut - center.y,
      corner.x + toBefore.x * cut - center.x,
    );
    let sweep =
      Math.atan2(
        corner.y + toAfter.y * cut - center.y,
        corner.x + toAfter.x * cut - center.x,
      ) - start;
    if (sweep > Math.PI) sweep -= 2 * Math.PI;
    if (sweep < -Math.PI) sweep += 2 * Math.PI;

    for (let k = 0; k <= 40; k++) {
      const angle = start + (sweep * k) / 40;
      raw.push({
        x: center.x + corner.radius * Math.cos(angle),
        y: center.y + corner.radius * Math.sin(angle),
      });
    }
  });

  return resample(raw, STEP);
}

/** Points à intervalles réguliers le long d'une boucle. */
function resample(loop, step) {
  const lengths = [0];
  for (let i = 0; i < loop.length; i++) {
    lengths.push(lengths[i] + distance(loop[i], loop[(i + 1) % loop.length]));
  }
  const total = lengths.at(-1);
  const count = Math.round(total / step);
  const result = [];
  let k = 0;
  for (let i = 0; i < count; i++) {
    const target = (total * i) / count;
    while (lengths[k + 1] < target) k++;
    const a = loop[k];
    const b = loop[(k + 1) % loop.length];
    const t = (target - lengths[k]) / (lengths[k + 1] - lengths[k] || 1);
    result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return result;
}

function normals(line) {
  return line.map((_, i) => {
    const a = line.at(i - 1);
    const b = line[(i + 1) % line.length];
    const d = unit(b.x - a.x, b.y - a.y);
    return { x: -d.y, y: d.x };
  });
}

/**
 * Écart de la trajectoire par rapport au centre, entre -1 (bord droit) et
 * 1 (bord gauche). On redresse la ligne petit à petit, d'abord à grande
 * échelle, ce qui donne le classique extérieur, corde, extérieur.
 */
function findRacingLine(center, side) {
  const n = center.length;
  const limit = TRACK_WIDTH / 2 - 1.2;
  const offset = new Float64Array(n);
  const at = (i) => {
    const j = ((i % n) + n) % n;
    return {
      x: center[j].x + side[j].x * offset[j],
      y: center[j].y + side[j].y * offset[j],
    };
  };

  for (const stride of [24, 16, 10, 6, 4, 2]) {
    for (let pass = 0; pass < 900; pass++) {
      for (let i = 0; i < n; i++) {
        const a = at(i - 2 * stride);
        const b = at(i - stride);
        const c = at(i);
        const d = at(i + stride);
        const e = at(i + 2 * stride);
        const pull =
          (-a.x + 4 * b.x - 6 * c.x + 4 * d.x - e.x) * side[i].x +
          (-a.y + 4 * b.y - 6 * c.y + 4 * d.y - e.y) * side[i].y;
        offset[i] = clamp(offset[i] + pull * 0.08, -limit, limit);
      }
    }
  }
  return smooth([...offset], 4).map((o) => o / (TRACK_WIDTH / 2));
}

/** Vitesse en chaque point : limite en virage, puis accélération, puis freinage. */
function simulateSpeed(line, car, standing) {
  const n = line.length;
  const gaps = line.map((p, i) => distance(p, line[(i + 1) % n]));
  const curvature = smooth(
    line.map((p, i) => curvatureAt(line.at(i - 2), p, line[(i + 2) % n])),
    3,
  );

  const topSpeed = Math.cbrt((car.power * 1000) / car.drag);
  const gripLimit = (v) => car.grip * (G + (car.downforce * v * v) / car.mass);
  const speed = curvature.map((k) => {
    const room = k - (car.grip * car.downforce) / car.mass;
    return room <= 0 ? topSpeed : Math.min(topSpeed, Math.sqrt((car.grip * G) / room));
  });

  // Ce qui reste d'adhérence pour accélérer ou freiner quand on tourne déjà.
  const spare = (v, k) => {
    const used = Math.min(1, (v * v * k) / gripLimit(v));
    return gripLimit(v) * Math.sqrt(1 - used * used);
  };

  for (let i = 0; i < 2 * n; i++) {
    const a = i % n;
    const v = speed[a];
    const engine = (car.power * 1000) / (car.mass * Math.max(v, 10));
    const push = Math.min(engine, spare(v, curvature[a])) - (car.drag * v * v) / car.mass;
    const next = (a + 1) % n;
    speed[next] = Math.min(speed[next], Math.sqrt(Math.max(1, v * v + 2 * push * gaps[a])));
  }
  for (let i = 2 * n; i > 0; i--) {
    const a = i % n;
    const v = speed[a];
    const brake = spare(v, curvature[a]) + (car.drag * v * v) / car.mass;
    const previous = (a - 1 + n) % n;
    speed[previous] = Math.min(speed[previous], Math.sqrt(v * v + 2 * brake * gaps[previous]));
  }

  // Départ arrêté : on repart de zéro et on rejoint la vitesse du tour lancé.
  if (standing) {
    speed[0] = 0;
    for (let a = 0; a < n - 1; a++) {
      const v = speed[a];
      const engine = (car.power * 1000) / (car.mass * Math.max(v, 10));
      const push = Math.min(engine, spare(v, curvature[a])) - (car.drag * v * v) / car.mass;
      speed[a + 1] = Math.min(speed[a + 1], Math.sqrt(v * v + 2 * push * gaps[a]));
    }
  }

  const time = [0];
  const travelled = [0];
  for (let i = 0; i < n; i++) {
    const last = standing && i === n - 1;
    const mean = last ? speed[i] : (speed[i] + speed[(i + 1) % n]) / 2;
    time.push(time[i] + gaps[i] / mean);
    travelled.push(travelled[i] + gaps[i]);
  }
  return { speed, time, travelled };
}

/** Le tour complet, prêt à dessiner. Le premier point est la ligne d'arrivée. */
export function simulateLap(car = DEFAULT_CAR, { standing = false } = {}) {
  let center = buildCenterline();

  // La ligne est au milieu de la droite des stands, tout en bas du L.
  const lineIndex = nearest(center, { x: 330, y: 0 });
  center = [...center.slice(lineIndex), ...center.slice(0, lineIndex)];

  const side = normals(center);
  const offset = findRacingLine(center, side);
  const line = center.map((p, i) => ({
    x: p.x + side[i].x * offset[i] * (TRACK_WIDTH / 2),
    y: p.y + side[i].y * offset[i] * (TRACK_WIDTH / 2),
  }));
  const { speed, time, travelled } = simulateSpeed(line, car, standing);

  // Secteur 1 jusqu'au bout de la montée, secteur 2 jusqu'en bas de la
  // descente, secteur 3 jusqu'à la ligne.
  const cuts = [
    0,
    nearest(center, { x: 520 * SLANT, y: 520 }),
    nearest(center, { x: 158 + 260 * SLANT, y: 260 }),
    center.length,
  ];
  const sectors = [0, 1, 2].map((i) => ({
    from: cuts[i],
    to: cuts[i + 1],
    time: time[cuts[i + 1]] - time[cuts[i]],
  }));

  // Un virage, c'est un creux de la courbe de vitesse.
  const corners = [];
  const n = speed.length;
  for (let i = 0; i < n; i++) {
    const window = Array.from({ length: 41 }, (_, k) => speed[(i + k - 20 + n) % n]);
    const isLowest = speed[i] === Math.min(...window) && speed[i] < Math.max(...window) - 1;
    if (isLowest && (corners.length === 0 || i - corners.at(-1).index > 15)) {
      corners.push({ index: i, speed: speed[i] * 3.6 });
    }
  }

  return {
    center,
    side,
    offset,
    speed: speed.map((v) => v * 3.6),
    time,
    travelled,
    sectors,
    corners,
    lapTime: time.at(-1),
    length: travelled.at(-1),
  };
}

function curvatureAt(a, b, c) {
  const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  return Math.abs((2 * area) / (distance(a, b) * distance(b, c) * distance(a, c)));
}

/** Moyenne glissante sur une boucle. */
function smooth(values, reach) {
  const n = values.length;
  return values.map((_, i) => {
    let sum = 0;
    for (let k = -reach; k <= reach; k++) sum += values[(i + k + n) % n];
    return sum / (2 * reach + 1);
  });
}

function nearest(line, target) {
  let best = 0;
  line.forEach((p, i) => {
    if (distance(p, target) < distance(line[best], target)) best = i;
  });
  return best;
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
function unit(x, y) {
  const length = Math.hypot(x, y);
  return { x: x / length, y: y / length };
}
