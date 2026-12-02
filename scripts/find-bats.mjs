// Page 3 of the story: the bats. Sunset at the bridge on Congress Avenue.
// The cursor does not stay in one place here. It flies out from below the bridge with the bats.

import { createTimeline } from './lib/timeline.mjs';
import { closeup, FOUND_LOOP, H, hiddenCursor, LOOP, n, n2, picture, seeded, smooth, W, wiggle } from './lib/scene.mjs';

const SHORE = 396; // the far shore
const DECK = 404; // the top of the bridge deck
const WATERLINE = 468;
const PIERS = [-50, 140, 330, 520, 710, 900, 1090];
const FLIGHT = LOOP; // seconds for a bat to fly from the bridge to the edge of the picture
const STEPS = 20; // keyframes in one flight
const SLOW = 1.3; // more than 1: the bats are slow near the bridge, so the stream is thick there
const timeAt = (part) => part ** (1 / SLOW); // the time (0 to 1) at which a bat is at a part of the line
const CURSOR_START = timeAt(0.757); // when the picture starts, the cursor is in front of the moon
const CURSOR_FOUND = timeAt(0.195); // in the close-up it stays above the people on the bridge
const MOON = { x: 925, y: 156 };

// Two streams come out below the bridge and become one. They go across the moon.
const PATH_A = [[236, 456], [268, 430], [318, 392], [392, 350], [486, 306], [600, 262], [730, 214], [860, 172], [990, 140], [1160, 104]];
const PATH_B = [[426, 458], [452, 434], [494, 398], [552, 352], [632, 300], [740, 246], [866, 196], [1000, 156], [1160, 118]];

const INK = '#150E2B'; // bats and the near shore
const FAR = '#9C6BA6';
const NEAR = '#46317A';
const BRIDGE = '#35275F';
const CROWD = '#221841';
const BOAT = '#1E1540';
const LAMP = '#FFD98A';

/** A point on a smooth line through points. u goes from 0 to 1. */
function along(points, u) {
  const m = points.length - 1;
  const f = Math.min(m - 1e-6, Math.max(0, u * m));
  const i = Math.floor(f);
  const t = f - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[i + 1];
  const p3 = points[Math.min(m, i + 2)];
  const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
}

/** A function that gives the point at a part of the full length of the line (0 to 1). */
function byLength(points) {
  const N = 240;
  const dots = Array.from({ length: N + 1 }, (_, i) => along(points, i / N));
  const sum = [0];
  for (let i = 1; i <= N; i++) sum.push(sum[i - 1] + Math.hypot(dots[i][0] - dots[i - 1][0], dots[i][1] - dots[i - 1][1]));
  return (part) => {
    const target = Math.min(1, Math.max(0, part)) * sum[N];
    let i = 1;
    while (i < N && sum[i] < target) i++;
    const t = (target - sum[i - 1]) / (sum[i] - sum[i - 1] || 1);
    return [dots[i - 1][0] + (dots[i][0] - dots[i - 1][0]) * t, dots[i - 1][1] + (dots[i][1] - dots[i - 1][1]) * t];
  };
}

/** The keyframes of one flight. A bat is slow near the bridge. It becomes small when it is far away. */
function flight(points, scaleAt) {
  const at = byLength(points);
  return Array.from({ length: STEPS + 1 }, (_, j) => {
    const p = j / STEPS;
    const u = p ** SLOW;
    const [x, y] = at(u);
    const [xa, ya] = at(Math.max(0, u - 0.012));
    const [xb, yb] = at(Math.min(1, u + 0.012));
    return { x, y, turn: (Math.atan2(yb - ya, xb - xa) * 180) / Math.PI, scale: scaleAt(p), opacity: j === 0 ? 0 : 1 };
  });
}

const batScale = (p) => (p < 0.1 ? 0.7 + (p / 0.1) * 0.25 : 0.95 - ((p - 0.1) / 0.9) * 0.53);
const cursorScale = (p) => 0.95 - p * 0.17; // the cursor stays large, so that you can find it

/** The same values that the browser gets between two keyframes. */
function stateAt(table, p) {
  const f = Math.min(STEPS - 1e-6, Math.max(0, p * STEPS));
  const i = Math.floor(f);
  const t = f - i;
  const mixed = {};
  for (const key of Object.keys(table[i])) mixed[key] = table[i][key] + (table[i + 1][key] - table[i][key]) * t;
  return mixed;
}

const place = (s) => `translate(${n(s.x)}px,${n(s.y)}px) rotate(${n(s.turn)}deg) scale(${n2(s.scale)})`;
const flightCss = (name, table) =>
  `@keyframes ${name}{${table.map((s, j) => `${(j * 100) / STEPS}%{transform:${place(s)}${j < 2 || j === STEPS ? `;opacity:${s.opacity}` : ''}}`).join('')}}`;

// A bat that flies to the right, seen from above.
const BAT =
  '<g id="bt"><path d="M1.6-1L.6-8.4-1.2-5.8-2.3-6.7-2.7-4-4-4.5-3.3-1zM1.6 1L.6 8.4-1.2 5.8-2.3 6.7-2.7 4-4 4.5-3.3 1z"/><ellipse rx="3.4" ry="1.5"/><circle cx="2.8" r="1.5"/><path d="M3.3-1.1l1.3-1.2-.2 1.6zM3.3 1.1l1.3 1.2-.2-1.6z"/></g>';

const DEFS = `<linearGradient id="dusk" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${SHORE}"><stop offset="0" stop-color="#231A4E"/><stop offset=".3" stop-color="#4B2F7F"/><stop offset=".56" stop-color="#8E4C94"/><stop offset=".76" stop-color="#DC6A8A"/><stop offset=".9" stop-color="#F7996C"/><stop offset="1" stop-color="#FFCB8C"/></linearGradient>
<linearGradient id="lake" gradientUnits="userSpaceOnUse" x1="0" y1="${SHORE}" x2="0" y2="${H}"><stop offset="0" stop-color="#F6A87D"/><stop offset=".14" stop-color="#E98A86"/><stop offset=".42" stop-color="#A65B99"/><stop offset=".76" stop-color="#583985"/><stop offset="1" stop-color="#2C2156"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#FFE4AE" stop-opacity=".8"/><stop offset="1" stop-color="#FFE4AE" stop-opacity="0"/></radialGradient>
<path id="st" d="M0-5C.6-1.6 1.6-.6 5 0 1.6.6.6 1.6 0 5-.6 1.6-1.6.6-5 0-1.6-.6-.6-1.6 0-5z" fill="#fff"/>
${BAT}`;

// ---- The city ---------------------------------------------------------------

// One building: [left, width, height, kind of top]
const TOWERS = [
  [-10, 70, 70, 'flat'], [64, 50, 96, 'flat'], [118, 88, 54, 'dome'], [210, 44, 122, 'step'], [258, 58, 84, 'flat'], [320, 40, 152, 'slant'],
  [364, 66, 104, 'flat'], [434, 48, 188, 'crown'], [486, 58, 128, 'step'], [548, 42, 232, 'stack'], [594, 70, 110, 'flat'], [668, 46, 176, 'slant'],
  [718, 64, 92, 'flat'], [786, 50, 204, 'spire'], [840, 76, 118, 'flat'], [920, 44, 160, 'step'], [968, 60, 88, 'flat'], [1032, 52, 132, 'crane'], [1086, 40, 72, 'flat'],
];

function tower([x, w, h, kind], rand) {
  const top = SHORE - h;
  let shape = `<rect x="${x}" y="${top}" width="${w}" height="${h + 2}"/>`;
  if (kind === 'step') shape += `<rect x="${n(x + w * 0.2)}" y="${top - 13}" width="${n(w * 0.6)}" height="14"/><rect x="${n(x + w * 0.36)}" y="${top - 24}" width="${n(w * 0.28)}" height="12"/>`;
  if (kind === 'slant') shape += `<path d="M${x} ${top + 1}v-24l${w} 14v10z"/>`;
  if (kind === 'crown') shape += `<path d="M${x} ${top + 1}l${w / 2}-34 ${w / 2} 34zM${x + w / 2 - 1} ${top - 30}h2v-22h-2z"/>`;
  if (kind === 'spire') shape += `<rect x="${n(x + w * 0.3)}" y="${top - 10}" width="${n(w * 0.4)}" height="11"/><rect x="${n(x + w / 2 - 1)}" y="${top - 52}" width="2" height="44"/>`;
  if (kind === 'stack') {
    shape = '';
    for (let i = 0, y = SHORE + 2; y > top; i++) {
      const hh = 34 + (i % 3) * 6;
      shape += `<rect x="${x + (i % 2 ? 5 : -3)}" y="${y - hh}" width="${w}" height="${hh + 1}"/>`;
      y -= hh;
    }
  }
  if (kind === 'dome') {
    const c = x + w / 2;
    shape += `<rect x="${n(c - 17)}" y="${top - 26}" width="34" height="28"/><path d="M${n(c - 15)} ${top - 25}a15 19 0 0 1 30 0z"/><rect x="${n(c - 3.5)}" y="${top - 54}" width="7" height="12"/><path d="M${c} ${top - 62}v9" stroke="${NEAR}" stroke-width="2"/>`;
  }
  if (kind === 'crane') {
    shape += `<path d="M${x + 16} ${top}v-52M${x - 34} ${top - 46}h70M${x + 16} ${top - 56}l-44 10M${x + 16} ${top - 56}l18 10M${x - 26} ${top - 46}v12" fill="none" stroke="${NEAR}" stroke-width="2"/><rect x="${x + 28}" y="${top - 46}" width="9" height="7"/>`;
  }
  let lights = '';
  const cols = Math.floor((w - 6) / 8);
  for (let row = 0; row < Math.floor(h / 11) - 1; row++) {
    for (let col = 0; col < cols; col++) {
      if (rand() > 0.2) continue;
      const blink = rand() < 0.16 ? ` class="tw t${Math.floor(rand() * 3)}"` : '';
      lights += `<rect${blink} x="${n(x + 5 + col * 8 + (w - 6 - cols * 8) / 2)}" y="${top + 7 + row * 11}" width="3.4" height="4.6"/>`;
    }
  }
  return [shape, lights];
}

function city(rand) {
  let far = '';
  for (let x = -20; x < W; ) {
    const w = rand.range(34, 78);
    const h = rand.range(44, 150);
    far += `<rect x="${n(x)}" y="${n(SHORE - h)}" width="${n(w)}" height="${n(h)}"/>`;
    x += w + rand.range(-6, 26);
  }
  const parts = TOWERS.map((t) => tower(t, rand));
  return `<g fill="${FAR}" opacity=".72">${far}</g><g fill="${NEAR}">${parts.map((p) => p[0]).join('')}</g><g fill="${LAMP}" opacity=".9">${parts.map((p) => p[1]).join('')}</g>`;
}

// ---- The bridge and the people on it ----------------------------------------

function bridge(rand) {
  let spans = '';
  let rims = '';
  let piers = '';
  let reflections = '';
  PIERS.forEach((x, i) => {
    piers += `<rect x="${x - 12}" y="${DECK + 14}" width="24" height="${WATERLINE - DECK - 12}"/><rect x="${x - 15}" y="${WATERLINE - 3}" width="30" height="6"/>`;
    [0, 1, 2, 3, 4].forEach((k) => {
      reflections += `<rect x="${n(x - 15 + k * 2.6)}" y="${WATERLINE + 6 + k * 8}" width="${n(30 - k * 5.2)}" height="3.4" rx="1.7" opacity="${n2(0.5 - k * 0.09)}"/>`;
    });
    if (i === PIERS.length - 1) return;
    const a = x + 12;
    const b = PIERS[i + 1] - 12;
    const arc = `A${(b - a) / 2} 34 0 0 0 ${a} ${WATERLINE}`;
    spans += `<path d="M${a} ${DECK + 14}H${b}V${WATERLINE}${arc}z"/>`;
    rims += `<path d="M${b} ${WATERLINE}${arc}"/>`;
  });
  let crowd = '';
  let phones = '';
  for (let x = 5; x < W - 4; x += rand.range(7, 12.5)) {
    if (rand() < 0.12) continue;
    const h = rand.range(8, 13.5);
    const r = rand.range(2.6, 3.2);
    const w = rand.range(5, 7.4);
    crowd += `<rect x="${n(x - w / 2)}" y="${n(DECK - h)}" width="${n(w)}" height="${n(h + 2)}" rx="2.4"/><circle cx="${n(x)}" cy="${n(DECK - h - r + 1)}" r="${n(r)}"/>`;
    if (rand() < 0.06) crowd += `<circle cx="${n(x + 1)}" cy="${n(DECK - h - r * 3)}" r="2.2"/><rect x="${n(x - 1.4)}" y="${n(DECK - h - r * 2.6)}" width="4.6" height="5" rx="2"/>`;
    if (rand() < 0.2) {
      const flash = rand() < 0.3 ? ` class="fl f${Math.floor(rand() * 3)}"` : '';
      crowd += `<path d="M${n(x + 2)} ${n(DECK - h + 2)}l3.4-${n(h * 0.5 + 6)}" fill="none" stroke="${CROWD}" stroke-width="1.6" stroke-linecap="round"/>`;
      phones += `<rect${flash} x="${n(x + 4.2)}" y="${n(DECK - h * 1.5 - 8)}" width="2.6" height="4" rx=".6"/>`;
    }
  }
  let rail = '';
  for (let x = 2; x < W; x += 13) rail += `M${x} ${DECK - 7}v7`;
  let lamps = '';
  for (let x = 46; x < W; x += 96) {
    lamps += `<path d="M${x} ${DECK}v-34h7" fill="none" stroke="${BRIDGE}" stroke-width="1.8"/><circle cx="${x + 8}" cy="${DECK - 33}" r="8" fill="${LAMP}" opacity=".24"/><circle cx="${x + 8}" cy="${DECK - 33}" r="2.6" fill="#FFEBB8"/>`;
  }
  return `<g fill="${BRIDGE}" opacity=".5">${reflections}</g>
<g fill="${CROWD}">${crowd}</g><g fill="#DCE9FF">${phones}</g>
<g fill="${BRIDGE}">${piers}${spans}<rect x="-2" y="${DECK}" width="${W + 4}" height="16"/></g>
<g fill="none" stroke="#6E55A0" stroke-width="2">${rims}</g>
<path d="M0 ${DECK + 0.5}H${W}" stroke="#A98AD0" stroke-width="1.5"/><path d="M0 ${DECK + 15}H${W}" stroke="#221841" stroke-width="2"/>
<path d="${rail}M0 ${DECK - 7}H${W}" fill="none" stroke="${BRIDGE}" stroke-width="1.4"/>
${lamps}`;
}

// ---- Things on the water and on the near shore --------------------------------

const kayak = (x, y, s, flip) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="bob"><path d="M-30 3h-18M27 3h12" stroke="#FFD9B0" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/><path d="M-23 0q23 7 46 0q-23-3-46 0z" fill="${BOAT}"/><path d="M-2 0v-9" stroke="${BOAT}" stroke-width="5.4" stroke-linecap="round"/><circle cx="-2" cy="-13.5" r="3.1" fill="${BOAT}"/><path d="M-15-14L12 2" stroke="${BOAT}" stroke-width="1.5" stroke-linecap="round"/></g></g>`;

const paddler = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><path d="M-26 3h-14M24 3h10" stroke="#FFD9B0" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/><path d="M-22 0q22 5 44 0q-22-2.4-44 0z" fill="${BOAT}"/><path d="M-3 0l1.5-13M3 0l-1.5-13" stroke="${BOAT}" stroke-width="2.6" stroke-linecap="round"/><path d="M0-13v-12" stroke="${BOAT}" stroke-width="5.6" stroke-linecap="round"/><circle cy="-30" r="3.2" fill="${BOAT}"/><path d="M-9-28L9 4" stroke="${BOAT}" stroke-width="1.5" stroke-linecap="round"/></g></g>`;

function tourBoat(x, y) {
  let lights = '';
  for (let i = 0; i < 12; i++) lights += `<circle cx="${-54 + i * 9.4}" cy="${-27 + (i % 2) * 1.6}" r="1.3"/>`;
  let windows = '';
  for (let i = 0; i < 8; i++) windows += `<rect x="${-50 + i * 12.4}" y="-11" width="6.4" height="5.4"/>`;
  let heads = '';
  for (let i = 0; i < 10; i++) heads += `<circle cx="${-46 + i * 9.6}" cy="-19.5" r="2.5"/>`;
  return `<g transform="translate(${x} ${y})"><g fill="${LAMP}" opacity=".5"><rect x="-44" y="16" width="26" height="2.4" rx="1.2"/><rect x="-6" y="22" width="34" height="2.4" rx="1.2"/><rect x="-30" y="29" width="20" height="2.4" rx="1.2"/><rect x="14" y="15" width="22" height="2.4" rx="1.2"/></g>
<g class="bob"><g fill="${BOAT}">${heads}<path d="M-70 0h140l-11 12H-61z"/><rect x="-58" y="-15" width="108" height="16"/><path d="M-52-31v16M-20-31v16M12-31v16M44-31v16" stroke="${BOAT}" stroke-width="2"/><rect x="-60" y="-34" width="112" height="3.6" rx="1.8"/></g><g fill="${LAMP}">${windows}${lights}</g></g></g>`;
}

function shore(rand) {
  const edge = [];
  for (let x = -20; x <= W + 20; x += 80) edge.push([x, 584 - (x / W) * 8 + rand.range(-4, 4)]);
  let grass = '';
  for (let x = -6; x < W + 6; x += rand.range(3, 9)) {
    const y = 584 - (x / W) * 8;
    grass += `M${n(x)} ${n(y + 3)}l${n(rand.range(-5, 5))}-${n(rand.range(6, 17))}`;
  }
  let reeds = '';
  for (const x of [282, 290, 301, 566, 578, 742, 751, 1002, 1011]) {
    const top = 548 + rand.range(-8, 8);
    reeds += `<path d="M${x} 590V${n(top)}" stroke="${INK}" stroke-width="1.6"/><rect x="${x - 2.2}" y="${n(top - 12)}" width="4.4" height="13" rx="2.2" fill="${INK}"/>`;
  }
  // A bald cypress on the left, and one branch that comes in from the right.
  let leaves = '';
  for (let i = 0; i < 26; i++) {
    const x = rand.range(-30, 232);
    const y = rand.range(-12, 196) * (1 - Math.max(0, x - 60) / 290);
    leaves += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rand.range(26, 54))}" ry="${n(rand.range(11, 20))}" transform="rotate(${n(rand.range(4, 22))} ${n(x)} ${n(y)})"/>`;
  }
  let twigs = '';
  for (let i = 0; i < 10; i++) {
    const x = rand.range(986, 1104);
    const y = rand.range(414, 500);
    twigs += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rand.range(16, 30))}" ry="${n(rand.range(6, 10))}" transform="rotate(${n(rand.range(-26, -6))} ${n(x)} ${n(y)})"/>`;
  }
  return `<g fill="${INK}"><path d="${smooth(edge)}V${H}H-20z"/><path d="${grass}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>${reeds}
<path d="M30 ${H}c10-60 16-150 14-250S40 150 44 60h22c-2 100 4 210 10 310s14 190 34 250z"/><path d="M56 250c40-20 80-34 130-36M52 330c-20-16-40-24-66-26M58 170c30-18 62-26 104-24" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${leaves}
<path d="M${W + 10} 560c-30-30-52-70-110-96" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${twigs}
<g transform="translate(372 583)"><path d="M-34 4h70" stroke="#2C2052" stroke-width="5" stroke-linecap="round"/><path d="M-10 3v-12a6.5 6.5 0 0 1 13 0v12zM5 3v-10a6 6 0 0 1 12 0v10z"/><circle cx="-3" cy="-17" r="4.6"/><circle cx="10" cy="-14.5" r="4.2"/><path d="M26 3v-5a4 4 0 0 1 8 0v5zM33-4l4-4v6z"/></g>
<g transform="translate(640 580)"><circle cx="-13" r="9" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="13" r="9" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-13 0l9-14h13l4 14M-4-14l8 14M9-14l-2-5h5M-4-14l-2-4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5-18c2-10 8-14 14-15" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/><circle cx="12" cy="-37" r="4.2"/></g></g>`;
}

// The bonus animal. It walks on the near shore, and the last light is on its back.
const ARMADILLO = (x, y) =>
  `<g transform="translate(${x} ${y})"><path d="M-17-1c-9 2-14 6-17 9" fill="none" stroke="#5B4690" stroke-width="2.2" stroke-linecap="round"/><path d="M-11 6v5M-4 7v4M7 7v4M13 5v6" stroke="#4A3878" stroke-width="2.6" stroke-linecap="round"/><path d="M-18 5c0-12 9-18 19-18s17 6 17 14c4 1 9 4 13 9-6 1-12 0-16-2-4 1-8 2-13 2h-11c-5 0-9-1-9-5z" fill="#4A3878"/><path d="M18-1l3-7 2 7M14-3l1-7 3 6" fill="#4A3878" stroke="#4A3878" stroke-width="1" stroke-linejoin="round"/><path d="M-16 0c1-9 8-13 17-13s15 4 16 11" fill="none" stroke="#C792B4" stroke-width="1.4" stroke-linecap="round"/><path d="M-6-11v15M0-12.5v17M6-11.6v15.6" stroke="#6B55A0" stroke-width="1.1"/><circle cx="22.5" cy="2.5" r=".9" fill="#F3D9E6"/></g>`;

// ---- The picture ------------------------------------------------------------

export function findBats({ freezeAt = null, found = false } = {}) {
  const tl = createTimeline({ duration: found ? FOUND_LOOP : LOOP, freezeAt });
  const rand = seeded(31);
  const out = [];
  const tableA = flight(PATH_A, batScale);
  const tableB = flight(PATH_B, batScale);
  const tableC = flight(PATH_A, cursorScale);

  // ---- Sky -----------------------------------------------------------------
  out.push(`<rect width="${W}" height="${SHORE + 4}" fill="url(#dusk)"/>`);
  let stars = '';
  for (let i = 0; i < 78; i++) {
    const x = rand.range(0, W);
    const y = 10 + rand() ** 1.7 * 250;
    if (Math.hypot(x - MOON.x, y - MOON.y) < 46) continue;
    const blink = rand() < 0.4 ? ` class="tw t${i % 3}"` : '';
    stars += i % 6 === 0
      ? `<use${blink} href="#st" transform="translate(${n(x)} ${n(y)}) scale(${n2(rand.range(0.45, 1))})" opacity="${n2(1 - y / 330)}"/>`
      : `<circle${blink} cx="${n(x)}" cy="${n(y)}" r="${n2(rand.range(0.6, 1.5))}" opacity="${n2((1 - y / 300) * rand.range(0.5, 1))}"/>`;
  }
  out.push(`<g fill="#fff">${stars}</g>`);
  out.push(`<g transform="translate(${MOON.x} ${MOON.y})"><circle class="halo" r="50" fill="#FFF3D6" opacity=".1"/><circle r="30" fill="#FFF1D2"/><g fill="#E7C9B4" opacity=".6"><ellipse cx="-9" cy="-8" rx="7" ry="5.4"/><ellipse cx="9" cy="6" rx="9" ry="6.4"/><ellipse cx="-11" cy="13" rx="4" ry="3"/><circle cx="12" cy="-14" r="3"/></g></g>`);
  out.push(`<ellipse cx="300" cy="${SHORE}" rx="440" ry="190" fill="url(#sun)"/>`);
  for (const [x, y, rx, ry, fill, o] of [[240, 318, 190, 7, '#FFC9A0', 0.6], [700, 336, 230, 8, '#F2A0A6', 0.5], [520, 286, 150, 6, '#D184A6', 0.45], [930, 300, 170, 6, '#9A66A6', 0.5], [120, 262, 120, 5, '#B670A4', 0.4], [790, 250, 130, 5, '#7E559E', 0.45]]) {
    out.push(`<ellipse class="${x % 20 ? 'ca' : 'cb'}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}"/>`);
  }
  out.push(`<path d="${smooth([[-10, 372], [90, 358], [200, 368], [310, 354], [430, 372], [560, 384], [680, 396]])}V${SHORE + 2}H-10z" fill="#8A62AC" opacity=".75"/>`);

  // ---- City, far shore, water ------------------------------------------------
  out.push(city(rand));
  let bushes = '';
  for (let x = -10; x < W + 10; x += rand.range(14, 30)) bushes += `<ellipse cx="${n(x)}" cy="${SHORE - 1}" rx="${n(rand.range(9, 18))}" ry="${n(rand.range(4, 8))}"/>`;
  out.push(`<g fill="#2B1F52">${bushes}<rect y="${SHORE - 2}" width="${W}" height="8"/></g>`);
  out.push(`<rect y="${SHORE + 4}" width="${W}" height="${H - SHORE}" fill="url(#lake)"/>`);
  const streaks = [[], []];
  for (let i = 0; i < 96; i++) {
    const depth = rand() ** 1.5;
    const y = SHORE + 10 + depth * 200;
    const warm = rand() < 0.62;
    const x = warm ? 300 + rand.bell() * (240 + depth * 420) : rand.range(0, W);
    const len = (12 + depth * 86) * rand.range(0.5, 1.2);
    const thick = 1 + depth * 2.6;
    streaks[i % 2].push(`<rect x="${n(x - len / 2)}" y="${n(y)}" width="${n(len)}" height="${n(thick)}" rx="${n(thick / 2)}" fill="${warm ? '#FFE0B8' : '#3B2A6B'}" opacity="${n2(warm ? 0.5 - depth * 0.2 : 0.3)}"/>`);
  }
  out.push(`<g class="wv0">${streaks[0].join('')}</g><g class="wv1">${streaks[1].join('')}</g>`);

  // ---- Bridge, boats ---------------------------------------------------------
  out.push(bridge(rand));
  out.push(tourBoat(806, 522), kayak(118, 502, 0.9, false), kayak(612, 548, 1.15, true), paddler(520, 500, 0.85), paddler(964, 560, 1.1), kayak(246, 556, 1.2, false));

  // ---- The bats ---------------------------------------------------------------
  // Each group of bats makes the same flight. The groups start at different times.
  const frozen = freezeAt != null;
  const hold = (table, p, inner) => {
    const s = stateAt(table, ((p % 1) + 1) % 1);
    return `<g transform="translate(${n(s.x)} ${n(s.y)}) rotate(${n(s.turn)}) scale(${n2(s.scale)})"${s.opacity < 1 ? ` opacity="${n2(s.opacity)}"` : ''}>${inner}</g>`;
  };
  const fly = (cls, table, start, inner) =>
    frozen ? hold(table, (freezeAt + start) / FLIGHT, inner) : `<g class="${cls}" style="animation-delay:${n(-start)}s">${inner}</g>`;
  let bats = 0;
  // The wings move on the <use> element. It has no transform attribute, so CSS can set its transform.
  const oneBat = (x, y, turn, scale) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><use class="w${bats++ % 2 ? 'b' : 'a'}" href="#bt"/></g>`;

  const groups = [];
  const COUNT_A = 27;
  const COUNT_B = 11;
  const CURSOR_GROUP = Math.round(CURSOR_START * COUNT_A); // the group that starts at the same time as the cursor
  for (let k = 0; k < COUNT_A + COUNT_B; k++) {
    const onA = k < COUNT_A;
    const index = onA ? k : k - COUNT_A;
    const withCursor = k === CURSOR_GROUP;
    // The start is never less than 0. A group that waits for its start would show in the corner of the picture.
    const slot = (index + rand.range(-0.32, 0.32) + (onA ? 0 : 0.5)) / (onA ? COUNT_A : COUNT_B);
    const start = withCursor ? CURSOR_START * FLIGHT : (((slot % 1) + 1) % 1) * FLIGHT;
    let inner = '';
    const count = 7 + Math.floor(rand() * 3);
    for (let i = 0; i < count; i++) {
      const x = rand.range(-50, 50);
      const y = rand.bell() * 24;
      if (withCursor && Math.hypot(x, y) < 18) continue;
      inner += oneBat(Math.round(x), Math.round(y), Math.round(rand.range(-35, 35)), n(rand.range(0.55, 1.05)));
    }
    groups.push(fly(onA ? 'fa' : 'fb', onA ? tableA : tableB, start, inner));
  }
  // The cursor is on top of all the bats. Two bats stay near it.
  const flyer = `${oneBat(-16, 13, 8, 0.8)}${oneBat(2, -18, -6, 0.7)}${hiddenCursor({ x: 0, y: 0, scale: 0.9, turn: 120 })}`;
  groups.push(found ? hold(tableC, CURSOR_FOUND, flyer) : fly('fc', tableC, CURSOR_START * FLIGHT, flyer));
  out.push(`<g fill="${INK}">${groups.join('\n')}</g>`);

  // ---- Near shore ------------------------------------------------------------
  out.push(shore(rand), ARMADILLO(902, 586));

  // ---- Motion --------------------------------------------------------------
  tl.keyframes(flightCss('flyA', tableA));
  tl.keyframes(flightCss('flyB', tableB));
  if (!found) tl.keyframes(flightCss('flyC', tableC));
  tl.keyframes('@keyframes flap{50%{transform:scaleY(.42)}}');
  tl.keyframes('@keyframes twinkle{from{opacity:.15}}');
  tl.keyframes('@keyframes flash{0%,91%,100%{opacity:.5;transform:none}94%{opacity:1;transform:translateY(-.6px)}}');
  tl.keyframes('@keyframes drift{to{transform:translateX(26px)}}');
  tl.keyframes('@keyframes shimmer{to{transform:translateX(12px)}}');
  tl.keyframes('@keyframes bob{to{transform:translateY(1.6px)}}');
  tl.keyframes('@keyframes glow{from{transform:scale(.9)}to{transform:scale(1.12)}}');
  tl.extra('.fa', `flyA ${FLIGHT}s linear infinite`);
  tl.extra('.fb', `flyB ${FLIGHT}s linear infinite`);
  tl.extra('.fc', `flyC ${FLIGHT}s linear infinite`);
  tl.extra('.wa', 'flap .26s steps(1) infinite');
  tl.extra('.wb', 'flap .26s steps(1) -.13s infinite');
  [0, 1, 2].forEach((k) => {
    tl.extra(`.t${k}`, `twinkle ${n(2.2 + k * 0.7)}s ease-in-out ${n(-k * 0.9)}s infinite alternate`);
    tl.extra(`.f${k}`, `flash ${n(5.5 + k * 1.7)}s linear ${n(-k * 2.1)}s infinite`);
  });
  tl.extra('.ca', 'drift 26s ease-in-out infinite alternate');
  tl.extra('.cb', 'drift 34s ease-in-out -9s infinite alternate-reverse');
  tl.extra('.wv0', 'shimmer 5.5s ease-in-out infinite alternate');
  tl.extra('.wv1', 'shimmer 7s ease-in-out -2s infinite alternate-reverse');
  tl.extra('.bob', 'bob 2.8s ease-in-out infinite alternate');
  tl.extra('.halo', 'glow 6s ease-in-out infinite alternate');

  const shared = { defs: DEFS, body: out.join('\n'), tl };
  if (found) {
    const s = stateAt(tableC, CURSOR_FOUND);
    return closeup({
      ...shared,
      title: 'Found: the cursor with the bats',
      desc: 'A close view of the sky above the bridge. A ring goes around a white arrow that flies in the middle of the bats. A label with the name Josh comes out.',
      page: 3,
      spot: { x: s.x, y: s.y },
      zoom: 2.4,
      tag: [1, -1],
    });
  }
  wiggle(tl, 16);
  return picture({
    ...shared,
    title: 'Page 3: the bats',
    desc: 'Sunset in Austin. People stand on the bridge on Congress Avenue and watch a long stream of bats fly out from below it, in front of the city. A white cursor arrow flies with the bats.',
    theme: { id: 'violet crown', swatch: '#1B1436' },
    page: 3,
  });
}
