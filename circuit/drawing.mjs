// Outils de dessin communs à toutes les images : couleurs, texte, tracés.

import { readFileSync } from 'node:fs';

const font = JSON.parse(readFileSync(new URL('./glyphes.json', import.meta.url), 'utf8'));

// Les gris viennent de lauper-dev.ch, le bleu et le corail du logo.
export const Color = {
  ink: '#0A0C11',
  coal: '#14171D',
  asphalt: '#1B1F28',
  snow: '#F2F4F7',
  silver: '#C3C8D1',
  mist: '#969DAA',
  steel: '#525C74',
  ice: '#BFE2FF',
  coral: '#FF6B5E',
  red: '#FF3D3D',
};

/**
 * Texte converti en tracés : GitHub n'affiche pas les polices externes dans une
 * image, et le rendu est ainsi le même partout.
 */
export function text(content, { x, y, size, fill = Color.snow, weight = 'regular', align = 'left', tracking = -0.01, ...attributes }) {
  const { glyphes, crenage } = font.graisses[weight];
  const scale = size / 1000;
  const placed = [];
  let pen = 0;
  [...content].forEach((char, i, all) => {
    const glyph = glyphes[char];
    if (!glyph) throw new Error(`Caractère absent de glyphes.json : « ${char} »`);
    if (glyph[1]) placed.push(`<path transform="translate(${round(pen, 0)})" d="${glyph[1]}"/>`);
    pen += glyph[0] + (crenage[char + all[i + 1]] ?? 0) + tracking * 1000;
  });
  const width = (pen - tracking * 1000) * scale;
  const left = align === 'right' ? x - width : align === 'center' ? x - width / 2 : x;
  return `<g transform="translate(${round(left)} ${round(y)}) scale(${round(scale, 4)})" fill="${fill}"${toAttributes(attributes)}>${placed.join('')}</g>`;
}

export const toAttributes = (attributes) =>
  Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');

export const round = (value, digits = 1) => Number(value.toFixed(digits));

/** Points vers l'attribut `d` d'un tracé SVG. */
export function toPath(points, closed = false) {
  let d = '';
  points.forEach((p, i) => {
    d += `${i === 0 ? 'M' : 'L'}${round(p.x)} ${round(p.y)}`;
  });
  return closed ? `${d}Z` : d;
}

export function mix(a, b, t) {
  const channel = (hex, i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Une image complète : fond sombre, coins arrondis, filet d'un pixel. */
export function svg({ width, height, title, style = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${style}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.moving{display:none}}</style>
<defs><clipPath id="card"><rect width="${width}" height="${height}" rx="14"/></clipPath>${defs}</defs>
<g clip-path="url(#card)"><rect width="${width}" height="${height}" fill="${Color.ink}"/>
${body}
</g>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="13.5" fill="none" stroke="#fff" stroke-opacity=".09"/>
</svg>
`;
}
