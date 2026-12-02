// The hero: a props playground that plays itself.
// A cursor named Josh changes four props of the wordmark, then resets them.
// One loop is 16 seconds. There is no JavaScript in the output, only CSS keyframes.

import { bezier, createTimeline, flip, format, tween } from './lib/timeline.mjs';
import { CAP, layout } from './lib/wordmark.mjs';

const W = 1100;
const H = 536;
const STAGE = { x: 1, y: 49, w: 1098, h: 320 };
const PANEL_Y = STAGE.y + STAGE.h;
const LABEL_Y = 441;
const ROW_Y = 480;
const CELL = [40, 305, 570, 835];
const CELL_W = 225;

const T = 16; // loop length, seconds
const D = 1.4; // the loop starts after the intro

// Motion: one family of curves. Travel eases both ways, state changes land softly.
const E_MOVE = bezier(0.5, 0, 0.15, 1);
const E_MOVE_Y = bezier(0.65, 0, 0.35, 1);
const E_DRAG = bezier(0.45, 0, 0.25, 1);
const E_UI = bezier(0.2, 0, 0, 1);
const E_OUT = bezier(0.16, 1, 0.3, 1);
const E_IN = bezier(0.4, 0, 1, 1);
const E_DOT = bezier(0.3, 0, 0.2, 1);
const E_WAVE = bezier(0.15, 0.45, 0.25, 1);

export const SANS = '-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif';
export const MONO = 'ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace';

// Stage themes. The names come from Austin: the violet dusk, the state flower, the spring pool.
const BLUEBONNET = { id: 'bluebonnet', stage: '#2E4BDB', ink: '#FFFFFF', accent: '#FFD86B', onAccent: '#2B2100', grid: 'light' };
const BARTON = { id: 'barton springs', stage: '#BDEFE2', ink: '#0A4B48', accent: '#FF5E3A', onAccent: '#FFFFFF', grid: 'dark' };
export const THEMES = {
  dark: [
    { id: 'violet crown', stage: '#1B1436', ink: '#F2EBFF', accent: '#FFB05C', onAccent: '#2A1600', grid: 'light' },
    BLUEBONNET,
    BARTON,
  ],
  light: [
    { id: 'violet crown', stage: '#EEE8FF', ink: '#2A1B5C', accent: '#F0612D', onAccent: '#FFFFFF', grid: 'dark' },
    BLUEBONNET,
    BARTON,
  ],
};

export const CHROME = {
  dark: {
    panel: '#110D1C', bar: '#0D0A17', line: '#2B2444', line2: '#3B3262', text: '#E8E2F7', muted: '#8D86A6',
    accent: '#FFB05C', knob: '#FFFFFF', cursor: '#FFFFFF', cursorLine: '#16112B', tag: '#FFB05C', onTag: '#2A1600',
    hover: 'rgba(255,255,255,.12)', hover0: 'rgba(255,255,255,0)',
  },
  light: {
    panel: '#FFFFFF', bar: '#FAF8FF', line: '#DCD5EE', line2: '#CBC2E6', text: '#221A40', muted: '#6E6689',
    accent: '#6B46E5', knob: '#FFFFFF', cursor: '#FFFFFF', cursorLine: '#16112B', tag: '#6B46E5', onTag: '#FFFFFF',
    hover: 'rgba(107,70,229,.14)', hover0: 'rgba(107,70,229,0)',
  },
};

// The script of one loop.
const TM = {
  toW: [0.4, 1.2], pressW: 1.2, dragW: [1.36, 2.46], relW: 2.5,
  toT: [2.95, 3.5], pressT: 3.5, dragT: [3.66, 4.76], relT: 4.8,
  toD: [5.2, 5.72], dot: 5.74,
  toS2: [6.95, 7.5], sw2: 7.52,
  toS3: [9.35, 9.65], sw3: 9.67,
  toR: [11.5, 12.0], reset: 12.02,
  toRest: [13.1, 13.95],
};

const K1 = { x0: CELL[0] + CELL_W * 0.375, x1: CELL[0] + CELL_W * 0.875 }; // weight 400 to 800
const K2 = { x0: CELL[1] + CELL_W * 0.2, x1: CELL[1] + CELL_W * 0.7 }; // tracking 0 to .14em
const TOGGLE = { x: CELL[2], w: 46, h: 26 };
const SWATCH = [848, 886, 924];
const RESET = { x: 988, y: 384 };
const REST = { x: 930, y: 296 };

const n = (value) => +value.toFixed(2);
const tx = (value) => `translateX(${n(value)}px)`;
const ty = (value) => `translateY(${n(value)}px)`;
const sc = (value) => `scale(${n(value)})`;

export function hero(mode, { freezeAt = null } = {}) {
  const c = CHROME[mode];
  const themes = THEMES[mode];
  const tl = createTimeline({ duration: T, delay: D, freezeAt });
  const tReset = TM.reset + 0.1;

  // ---- Wordmark geometry -------------------------------------------------
  const wm = layout('JOSHROBERTS', [26, 24, 28, 64, 24, 26, 28, 28, 22, 22]);
  const WM_X = (W - wm.width) / 2;
  const WM_Y = 143;
  const SPREAD = 14; // extra space per gap when tracking is wide
  const HALF = SPREAD * 5; // how far the outer letters move
  const shift = (k) => SPREAD * (k - 5);
  const S0 = 8; // stroke at weight 400
  const S1 = 17; // stroke at weight 800
  const SD = 13.5; // dot size

  // ---- Theme waves -------------------------------------------------------
  const corners = [
    [STAGE.x, STAGE.y],
    [STAGE.x + STAGE.w, STAGE.y],
    [STAGE.x, STAGE.y + STAGE.h],
    [STAGE.x + STAGE.w, STAGE.y + STAGE.h],
  ];
  const waves = [
    { cls: 'wv1', theme: 1, at: TM.sw2 + 0.08, dur: 0.9, ox: SWATCH[1], oy: ROW_Y },
    { cls: 'wv2', theme: 2, at: TM.sw3 + 0.08, dur: 0.9, ox: SWATCH[2], oy: ROW_Y },
    { cls: 'wv0', theme: 0, at: tReset, dur: 0.85, ox: RESET.x, oy: RESET.y },
  ].map((w) => ({
    ...w,
    R: Math.ceil(Math.max(...corners.map(([x, y]) => Math.hypot(x - w.ox, y - w.oy))) + 4),
  }));
  for (const w of waves) {
    tl.track(`.${w.cls}`, 'transform', [[0, sc(0)], [w.at, sc(0), E_WAVE], [w.at + w.dur, sc(1)]]);
  }
  // The moment a wave front reaches a point.
  const arrival = (w, x, y) =>
    w.at + w.dur * E_WAVE.inv(Math.min(1, Math.hypot(x - w.ox, y - w.oy) / w.R));
  // A property that takes the color of each theme when the wave front passes (x, y).
  const themed = (selector, prop, pick, x, y, fade = 0.14) => {
    let current = pick(themes[0]);
    const frames = [[0, current]];
    for (const w of waves) {
      const next = pick(themes[w.theme]);
      if (next === current) continue;
      const at = arrival(w, x, y);
      frames.push([at - fade / 2, current], [at + fade / 2, next]);
      current = next;
    }
    tl.track(selector, prop, frames);
  };

  // ---- Readouts: text that changes in steps ------------------------------
  let readoutCount = 0;
  const readout = ({ x, y, anchor = 'end', cls, size, states }) => {
    const spans = new Map();
    states.forEach(([time, text], i) => {
      const end = i + 1 < states.length ? states[i + 1][0] : T;
      if (!spans.has(text)) spans.set(text, []);
      spans.get(text).push([time, end]);
    });
    let out = '';
    for (const [text, list] of spans) {
      const id = `ro${readoutCount++}`;
      const changes = [];
      for (const [a, b] of list) {
        if (a > 0) changes.push([a, 1]);
        if (b < T) changes.push([b, 0]);
      }
      tl.track(`.${id}`, 'opacity', flip(list[0][0] === 0 ? 1 : 0, changes));
      out += `<text class="${cls} ${id}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${text}</text>`;
    }
    return out;
  };
  // Times at which a drag passes given fractions of its travel.
  const during = (drag, fractions) =>
    fractions.map((f) => drag[0] + (drag[1] - drag[0]) * E_DRAG.inv(f));

  // ---- Wordmark ----------------------------------------------------------
  tl.track(
    '.wm',
    'stroke-width',
    format(
      tween(S0, [
        [...TM.dragW, S1, E_DRAG],
        [TM.dot + 0.1, TM.dot + 0.8, SD, E_DOT],
        [tReset, tReset + 0.55, S0, E_OUT],
      ]),
      (v) => `${v}px`,
    ),
  );
  tl.keyframes('@keyframes draw{from{stroke-dashoffset:1.05}}');
  const back = [tReset + 0.06, tReset + 0.66];
  const dotCounts = new Set();
  const letters = wm.letters
    .map((L, k) => {
      tl.extra(`.L${k}`, `draw .8s ${E_UI} ${n(0.1 + k * 0.045)}s backwards`);
      tl.track(`.L${k}`, 'transform', format(tween(0, [[...TM.dragT, shift(k), E_DRAG], [...back, 0, E_OUT]]), tx));
      themed(`.L${k}`, 'stroke', (th) => th.ink, WM_X + L.x + L.w / 2 + shift(k), WM_Y + CAP / 2);
      const paths = L.strokes
        .map((s) => {
          dotCounts.add(s.dots);
          return `<path class="s n${s.dots}" pathLength="1" d="${s.d}"/>`;
        })
        .join('');
      return `<g transform="translate(${n(WM_X + L.x)} ${WM_Y})"><g class="L${k}">${paths}</g></g>`;
    })
    .join('\n');
  // A stroke becomes dots: the dash shrinks to nothing and the round caps stay.
  const tDot = TM.dot + 0.1;
  for (const count of dotCounts) {
    const p = +(0.9999 / count).toFixed(5);
    tl.track(
      `.n${count}`,
      'stroke-dasharray',
      tween(`${p} 0`, [
        [tDot, tDot + 0.7, `0 ${p}`, E_DOT],
        [tReset, tReset + 0.5, `${p} 0`, E_UI],
      ]),
      { base: false },
    );
  }

  // ---- Selection box -----------------------------------------------------
  const bx0 = WM_X - 18;
  const bx1 = WM_X + wm.width + 18;
  const by0 = WM_Y - 18;
  const by1 = WM_Y + CAP + 18;
  const bw = bx1 - bx0;
  const mid = W / 2;
  const cy = (by0 + by1) / 2;
  tl.track('.bxL', 'transform', format(tween(0, [[...TM.dragT, -HALF, E_DRAG], [...back, 0, E_OUT]]), tx));
  tl.track('.bxR', 'transform', format(tween(0, [[...TM.dragT, HALF, E_DRAG], [...back, 0, E_OUT]]), tx));
  tl.track(
    '.bxH',
    'transform',
    format(tween(1, [[...TM.dragT, (bw + 2 * HALF) / bw, E_DRAG], [...back, 1, E_OUT]]), (v) => `scaleX(${+v.toFixed(4)})`),
  );
  themed('.bxL', 'stroke', (th) => th.accent, bx0 - HALF, cy);
  themed('.bxR', 'stroke', (th) => th.accent, bx1 + HALF, cy);
  themed('.bxH', 'stroke', (th) => th.accent, mid, cy);
  themed('.lbf', 'fill', (th) => th.accent, bx0 - HALF + 60, by0 - 16);
  themed('.lbt', 'fill', (th) => th.onAccent, bx0 - HALF + 60, by0 - 16);
  themed('.spf', 'fill', (th) => th.accent, mid, by1 + 18);
  themed('.spt', 'fill', (th) => th.onAccent, mid, by1 + 18);
  themed('.sub', 'fill', (th) => th.ink, mid, 305);
  themed('.gL', 'opacity', (th) => (th.grid === 'light' ? 1 : 0), mid, STAGE.y + STAGE.h / 2, 0.3);
  themed('.gD', 'opacity', (th) => (th.grid === 'dark' ? 1 : 0), mid, STAGE.y + STAGE.h / 2, 0.3);

  const size = (s, wide) => `${Math.round(wm.width + s + (wide ? 2 * HALF : 0))} × ${Math.round(CAP + s)}`;
  const [midW] = during(TM.dragW, [0.5]);
  const [midT] = during(TM.dragT, [0.5]);
  const handle = (x, y) => `<rect class="hd" x="${n(x - 4)}" y="${n(y - 4)}" width="8" height="8" rx="1.5"/>`;
  const selection = `<g class="sel">
<g transform="translate(${mid} ${by0})"><line class="bxH" x1="${n(-bw / 2)}" x2="${n(bw / 2)}"/></g>
<g transform="translate(${mid} ${by1})"><line class="bxH" x1="${n(-bw / 2)}" x2="${n(bw / 2)}"/></g>
<g class="bxL"><line x1="${n(bx0)}" y1="${by0}" x2="${n(bx0)}" y2="${by1}"/>${handle(bx0, by0)}${handle(bx0, by1)}
<g transform="translate(${n(bx0 - 0.75)} ${by0 - 27})" stroke="none"><rect class="lbf" width="128" height="21" rx="4"/><text class="m lbt" x="10" y="14.8" font-size="12.5" textLength="108" lengthAdjust="spacingAndGlyphs">&lt;JoshRoberts /&gt;</text></g></g>
<g class="bxR"><line x1="${n(bx1)}" y1="${by0}" x2="${n(bx1)}" y2="${by1}"/>${handle(bx1, by0)}${handle(bx1, by1)}</g>
<g transform="translate(${mid} ${by1 + 9})" stroke="none"><rect class="spf" x="-54" width="108" height="21" rx="10.5"/><g class="spt">${readout({
    x: 0, y: 14.8, anchor: 'middle', cls: 'm', size: 12.5,
    states: [[0, size(S0, false)], [midW, size(S1, false)], [midT, size(S1, true)], [tDot + 0.35, size(SD, true)], [tReset + 0.25, size(S0, false)]],
  })}</g></g>
</g>`;

  // ---- Controls ----------------------------------------------------------
  const slider = (i, cell, knob, label, states, drag, pressAt, releaseAt) => {
    const x = CELL[cell];
    const move = format(tween(0, [[...drag, knob.x1 - knob.x0, E_DRAG], [tReset, tReset + 0.5, 0, E_OUT]]), tx);
    tl.track(`.kn${i}`, 'transform', move);
    tl.track(`.fl${i}`, 'transform', move);
    tl.track(`.hl${i}`, 'transform', format(tween(0, [[pressAt, pressAt + 0.14, 1, E_UI], [releaseAt, releaseAt + 0.2, 0, E_UI]]), sc));
    return `<text class="m tx" x="${x}" y="${LABEL_Y}" font-size="15">${label}</text>
${readout({ x: x + CELL_W, y: LABEL_Y, cls: 'm mu', size: 14, states })}
<rect x="${x}" y="${ROW_Y - 2}" width="${CELL_W}" height="4" rx="2" fill="${c.line2}"/>
<g clip-path="url(#sl${i})"><rect class="fl${i}" x="${n(knob.x0 - CELL_W)}" y="${ROW_Y - 2}" width="${CELL_W}" height="4" fill="${c.accent}"/></g>
<g transform="translate(${n(knob.x0)} ${ROW_Y})"><g class="kn${i}"><circle class="hl${i}" r="18" fill="${c.accent}" opacity=".24"/><circle r="9" fill="${c.knob}" stroke="${c.accent}" stroke-width="2.5"/></g></g>`;
  };

  const [w5, w6, w7, w8] = during(TM.dragW, [0.125, 0.375, 0.625, 0.875]);
  const [t1, t2, t3, t4] = during(TM.dragT, [0.14, 0.39, 0.64, 0.89]);
  const weight = slider(1, 0, K1, 'weight',
    [[0, '400'], [w5, '500'], [w6, '600'], [w7, '700'], [w8, '800'], [tReset + 0.12, '400']],
    TM.dragW, TM.pressW, TM.relW);
  const tracking = slider(2, 1, K2, 'tracking',
    [[0, '0em'], [t1, '.04em'], [t2, '.07em'], [t3, '.11em'], [t4, '.14em'], [tReset + 0.12, '0em']],
    TM.dragT, TM.pressT, TM.relT);

  const tOn = TM.dot + 0.08;
  tl.track('.tk', 'transform', format(tween(0, [[tOn, tOn + 0.2, 20, E_UI], [tReset, tReset + 0.22, 0, E_UI]]), tx));
  tl.track('.tt', 'fill', tween(c.line2, [[tOn, tOn + 0.2, c.accent, E_UI], [tReset, tReset + 0.22, c.line2, E_UI]]));
  const dotted = `<text class="m tx" x="${TOGGLE.x}" y="${LABEL_Y}" font-size="15">dotted</text>
${readout({ x: TOGGLE.x + CELL_W, y: LABEL_Y, cls: 'm mu', size: 14, states: [[0, 'false'], [tOn, 'true'], [tReset + 0.05, 'false']] })}
<rect class="tt" x="${TOGGLE.x}" y="${ROW_Y - TOGGLE.h / 2}" width="${TOGGLE.w}" height="${TOGGLE.h}" rx="${TOGGLE.h / 2}"/>
<g transform="translate(${TOGGLE.x + 13} ${ROW_Y})"><circle class="tk" r="10" fill="${c.knob}"/></g>`;

  tl.track(
    '.rg',
    'transform',
    format(
      tween(0, [
        [TM.sw2 + 0.08, TM.sw2 + 0.3, SWATCH[1] - SWATCH[0], E_UI],
        [TM.sw3 + 0.08, TM.sw3 + 0.3, SWATCH[2] - SWATCH[0], E_UI],
        [tReset, tReset + 0.32, 0, E_UI],
      ]),
      tx,
    ),
  );
  const theme = `<text class="m tx" x="${CELL[3]}" y="${LABEL_Y}" font-size="15">theme</text>
${readout({
    x: CELL[3] + CELL_W, y: LABEL_Y, cls: 'm mu', size: 14,
    states: [[0, themes[0].id], [TM.sw2 + 0.1, themes[1].id], [TM.sw3 + 0.1, themes[2].id], [tReset + 0.05, themes[0].id]],
  })}
${themes.map((th, i) => `<circle cx="${SWATCH[i]}" cy="${ROW_Y}" r="12" fill="${th.stage}" stroke="${c.line2}" stroke-width="1.5"/>`).join('')}
<g transform="translate(${SWATCH[0]} ${ROW_Y})"><circle class="rg" r="17" fill="none" stroke="${c.accent}" stroke-width="2"/></g>`;

  tl.track('.rsb', 'fill', tween(c.hover0, [[TM.reset, TM.reset + 0.1, c.hover, E_UI], [TM.reset + 0.3, TM.reset + 0.7, c.hover0, E_UI]]));
  const panel = `<text class="tx" x="40" y="${PANEL_Y + 27}" font-size="15" font-weight="600" textLength="62" lengthAdjust="spacingAndGlyphs">Controls</text>
<rect x="111" y="${PANEL_Y + 12.5}" width="24" height="19" rx="9.5" fill="${c.line}"/>
<text class="m mu" x="123" y="${PANEL_Y + 26.2}" font-size="12" text-anchor="middle">4</text>
<g transform="translate(966 ${PANEL_Y + 8})"><rect class="rsb" width="94" height="28" rx="8" stroke="${c.line2}"/>
<g transform="translate(20 14)" fill="none" stroke="${c.text}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2-4.2A6 6 0 1 0 6 0"/><path d="M4.6-8v3.9H.7"/></g>
<text class="tx" x="37" y="19" font-size="14">Reset</text></g>
${weight}
${tracking}
${dotted}
${theme}`;

  // ---- Click rings -------------------------------------------------------
  const clicks = [
    [TM.pressW, K1.x0, ROW_Y],
    [TM.pressT, K2.x0, ROW_Y],
    [TM.dot, TOGGLE.x + 23, ROW_Y],
    [TM.sw2, SWATCH[1], ROW_Y],
    [TM.sw3, SWATCH[2], ROW_Y],
    [TM.reset, RESET.x, RESET.y],
  ];
  const rings = clicks
    .map(([at, x, y], i) => {
      tl.track(`.rp${i}`, 'transform', [[0, sc(0.25), 'step-end'], [at, sc(0.25), E_OUT], [at + 0.55, sc(1), 'step-end']]);
      tl.track(`.rp${i}`, 'opacity', [[0, 0, 'step-end'], [at, 0.6, E_OUT], [at + 0.55, 0]]);
      return `<g transform="translate(${n(x)} ${y})"><circle class="rp${i}" r="24" fill="none" stroke="${c.accent}" stroke-width="2"/></g>`;
    })
    .join('');

  // ---- Cursor ------------------------------------------------------------
  tl.track(
    '.cx',
    'transform',
    format(
      tween(REST.x, [
        [...TM.toW, K1.x0, E_MOVE],
        [...TM.dragW, K1.x1, E_DRAG],
        [...TM.toT, K2.x0, E_MOVE],
        [...TM.dragT, K2.x1, E_DRAG],
        [...TM.toD, TOGGLE.x + 23, E_MOVE],
        [...TM.toS2, SWATCH[1], E_MOVE],
        [...TM.toS3, SWATCH[2], E_MOVE],
        [...TM.toR, RESET.x, E_MOVE],
        [...TM.toRest, REST.x, E_MOVE],
      ]),
      tx,
    ),
  );
  tl.track(
    '.cy',
    'transform',
    format(
      tween(REST.y, [
        [...TM.toW, ROW_Y, E_MOVE_Y],
        [...TM.toR, RESET.y, E_MOVE_Y],
        [...TM.toRest, REST.y, E_MOVE_Y],
      ]),
      ty,
    ),
  );
  const press = (at, until) => [
    [at, at + 0.09, 0.86, E_IN],
    [until, until + 0.16, 1, E_OUT],
  ];
  tl.track(
    '.cs',
    'transform',
    format(
      tween(1, [
        ...press(TM.pressW, TM.relW),
        ...press(TM.pressT, TM.relT),
        ...press(TM.dot, TM.dot + 0.14),
        ...press(TM.sw2, TM.sw2 + 0.14),
        ...press(TM.sw3, TM.sw3 + 0.14),
        ...press(TM.reset, TM.reset + 0.14),
      ]),
      sc,
    ),
  );
  const cursor = `<g class="cur"><g class="cx"><g class="cy"><g class="cs">
<path d="M0 0v20.5l5.4-4.9 3.6 8 3.4-1.6-3.5-7.7H16z" transform="scale(1.3)" fill="${c.cursor}" stroke="${c.cursorLine}" stroke-width="1.3" stroke-linejoin="round"/>
<g transform="translate(16 22)"><rect width="50" height="23" rx="11.5" fill="${c.tag}"/><text x="25" y="16" font-size="13" font-weight="600" text-anchor="middle" fill="${c.onTag}">Josh</text></g>
</g></g></g></g>`;

  // ---- Intro and ambient -------------------------------------------------
  tl.keyframes('@keyframes fade{from{opacity:0}}');
  tl.keyframes('@keyframes rise{from{opacity:0;transform:translateY(8px)}}');
  tl.keyframes('@keyframes breathe{from{opacity:.5}to{opacity:1}}');
  tl.extra('.sel', 'fade .35s ease-out 1.05s backwards');
  tl.extra('.subw', `rise .5s ${E_UI} .85s backwards`);
  tl.extra('.cur', 'fade .3s ease-out 1.15s backwards');
  tl.extra('.glow', 'breathe 6s ease-in-out infinite alternate');

  const css = `text{font-family:${SANS}}
.m{font-family:${MONO}}
.tx{fill:${c.text}}
.mu{fill:${c.muted}}
.wm{fill:none;stroke-linecap:round;stroke-linejoin:round}
.s{stroke-dasharray:1 1.2}
.sel{fill:none;stroke-width:1.5px}
.hd{fill:#fff}
${tl.css()}
@media (prefers-reduced-motion:reduce){*{animation-delay:-${T}s!important;animation-play-state:paused!important}}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Josh Roberts: a props playground that plays itself</title>
<desc id="d">A cursor named Josh changes the weight, the tracking, the dots and the theme of a wordmark that reads JOSH ROBERTS. Then the cursor resets the controls.</desc>
<style>
${css}
</style>
<defs>
<clipPath id="win"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/></clipPath>
<clipPath id="stage"><rect x="${STAGE.x}" y="${STAGE.y}" width="${STAGE.w}" height="${STAGE.h}"/></clipPath>
<clipPath id="sl1"><rect x="${CELL[0]}" y="${ROW_Y - 2}" width="${CELL_W}" height="4" rx="2"/></clipPath>
<clipPath id="sl2"><rect x="${CELL[1]}" y="${ROW_Y - 2}" width="${CELL_W}" height="4" rx="2"/></clipPath>
<pattern id="gl" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.2" fill="#fff" fill-opacity=".17"/></pattern>
<pattern id="gd" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.2" fill="#1B1436" fill-opacity=".2"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".11"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#win)">
<rect width="${W}" height="${H}" fill="${c.panel}"/>
<g clip-path="url(#stage)">
<rect x="${STAGE.x}" y="${STAGE.y}" width="${STAGE.w}" height="${STAGE.h}" fill="${themes[0].stage}"/>
${waves.map((w) => `<g transform="translate(${w.ox} ${w.oy})"><circle class="${w.cls}" r="${w.R}" fill="${themes[w.theme].stage}"/></g>`).join('\n')}
<rect class="gL" x="${STAGE.x}" y="${STAGE.y}" width="${STAGE.w}" height="${STAGE.h}" fill="url(#gl)"/>
<rect class="gD" x="${STAGE.x}" y="${STAGE.y}" width="${STAGE.w}" height="${STAGE.h}" fill="url(#gd)"/>
<ellipse class="glow" cx="${mid}" cy="${WM_Y + CAP / 2}" rx="480" ry="150" fill="url(#glow)"/>
${selection}
<g class="wm">
${letters}
</g>
<g class="subw"><text class="sub" x="${mid}" y="313" font-size="23" letter-spacing=".4" text-anchor="middle" opacity=".82">Software engineer · Austin, Texas</text></g>
</g>
<rect width="${W}" height="${STAGE.y}" fill="${c.bar}"/>
<path d="M0 ${STAGE.y}H${W}M0 ${PANEL_Y}H${W}" stroke="${c.line}"/>
<g transform="translate(28 25)" fill="${c.accent}"><path d="M0-8.6 3.6-5 0-1.4-3.6-5z"/><path d="M5-3.6 8.6 0 5 3.6 1.4 0z"/><path d="M0 1.4 3.6 5 0 8.6-3.6 5z"/><path d="M-5-3.6-1.4 0-5 3.6-8.6 0z"/></g>
<text x="46" y="30.4" font-size="15.5"><tspan class="tx" font-weight="600">JoshRoberts</tspan><tspan class="mu"> / Playground</tspan></text>
<g transform="translate(${W - 40 - 104} 13)"><rect width="104" height="24" rx="12" fill="none" stroke="${c.line2}"/><path d="M14 7.5l8 4.5-8 4.5z" fill="${c.muted}"/><text class="m mu" x="30" y="16.4" font-size="12.5">autoplay</text></g>
${panel}
${rings}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="none" stroke="${c.line}" stroke-width="1.5"/>
${cursor}
</svg>
`;
}
