// Page 2 of the story: Barton Springs. A hot afternoon, seen from above.
// The cursor floats in the pool, between the swimmers and the light on the water.

import { bezier, createTimeline, tween } from './lib/timeline.mjs';
import { closeup, cursorShadow, FOUND_LOOP, H, hiddenCursor, lerpTable, LOOP, n, n2, picture, seeded, smooth, W, wiggle } from './lib/scene.mjs';

const SPOT = { x: 648, y: 290 }; // the middle of the hidden cursor

// The pool is a long band. These give its middle line and its two edges.
const mid = (x) => 318 - 0.035 * (x - 550) + 14 * Math.sin((x - 100) / 260);
const half = (x) => 118 - 0.02 * x + 8 * Math.sin(x / 140 + 1);
const north = (x) => mid(x) - half(x);
const south = (x) => mid(x) + half(x);
const inPool = (x, y, margin) => y > north(x) + margin && y < south(x) - margin - 8;

const E_UI = bezier(0.2, 0, 0, 1);
const E_IN = bezier(0.4, 0, 1, 1);
const E_OUT = bezier(0.16, 1, 0.3, 1);
const E_SWIM = bezier(0.4, 0, 0.6, 1);

const SKIN = ['#F3CFA9', '#E5B58A', '#C98F5E', '#9B6A44', '#6F4A30', '#F7DCC0'];
const HAIR = ['#2B211B', '#4A3323', '#7A5230', '#C9A25A', '#1B1B1F', '#8E8E93', '#B5462F'];
const CAPS = ['#FFFFFF', '#FFD86B', '#FF5E3A', '#2E4BDB', '#F4F4F4'];
const SUITS = ['#FF5E3A', '#2E4BDB', '#FFD86B', '#1F2A44', '#E0569B', '#19A974', '#FFFFFF', '#7B4BD6'];
const TOWELS = [['#FF5E3A', '#FFD9CF'], ['#2E4BDB', '#C9D4FB'], ['#FFD86B', '#FFF6D2'], ['#FFFFFF', '#9FDCCB'], ['#E0569B', '#F9CFE3'], ['#19A974', '#C6F0DD'], ['#F4A340', '#FBE0B5'], ['#7B4BD6', '#DDD0F8']];
const WATER_SHADOW = 'fill="#0B5C68" opacity=".26"';
const GRASS_SHADOW = 'fill="#245E36" opacity=".28"';

// ---- Parts that repeat ------------------------------------------------------

function treeDef(id, rand) {
  const lumps = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + rand.range(-0.25, 0.25);
    return [Math.cos(a) * 28, Math.sin(a) * 28, rand.range(20, 28)];
  });
  const blob = (k) => `<circle r="${n(36 * k)}"/>${lumps.map(([x, y, r]) => `<circle cx="${n(x * k)}" cy="${n(y * k)}" r="${n(r * k)}"/>`).join('')}`;
  return `<g id="${id}s">${blob(1)}</g><g id="${id}"><g fill="#3C8748">${blob(1)}</g><g fill="#4C9A55" transform="translate(-5 -6)">${blob(0.74)}</g><g fill="#66B168" transform="translate(-11 -13)">${blob(0.4)}</g></g>`;
}

const wedges = (r) =>
  [0, 2, 4, 6]
    .map((i) => {
      const a0 = (i * Math.PI) / 4;
      const a1 = ((i + 1) * Math.PI) / 4;
      return `M0 0L${n(r * Math.cos(a0))} ${n(r * Math.sin(a0))}A${r} ${r} 0 0 1 ${n(r * Math.cos(a1))} ${n(r * Math.sin(a1))}z`;
    })
    .join('');

const DEFS = (rand) => `<linearGradient id="water" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#15808E"/><stop offset=".45" stop-color="#2AA6A5"/><stop offset=".8" stop-color="#55CBBB"/><stop offset="1" stop-color="#7ADBCC"/></linearGradient>
<path id="sp" d="M0-5C.6-1.6 1.6-.6 5 0 1.6.6.6 1.6 0 5-.6 1.6-1.6.6-5 0-1.6-.6-.6-1.6 0-5z" fill="#fff"/>
<g id="um"><circle r="15" fill="#fff"/><path d="${wedges(15)}" fill="currentColor"/><circle r="2.2" fill="#fff"/></g>
${treeDef('ta', rand)}${treeDef('tb', rand)}${treeDef('tc', rand)}`;

const umbrella = (x, y, color, s = 1) =>
  `<circle cx="${n(x + 6 * s)}" cy="${n(y + 8 * s)}" r="${n(15 * s)}" ${GRASS_SHADOW}/><use href="#um" color="${color}" transform="translate(${n(x)} ${n(y)}) rotate(${n((x * 7) % 45)}) scale(${s})"/>`;

// A person in the water who stays in one place. We see the head and the shoulders.
const treader = (x, y, turn, skin, head, k) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"><circle class="rp r${k % 3}" r="13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.3"/><path d="M-8 4l-6.5 5M8 4l6.5 5" stroke="${skin}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><ellipse cy="4.5" rx="9.5" ry="5.2" fill="${skin}" opacity=".5"/><circle r="5.2" fill="${head}"/></g>`;

// A person who floats on the back.
const floater = (x, y, turn, skin, suit, hair) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"><g transform="translate(4 6)" ${WATER_SHADOW}><ellipse rx="10" ry="5"/><circle cx="-13" r="4.8"/></g><path d="M-4-4l-8-9M-4 4l-8 9M9-2.5l12-5M9 2.5l12 5" stroke="${skin}" stroke-width="3.2" stroke-linecap="round"/><ellipse rx="10" ry="5.2" fill="${suit}"/><circle cx="-13" r="4.8" fill="${skin}"/><path d="M-17.8 0a4.8 4.8 0 0 1 4.8-4.8v9.6a4.8 4.8 0 0 1-4.8-4.8z" fill="${hair}"/></g>`;

// A swim ring. Some rings have a person in them.
const RING_SHADOW = '<circle cx="5" cy="7" r="11" fill="none" stroke="#0B5C68" stroke-opacity=".26" stroke-width="7"/>';
const ring = (x, y, color, person, k, shadow = true) =>
  `<g transform="translate(${n(x)} ${n(y)})"><g class="dr${k % 2}">${shadow ? RING_SHADOW : ''}<circle r="11" fill="none" stroke="${color}" stroke-width="7"/><path d="M-9.5-5.5A11 11 0 0 1 0-11" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2" stroke-linecap="round"/>${
    person ? `<g transform="rotate(${person.turn})"><path d="M3-2.5l13-3M3 2.5l13 3" stroke="${person.skin}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-1" rx="7" ry="4.6" fill="${person.suit}"/><circle cx="-10" r="4.6" fill="${person.head}"/></g>` : ''
  }</g></g>`;

// A towel on the grass. Most towels have a person on them.
function towel(x, y, turn, rand) {
  const [base, stripe] = rand.pick(TOWELS);
  const skin = rand.pick(SKIN);
  let person = '';
  const roll = rand();
  if (roll < 0.62) {
    person = `<rect x="-2" y="-3.4" width="13" height="6.8" rx="3.4" fill="${skin}"/><rect x="-10" y="-3.8" width="10" height="7.6" rx="3.6" fill="${rand.pick(SUITS)}"/><circle cx="-12.5" r="4" fill="${rand.pick(HAIR)}"/>`;
  } else if (roll < 0.84) {
    person = `<ellipse cx="-3" rx="6.5" ry="5" fill="${rand.pick(SUITS)}"/><circle cx="-4" r="4" fill="${rand.pick(HAIR)}"/><path d="M2-3l8-1M2 3l8 1" stroke="${skin}" stroke-width="3" stroke-linecap="round"/>`;
  }
  const bag = rand() < 0.4 ? `<rect x="17" y="${rand() < 0.5 ? -9 : 2}" width="8" height="7" rx="1.5" fill="${rand.pick(['#F7F4EC', '#3F7D8C', '#C94F4F', '#E8C76C'])}"/>` : '';
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"><rect x="-13" y="-5" width="32" height="17" rx="2" ${GRASS_SHADOW}/><rect x="-16" y="-8.5" width="32" height="17" rx="2" fill="${base}"/><path d="M-16-3.5h32M-16 3.5h32" stroke="${stripe}" stroke-width="2.4"/>${bag}${person}</g>`;
}

// A person who stands. We see the head and the shoulders from above.
const stander = (x, y, turn, skin, top, head) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"><ellipse cx="3.5" cy="4.5" rx="7.5" ry="4.4" ${GRASS_SHADOW}/><ellipse rx="7.5" ry="4.4" fill="${top}"/><path d="M-7 0h-1.5M7 0h1.5" stroke="${skin}" stroke-width="3" stroke-linecap="round"/><circle r="4.4" fill="${head}"/></g>`;

const guard = (x, y) =>
  `<rect x="${n(x - 2)}" y="${n(y)}" width="13" height="13" rx="2" ${GRASS_SHADOW}/><rect x="${n(x - 6.5)}" y="${n(y - 6.5)}" width="13" height="13" rx="2" fill="#F7F4EC" stroke="#B9B2A2"/>${umbrella(x + 2, y - 3, '#FF5E3A', 0.9)}`;

const ladder = (x, y) =>
  `<path d="M${n(x - 4)} ${n(y - 7)}v14M${n(x + 4)} ${n(y - 7)}v14M${n(x - 4)} ${n(y + 1)}h8M${n(x - 4)} ${n(y + 5)}h8" fill="none" stroke="#C7CDD2" stroke-width="1.8" stroke-linecap="round"/>`;

// The bonus animal: the salamander that lives only in these springs.
const SALAMANDER = (x, y) =>
  `<g transform="translate(${x} ${y}) rotate(-24)"><ellipse rx="19" ry="9" fill="#CDEBDF" opacity=".75"/><path d="M-9 1c4-3 7 2 11-1" fill="none" stroke="#B98BC4" stroke-width="3.2" stroke-linecap="round"/><path d="M-9 1c-3 1-5 3-6.5 3" fill="none" stroke="#B98BC4" stroke-width="1.8" stroke-linecap="round"/><path d="M-5-1l-2-3M-4 2l-1 3M0 0l1-3.4M1 1.5l2 3" stroke="#B98BC4" stroke-width="1.2" stroke-linecap="round"/><circle cx="3.6" cy="-.2" r="2.5" fill="#B98BC4"/><path d="M4-2.4l1.4-2.2M5.4-1.6l2.4-1.4M4 2l1.4 2.2M5.4 1.2l2.4 1.4" stroke="#E86A8A" stroke-width="1" stroke-linecap="round"/><circle cx="4.6" cy="-1" r=".55" fill="#2B1A2E"/><circle cx="4.6" cy=".7" r=".55" fill="#2B1A2E"/></g>`;

const turtle = (x, y, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-5-4l-3-3M-5 4l-3 3M4-4l3-3M4 4l3 3" stroke="#6E9A52" stroke-width="2.4" stroke-linecap="round"/><circle cx="8" r="2.6" fill="#7BA85C"/><ellipse rx="7" ry="5.6" fill="#4E7F3F"/><path d="M-3 0h6M0-3v6" stroke="#6E9A52" stroke-width="1.1"/></g>`;

// ---- The picture ------------------------------------------------------------

export function findSprings({ freezeAt = null, found = false } = {}) {
  const tl = createTimeline({ duration: found ? FOUND_LOOP : LOOP, freezeAt });
  const rand = seeded(23);
  const defs = DEFS(seeded(4));
  const out = [];

  const xs = [];
  for (let x = -40; x <= W + 40; x += 40) xs.push(x);
  const northEdge = xs.map((x) => [x, north(x)]);
  const southEdge = xs.map((x) => [x, south(x) + 4 * Math.sin(x / 37) + 3 * Math.sin(x / 13)]);
  const pool = `${smooth(northEdge)}${smooth([...southEdge].reverse()).replace('M', 'L')}z`;

  // Things that are set by hand keep other things away.
  const placed = [];
  const free = (x, y, r) => placed.every(([px, py, pr]) => Math.hypot(px - x, py - y) > pr + r);
  const put = (x, y, r) => placed.push([x, y, r]);

  // ---- Grass ---------------------------------------------------------------
  out.push(`<rect width="${W}" height="${H}" fill="#86C56B"/>`);
  for (let i = 0; i < 46; i++) {
    out.push(`<ellipse cx="${n(rand.range(0, W))}" cy="${n(rand.range(0, H))}" rx="${n(rand.range(30, 90))}" ry="${n(rand.range(8, 22))}" fill="${rand() < 0.5 ? '#93CF78' : '#79BA60'}" opacity=".55"/>`);
  }
  const PATH = [[-10, 566], [240, 604], [520, 588], [800, 600], [1110, 548]];
  out.push(`<path d="${smooth(PATH)}" fill="none" stroke="#E6D7B0" stroke-width="17" stroke-linecap="round"/>`);
  out.push(`<path d="${smooth([[582, 96], [588, 150], [600, north(600) - 20]])}" fill="none" stroke="#E6D7B0" stroke-width="20" stroke-linecap="round"/>`);

  // ---- Trees: first decide where they are ----------------------------------
  const trees = [
    [84, 98, 1.5, 'ta'], [236, 150, 1.0, 'tb'], [716, 66, 1.35, 'tc'], [842, 124, 1.0, 'ta'], [968, 58, 1.45, 'tb'], [1068, 150, 1.05, 'tc'],
    [58, 584, 1.6, 'tb'], [258, 604, 1.2, 'tc'], [468, 556, 0.95, 'ta'], [650, 610, 1.45, 'tb'], [872, 592, 1.25, 'ta'], [1060, 556, 1.6, 'tc'], [176, 512, 0.9, 'tc'], [782, 506, 1.0, 'tb'],
  ];
  const underTree = (x, y, k = 0.8) => trees.some(([tx, ty, s]) => Math.hypot(tx - x, ty - y) < 58 * s * k);

  // ---- People on the grass --------------------------------------------------
  const grass = [];
  const spots = [];
  const clear = (x, y, r) => spots.every(([px, py, pr]) => Math.hypot(px - x, py - y) > pr + r) && !underTree(x, y);
  const onPath = (x, y) => Math.abs(y - lerpTable(PATH, x)) < 22;
  for (const [x, y, color, s] of [[120, 470, '#2E4BDB', 1], [352, 520, '#FFD86B', 1.1], [560, 500, '#E0569B', 1], [916, 498, '#FF5E3A', 1.1], [1010, 470, '#19A974', 0.95], [330, 150, '#FFD86B', 1], [890, 60, '#2E4BDB', 1]]) {
    grass.push([y, umbrella(x, y, color, s)]);
    spots.push([x, y, 26 * s]);
  }
  for (let tries = 0, count = 0; tries < 2500 && count < 46; tries++) {
    const x = rand.range(14, W - 14);
    const southSide = rand() < 0.8;
    const y = southSide ? rand.range(south(x) + 34, 606) : rand.range(64, north(x) - 54);
    if (!southSide && (y < 64 || (x > 300 && x < 780 && y < 128))) continue;
    if (!clear(x, y, 21) || onPath(x, y)) continue;
    spots.push([x, y, 21]);
    grass.push([y, towel(x, y, n(rand.range(-70, 70)), rand)]);
    count++;
  }
  for (let tries = 0, count = 0; tries < 600 && count < 16; tries++) {
    const x = rand.range(14, W - 14);
    const y = rand() < 0.7 ? rand.range(south(x) + 30, 600) : rand.range(70, north(x) - 50);
    if (!clear(x, y, 10) || (x > 300 && x < 780 && y < 128) || (y < 60 && (x < 210 || x > 1010))) continue;
    spots.push([x, y, 10]);
    grass.push([y, stander(x, y, n(rand.range(0, 360)), rand.pick(SKIN), rand.pick(SUITS), rand.pick(HAIR))]);
    count++;
  }
  grass.sort((a, b) => a[0] - b[0]);
  out.push(grass.map((item) => item[1]).join('\n'));

  // ---- Deck, ledge and water -------------------------------------------------
  out.push(`<path d="${smooth(southEdge)}" fill="none" stroke="#DDD5C0" stroke-width="26" stroke-linejoin="round"/>`);
  out.push(`<path d="${smooth(northEdge)}" fill="none" stroke="#EEE7D7" stroke-width="62"/>`);
  let joints = '';
  for (let x = 6; x < W; x += 34) joints += `M${x} ${n(north(x) - 30)}v29`;
  out.push(`<path d="${joints}" stroke="#D8CFBB" stroke-width="1"/>`);
  for (let i = 0; i < 9; i++) {
    const x = rand.range(30, W - 30);
    if (Math.abs(x - 470) < 40 || Math.abs(x - 600) < 30) continue;
    out.push(stander(x, north(x) - rand.range(10, 22), n(rand.range(0, 360)), rand.pick(SKIN), rand.pick(SUITS), rand.pick(HAIR)));
  }

  out.push(`<path d="${pool}" fill="url(#water)"/>`);
  const deep = [`<path d="${pool}" fill="none" stroke="#D4F7EC" stroke-opacity=".34" stroke-width="36"/>`];
  for (let i = 0; i < 16; i++) {
    const x = rand.range(0, W * 0.86);
    deep.push(`<ellipse cx="${n(x)}" cy="${n(mid(x) + rand.range(-60, 60))}" rx="${n(rand.range(30, 84))}" ry="${n(rand.range(9, 24))}" fill="#0C6B76" opacity=".24" transform="rotate(${n(rand.range(-12, 6))} ${n(x)} ${n(mid(x))})"/>`);
  }
  for (let i = 0; i < 13; i++) {
    const y0 = rand.range(-90, 90);
    const points = [];
    for (let x = -30; x <= W + 30; x += 90) points.push([x, mid(x) + y0 + rand.range(-9, 9)]);
    deep.push(`<path d="${smooth(points)}" fill="none" stroke="#DFFFF6" stroke-opacity=".2" stroke-width="${n(rand.range(1, 2.4))}"/>`);
  }
  out.push(`<g clip-path="url(#pool)">${deep.join('')}</g>`);
  out.push(`<path d="${pool}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`);

  // ---- In the water: things that are set by hand ------------------------------
  const BOARD_X = 470;
  const boardY = north(BOARD_X);
  const SPLASH = { x: BOARD_X, y: boardY + 74 };
  const LAP = { x0: 190, x1: 660, dy: 54 };
  put(SPOT.x + 6, SPOT.y + 8, 38);
  put(SPLASH.x, SPLASH.y, 34);
  put(BOARD_X, boardY + 24, 26);
  for (let x = LAP.x0 - 20; x <= LAP.x1 + 20; x += 28) put(x, mid(x) + LAP.dy, 17);
  const ROPE_X = 838;
  for (let y = north(ROPE_X); y < south(ROPE_X); y += 22) put(ROPE_X + (y - 300) * 0.06, y, 10);
  put(706, south(706) - 18, 22);
  put(968, south(968) - 24, 26);

  const water = [];
  // The rope with floats between the deep part and the shallow part.
  const rope = smooth([[ROPE_X - 6, north(ROPE_X) + 2], [ROPE_X + 2, mid(ROPE_X)], [ROPE_X + 8, south(ROPE_X) - 2]]);
  water.push(`<path d="${rope}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/><path d="${rope}" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="0 9"/><path d="${rope}" fill="none" stroke="#FF5E3A" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="0 45"/>`);
  // A rock with two turtles, and a rock with the salamander.
  water.push(`<ellipse cx="706" cy="${n(south(706) - 16)}" rx="24" ry="11" fill="#C9D8C2"/>${turtle(698, n(south(706) - 18), -20)}${turtle(716, n(south(706) - 13), 150)}`);
  water.push(SALAMANDER(968, n(south(968) - 24)));

  // Light on the water near the cursor, a white cap and a white ring: they look a little like it.
  const sparkle = (x, y, s, k) => `<use href="#sp" class="tw t${k % 3}" transform="translate(${n(x)} ${n(y)}) rotate(${n((x + y) % 40)}) scale(${n2(s)})"/>`;
  const near = [[-36, 20, 1.2], [-24, 34, 0.7], [30, -24, 1.3], [44, -12, 0.75], [46, 30, 1.1], [8, 44, 0.8], [-52, -30, 1.0], [-14, -40, 0.8], [70, 6, 0.9]];
  near.forEach(([dx, dy, s], k) => water.push(sparkle(SPOT.x + dx, SPOT.y + dy, s, k)));
  water.push(treader(SPOT.x - 66, SPOT.y + 2, 30, SKIN[1], '#FFFFFF', 1));
  put(SPOT.x - 66, SPOT.y + 2, 16);

  // ---- In the water: all the other people ------------------------------------
  const sample = (r, margin) => {
    for (let tries = 0; tries < 400; tries++) {
      const x = rand.range(12, W - 12);
      const y = rand.range(north(x) + margin, south(x) - margin - 8);
      if (inPool(x, y, margin) && free(x, y, r)) {
        put(x, y, r);
        return [x, y];
      }
    }
    return null;
  };
  const RINGS = ['#FF5E3A', '#FFD86B', '#E0569B', '#2E4BDB', '#FFFFFF', '#19A974', '#FF5E3A', '#FFD86B', '#7B4BD6'];
  RINGS.forEach((color, k) => {
    const at = sample(21, 20);
    if (!at) return;
    const person = k % 3 === 2 ? null : { turn: n(rand.range(0, 360)), skin: rand.pick(SKIN), suit: rand.pick(SUITS), head: rand.pick(HAIR) };
    water.push(ring(at[0], at[1], color, person, k));
  });
  for (let k = 0; k < 5; k++) {
    const at = sample(20, 22);
    if (at) water.push(floater(at[0], at[1], n(rand.range(0, 360)), rand.pick(SKIN), rand.pick(SUITS), rand.pick(HAIR)));
  }
  for (let k = 0; k < 24; k++) {
    const at = sample(15, 14);
    if (at) water.push(treader(at[0], at[1], n(rand.range(0, 360)), rand.pick(SKIN), rand() < 0.3 ? rand.pick(CAPS) : rand.pick(HAIR), k));
  }
  for (let c = 0; c < 15; c++) {
    const cx = rand.range(20, W - 20);
    const cy = mid(cx) + rand.range(-80, 80);
    const count = 2 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const x = cx + rand.range(-26, 26);
      const y = cy + rand.range(-18, 18);
      if (inPool(x, y, 8) && free(x, y, 4)) water.push(sparkle(x, y, rand.range(0.55, 1.35), c + i));
    }
  }

  // The swimmer who swims the length of the pool and comes back.
  const lapTurn = (Math.atan2(mid(LAP.x1) - mid(LAP.x0), LAP.x1 - LAP.x0) * 180) / Math.PI;
  water.push(`<g transform="translate(${LAP.x0} ${n(mid(LAP.x0) + LAP.dy)}) rotate(${n(lapTurn)})"><g class="lap"><g class="lapf"><path d="M-18-5l-11-4M-18 5l-11 4" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/><circle cx="-24" cy="-1" r="1.6" fill="#fff"/><circle cx="-21" cy="3" r="1.3" fill="#fff"/><ellipse cx="-13" rx="8" ry="3.4" fill="${SKIN[2]}" opacity=".55"/><ellipse cx="-2" rx="9" ry="5" fill="#1F2A44"/><path class="armA" d="M4-4l13-3M-3 5l-9 3" stroke="${SKIN[2]}" stroke-width="3" stroke-linecap="round"/><path class="armB" d="M4 4l13 3M-3-5l-9-3" stroke="${SKIN[2]}" stroke-width="3" stroke-linecap="round" opacity="0"/><circle cx="8" r="4.6" fill="#FFD86B"/></g></g></g>`);

  // The cursor floats with a white ring. The ring is on top of its tail, so only the point shows.
  const RING = { x: SPOT.x + 13, y: SPOT.y + 15 };
  water.push(`<g transform="translate(${RING.x} ${RING.y})"><g class="dr1">${RING_SHADOW}</g></g>`);
  water.push(`<g class="dr1">${cursorShadow({ x: SPOT.x + 4, y: SPOT.y + 6, scale: 0.85, turn: -6, fill: '#0B5C68', opacity: 0.26 })}${hiddenCursor({ x: SPOT.x, y: SPOT.y, scale: 0.85, turn: -6 })}</g>`);
  water.push(ring(RING.x, RING.y, '#FFFFFF', null, 1, false));
  out.push(water.join('\n'));

  // ---- The board and the person who jumps -----------------------------------
  out.push(`<g transform="translate(${SPLASH.x} ${n(SPLASH.y)})"><circle class="sr0" r="17" fill="none" stroke="#fff" stroke-width="2.4"/><circle class="sr1" r="27" fill="none" stroke="#fff" stroke-width="1.8"/><g class="dh"><circle r="13" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/><ellipse cy="4.5" rx="9.5" ry="5.2" fill="${SKIN[3]}" opacity=".5"/><circle r="5.2" fill="#2B211B"/></g></g>`);
  out.push(`<g transform="translate(${BOARD_X} ${n(boardY)})"><rect x="-1" y="2" width="10" height="46" rx="2" ${WATER_SHADOW}/><rect x="-10" y="-25" width="20" height="17" rx="2" fill="#B9B2A2"/><rect x="-5" y="-23" width="10" height="66" rx="2" fill="#F7F4EC"/><path d="M0-21v62" stroke="#2E4BDB" stroke-width="2.4"/><g transform="translate(0 36)"><g class="dv"><ellipse rx="7.5" ry="4.4" fill="#FF5E3A"/><path d="M-7 0h-1.5M7 0h1.5" stroke="${SKIN[3]}" stroke-width="3" stroke-linecap="round"/><circle r="4.4" fill="#2B211B"/></g></g></g>`);

  out.push(guard(300, north(300) - 15), guard(760, north(760) - 15), guard(568, south(568) + 13));
  out.push(ladder(180, north(180) + 3), ladder(650, north(650) + 3), ladder(310, south(310) - 4), ladder(900, south(900) - 6));

  // ---- The bathhouse and the trees ------------------------------------------
  out.push(`<g transform="translate(330 30)"><g ${GRASS_SHADOW}><rect x="8" y="10" width="216" height="48" rx="5"/><circle cx="262" cy="35" r="38"/><rect x="298" y="16" width="128" height="38" rx="5"/></g><rect width="216" height="48" rx="5" fill="#DAD2C2"/><path d="M4 24h208" stroke="#C4BBA7" stroke-width="2"/><rect x="290" y="6" width="128" height="38" rx="5" fill="#DAD2C2"/><path d="M294 25h120" stroke="#C4BBA7" stroke-width="2"/><circle cx="254" cy="25" r="38" fill="#CFC6B3" stroke="#BDB39E" stroke-width="2"/><circle cx="254" cy="25" r="15" fill="#86C56B" stroke="#BDB39E" stroke-width="2"/></g>`);
  out.push(trees.map(([x, y, s, id]) => `<use href="#${id}s" transform="translate(${n(x + 12 * s)} ${n(y + 15 * s)}) scale(${s})" ${GRASS_SHADOW}/>`).join(''));
  out.push(trees.map(([x, y, s, id]) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`).join(''));

  // ---- Motion --------------------------------------------------------------
  tl.keyframes('@keyframes ripple{from{transform:scale(.55);opacity:.8}to{transform:scale(1.45);opacity:0}}');
  tl.keyframes('@keyframes twinkle{from{opacity:.12}}');
  tl.keyframes('@keyframes bob{to{transform:translate(5px,3px)}}');
  tl.keyframes('@keyframes armA{50%{opacity:0}}');
  tl.keyframes('@keyframes armB{50%{opacity:1}}');
  [0, 1, 2].forEach((k) => {
    tl.extra(`.r${k}`, `ripple 3s ease-out ${-k}s infinite`);
    tl.extra(`.t${k}`, `twinkle ${n(1.7 + k * 0.5)}s ease-in-out ${n(-k * 0.8)}s infinite alternate`);
  });
  tl.extra('.dr0', 'bob 6s ease-in-out infinite alternate');
  tl.extra('.dr1', 'bob 7.5s ease-in-out -3s infinite alternate-reverse');
  tl.extra('.armA', 'armA .9s steps(1) infinite');
  tl.extra('.armB', 'armB .9s steps(1) infinite');

  const shared = { defs: `<clipPath id="pool"><path d="${pool}"/></clipPath>\n${defs}`, body: out.join('\n'), tl };
  if (found) {
    tl.set('.sr0,.sr1,.dh', 'opacity:0');
    return closeup({
      ...shared,
      title: 'Found: the cursor in Barton Springs',
      desc: 'A close view of the pool from above. A ring goes around a white arrow that floats between the swimmers. A label with the name Josh comes out.',
      page: 2,
      spot: SPOT,
      tag: [1, -1],
    });
  }

  // One loop: a person jumps from the board, comes up, and a new person walks out.
  const px = (x, y, s) => `translate(0px,${y}px) scale(${s})`;
  tl.track('.dv', 'transform', [
    [0, px(0, 0, 1)], [4.9, px(0, 0, 1), E_UI], [5.1, px(0, 2, 1.12), E_UI], [5.3, px(0, 0, 1), E_UI], [5.5, px(0, 3, 1.16), E_IN],
    [5.95, px(0, 38, 0.5), 'step-end'], [6.4, px(0, -52, 1)], [17.2, px(0, -52, 1), E_UI], [18.6, px(0, 0, 1)],
  ]);
  tl.track('.dv', 'opacity', tween(1, [[5.9, 5.96, 0], [17.1, 17.4, 1]]));
  [0, 1].forEach((k) => {
    const at = 5.95 + k * 0.16;
    tl.track(`.sr${k}`, 'transform', [[0, 'scale(.2)', 'step-end'], [at, 'scale(.2)', E_OUT], [at + 0.8, 'scale(1.15)', 'step-end']]);
    tl.track(`.sr${k}`, 'opacity', [[0, 0, 'step-end'], [at, 0.95, E_OUT], [at + 0.8, 0]]);
  });
  tl.track('.dh', 'opacity', tween(0, [[6.7, 7.0, 1], [15.6, 16.2, 0]]));
  const span = LAP.x1 - LAP.x0;
  tl.track('.lap', 'transform', [[0, 'translateX(0px)'], [0.5, 'translateX(0px)', E_SWIM], [9.5, `translateX(${span}px)`], [10.5, `translateX(${span}px)`, E_SWIM], [19.5, 'translateX(0px)']]);
  tl.track('.lapf', 'transform', [[0, 'scaleX(1)', 'step-end'], [10, 'scaleX(-1)', 'step-end']]);
  wiggle(tl, 16);

  return picture({
    ...shared,
    title: 'Page 2: Barton Springs',
    desc: 'A hot afternoon at Barton Springs pool in Austin, seen from above. People swim, float in rings and lie on towels on the grass. A white cursor arrow hides somewhere in the water.',
    theme: { id: 'barton springs', swatch: '#BDEFE2' },
    page: 2,
  });
}
