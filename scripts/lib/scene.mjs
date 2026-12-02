// Shared parts of the three seek-and-find pictures.
// Each picture is one place in Austin. The cursor from the playground hides in it.

import { MONO, SANS } from '../hero.mjs';
import { bezier, createTimeline } from './timeline.mjs';

export const W = 1100;
export const H = 620;
export const LOOP = 20; // seconds. The cursor moves one time in each loop: that is the hint.
export const FOUND_H = 300; // height of a close-up
export const FOUND_LOOP = 10;

const E_OUT = bezier(0.16, 1, 0.3, 1);
const E_UI = bezier(0.2, 0, 0, 1);
const E_SWING = bezier(0.45, 0, 0.55, 1);

export const n = (value) => +value.toFixed(1);
export const n2 = (value) => +value.toFixed(2);

/** A random number generator that gives the same numbers on each build. */
export function seeded(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + (hi - lo) * next();
  next.pick = (list) => list[Math.floor(next() * list.length)];
  next.bell = () => (next() + next() + next()) / 1.5 - 1; // about -1 to 1, most values near 0
  return next;
}

/** Mix two hex colors. t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** A smooth open path through points. */
export function smooth(points) {
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}

/** Linear interpolation in a table of [key, value] rows. */
export function lerpTable(table, key) {
  if (key <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (key <= table[i][0]) {
      const [k0, v0] = table[i - 1];
      const [k1, v1] = table[i];
      return v0 + ((v1 - v0) * (key - k0)) / (k1 - k0);
    }
  }
  return table[table.length - 1][1];
}

// ---- The cursor ----------------------------------------------------------

// The same arrow as in the playground. It is about 16 by 24 units at scale 1.
const ARROW = 'M0 0v20.5l5.4-4.9 3.6 8 3.4-1.6-3.5-7.7H16z';
const ARROW_MID = [6.5, 11.5];

/**
 * The hidden cursor. (x, y) is the middle of the arrow.
 * The .hint group turns around that middle, so the picture can make the arrow move.
 */
export function hiddenCursor({ x, y, scale = 1, turn = 0, opacity = 1 }) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"${opacity < 1 ? ` opacity="${opacity}"` : ''}><g class="hint"><path d="${ARROW}" transform="scale(${scale}) translate(${-ARROW_MID[0]} ${-ARROW_MID[1]})" fill="#fff" stroke="#16112B" stroke-width="1.3" stroke-linejoin="round"/></g></g>`;
}

/** The shadow of the cursor on the ground or on the floor of the pool. It does not move with the hint. */
export function cursorShadow({ x, y, scale = 1, turn = 0, fill, opacity }) {
  return `<path d="${ARROW}" transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${scale}) translate(${-ARROW_MID[0]} ${-ARROW_MID[1]})" fill="${fill}" opacity="${opacity}"/>`;
}

/** The cursor moves for a moment. In a full picture this is the hint. */
export function wiggle(tl, at, selector = '.hint') {
  const turns = [-17, 14, -10, 6, 0];
  const frames = [[at, 'rotate(0deg) scale(1)', E_SWING]];
  turns.forEach((deg, i) => {
    const grow = i < 2 ? 1.14 : 1;
    frames.push([at + 0.16 * (i + 1), `rotate(${deg}deg) scale(${grow})`, i < turns.length - 1 ? E_SWING : undefined]);
  });
  tl.track(selector, 'transform', frames);
}

// ---- Frames --------------------------------------------------------------

const BASE_CSS = `text{font-family:${SANS}}
.m{font-family:${MONO}}`;

// With reduced motion a picture stops at its first frame. A close-up stops at a frame that shows the ring and the name.
const reduced = (poster) =>
  `@media (prefers-reduced-motion:reduce){*{animation-play-state:paused!important}${poster ? `.ring,.name,.hint{animation-delay:-${poster}s!important}` : ''}}`;

function chip({ x, y, text, swatch = null, anchor = 'start' }) {
  const textW = Math.round(text.length * 7.4);
  const w = textW + (swatch ? 44 : 28);
  const left = anchor === 'end' ? x - w : x;
  const textX = swatch ? 31 : 14;
  return `<g transform="translate(${left} ${y})"><rect width="${w}" height="28" rx="14" fill="#0D0A17" fill-opacity=".8"/>${
    swatch ? `<circle cx="17" cy="14" r="6.5" fill="${swatch}" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>` : ''
  }<text class="m" x="${textX}" y="18.4" font-size="12.5" fill="#E8E2F7" textLength="${textW}" lengthAdjust="spacingAndGlyphs">${text}</text></g>`;
}

const svgOpen = (height, title, desc) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-labelledby="t d">
<title id="t">${title}</title>
<desc id="d">${desc}</desc>`;

/** A full picture: one page of the story. */
export function picture({ title, desc, theme, page, css = '', defs = '', body, tl }) {
  return `${svgOpen(H, title, desc)}
<style>
${BASE_CSS}
${css}
${tl.css()}
${reduced(0)}
</style>
<defs>
<clipPath id="card"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/></clipPath>
${defs}
</defs>
<g clip-path="url(#card)">
${body}
${chip({ x: 20, y: 20, text: `theme: ${theme.id}`, swatch: theme.swatch })}
${chip({ x: W - 20, y: 20, text: `${page} / 3`, anchor: 'end' })}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="none" stroke="#16112B" stroke-opacity=".3" stroke-width="1.5"/>
</svg>
`;
}

/**
 * A close-up: the same picture, large, with a ring around the cursor and its name.
 * spot is the middle of the cursor in the full picture.
 */
export function closeup({ title, desc, page, css = '', defs = '', body, tl, spot, zoom = 2.6, tag = [1, 1] }) {
  const vw = W / zoom;
  const vh = FOUND_H / zoom;
  const vx = Math.min(W - vw, Math.max(0, spot.x - vw / 2));
  const vy = Math.min(H - vh, Math.max(0, spot.y - vh / 2));
  const cx = (spot.x - vx) * zoom;
  const cy = (spot.y - vy) * zoom;
  const R = 58;

  tl.track('.ring', 'stroke-dashoffset', [[0, 1.05], [0.4, 1.05, E_UI], [1.25, 0], [9.2, 0], [9.2, 0]]);
  tl.track('.ring', 'opacity', [[0, 1], [9.25, 1, 'ease-in'], [9.75, 0, 'step-end'], [FOUND_LOOP, 1]]);
  tl.track('.name', 'transform', [[0, 'scale(0)'], [1.1, 'scale(0)', E_OUT], [1.5, 'scale(1)'], [9.25, 'scale(1)', 'ease-in'], [9.6, 'scale(0)']]);
  wiggle(tl, 1.35);

  const dots = [1, 2, 3]
    .map((i) => `<circle cx="${17 + (i - 1) * 16}" cy="14" r="5" fill="${i <= page ? '#FFB05C' : 'none'}" stroke="#FFB05C" stroke-width="1.5"/>`)
    .join('');
  const label = `found ${page} of 3`;
  const labelW = Math.round(label.length * 7.4);

  return `${svgOpen(FOUND_H, title, desc)}
<style>
${BASE_CSS}
${css}
.ring{fill:none;stroke:#FFB05C;stroke-width:4px;stroke-linecap:round;stroke-dasharray:1 1.2}
${tl.css()}
${reduced(5)}
</style>
<defs>
<clipPath id="card"><rect x="1" y="1" width="${W - 2}" height="${FOUND_H - 2}" rx="14"/></clipPath>
${defs}
</defs>
<g clip-path="url(#card)">
<svg width="${W}" height="${FOUND_H}" viewBox="${n(vx)} ${n(vy)} ${n(vw)} ${n(vh)}">
${body}
</svg>
<g transform="translate(${n(cx)} ${n(cy)})">
<circle r="${R + 5}" fill="none" stroke="#16112B" stroke-opacity=".28" stroke-width="9"/>
<circle class="ring" r="${R}" pathLength="1" transform="rotate(-90)"/>
<g transform="translate(${tag[0] * (R - 14)} ${tag[1] * (R - 14)})"><g class="name"><rect x="${tag[0] < 0 ? -62 : 0}" y="${tag[1] < 0 ? -28 : 0}" width="62" height="28" rx="14" fill="#FFB05C"/><text x="${tag[0] < 0 ? -31 : 31}" y="${tag[1] < 0 ? -9 : 19}" font-size="15" font-weight="600" text-anchor="middle" fill="#2A1600">Josh</text></g></g>
</g>
<g transform="translate(20 20)"><rect width="${labelW + 78}" height="28" rx="14" fill="#0D0A17" fill-opacity=".8"/>${dots}<text class="m" x="64" y="18.4" font-size="12.5" fill="#E8E2F7" textLength="${labelW}" lengthAdjust="spacingAndGlyphs">${label}</text></g>
</g>
<rect x="1" y="1" width="${W - 2}" height="${FOUND_H - 2}" rx="14" fill="none" stroke="#16112B" stroke-opacity=".3" stroke-width="1.5"/>
</svg>
`;
}

/** A small icon of the cursor for the text of the README. It shows the movement that is the hint. */
export function cursorIcon() {
  const tl = createTimeline({ duration: 4 });
  wiggle(tl, 1.2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 36" width="30" height="36" role="img" aria-labelledby="t">
<title id="t">The cursor: a white arrow with a dark outline</title>
<style>
${tl.css()}
${reduced(0)}
</style>
${hiddenCursor({ x: 14, y: 18, scale: 1.1 })}
</svg>
`;
}
