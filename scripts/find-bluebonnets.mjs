// Page 1 of the story: the bluebonnets. Morning in the Hill Country.
// The cursor stands in the field and tries to look like a flower.

import { createTimeline } from './lib/timeline.mjs';
import { closeup, FOUND_LOOP, H, hiddenCursor, lerpTable, LOOP, mix, n, n2, picture, seeded, smooth, W, wiggle } from './lib/scene.mjs';

const SPOT = { x: 742, y: 487 }; // the middle of the hidden cursor

// The trail: [y, middle x, width]. It gets narrow as it goes away.
const TRAIL = [[352, 652, 8], [380, 630, 16], [410, 604, 30], [470, 578, 58], [540, 500, 98], [620, 446, 156], [660, 428, 184]];
const trailX = (y) => lerpTable(TRAIL.map(([a, b]) => [a, b]), y);
const trailW = (y) => lerpTable(TRAIL.map(([a, , c]) => [a, c]), y);
const fenceY = (x) => 406 - x * 0.012 + 3 * Math.sin(x / 170);

// Flower rows from far to near: [baseline y, scale, symbol, space between flowers]
const BANDS = [
  [446, 0.5, 'fa', 15],
  [463, 0.63, 'fa', 15],
  [484, 0.8, 'fb', 16],
  [510, 1.0, 'fb', 17],
  [542, 1.25, 'fc', 18],
  [582, 1.6, 'fc', 19],
  [630, 2.1, 'fd', 21],
];

const flower = (id, body, floret) => `<g id="${id}"><path d="M0 0V-16" stroke="#3F8F46" stroke-width="1.8" stroke-linecap="round"/><path d="M0-3c-5-1-8-4-9-7 4 0 7 2 9 7zm0 0c5-1 8-4 9-7-4 0-7 2-9 7z" fill="#4E9E55"/><path d="M0-34c3 2 5.5 6 6.5 10s1.5 8 .5 11c-2 2-12 2-14 0-1-3-.5-7 .5-11s3.5-8 6.5-10z" fill="${body}"/><g fill="${floret}"><circle cx="-3.2" cy="-17" r="2.6"/><circle cx="3.4" cy="-19" r="2.6"/><circle cx="-2.6" cy="-23.5" r="2.2"/><circle cx="2.8" cy="-25.5" r="2"/><circle cx="-1.2" cy="-28.6" r="1.6"/></g><ellipse cy="-32.4" rx="2.7" ry="3.3" fill="#F6F8FF"/></g>`;

const DEFS = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC2F2"/><stop offset=".6" stop-color="#C9E4F8"/><stop offset="1" stop-color="#FCE8C8"/></linearGradient>
<linearGradient id="mead" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="620"><stop offset="0" stop-color="#8CC480"/><stop offset="1" stop-color="#5FA35B"/></linearGradient>
<linearGradient id="carpet" gradientUnits="userSpaceOnUse" x1="0" y1="364" x2="0" y2="620"><stop offset="0" stop-color="#AEBEF5"/><stop offset=".34" stop-color="#7A93EE"/><stop offset="1" stop-color="#3250D8"/></linearGradient>
${flower('fa', '#6F8AEC', '#93A8F2')}
${flower('fb', '#4764E4', '#6C86EE')}
${flower('fc', '#3352DB', '#5774EA')}
${flower('fd', '#2742C2', '#4762DE')}
<g id="ip"><path d="M0 0V-16" stroke="#3F8F46" stroke-width="1.8" stroke-linecap="round"/><path d="M0-3c-5-1-8-4-9-7 4 0 7 2 9 7zm0 0c5-1 8-4 9-7-4 0-7 2-9 7z" fill="#4E9E55"/><path d="M0-33c2.5 3 5 7 5.5 11s0 7-1 9c-2 1.6-7 1.6-9 0-1-2-1.5-5-1-9s3-8 5.5-11z" fill="#E4532B"/><path d="M-2.4-16l.8-6M0-15v-9M2.4-16l-.8-6" stroke="#F9A163" stroke-width="1.2" stroke-linecap="round"/></g>`;

const cloud = (x, y, s, cls) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}" fill="#fff"><ellipse cy="6" rx="52" ry="15"/><circle cx="-24" cy="-4" r="17"/><circle cx="4" cy="-13" r="23"/><circle cx="31" cy="-3" r="16"/></g></g>`;

function ridge(points, fill, trees, rand) {
  const y = (x) => lerpTable(points, x);
  let out = `<path d="${smooth(points)}V${H}H0z" fill="${fill}"/>`;
  if (trees) {
    for (let x = rand.range(10, 50); x < W; x += rand.range(26, 96)) {
      out += `<ellipse cx="${n(x)}" cy="${n(y(x) + 1)}" rx="${n(rand.range(6, 14))}" ry="${n(rand.range(5, 9))}" fill="${trees}"/>`;
    }
  }
  return out;
}

function oak() {
  const rand = seeded(5);
  const blobs = [];
  for (let i = 0; i < 22; i++) {
    const a = rand.range(0, Math.PI * 2);
    const d = Math.sqrt(rand());
    blobs.push([Math.cos(a) * d * 128, Math.sin(a) * d * 62, rand.range(34, 56)]);
  }
  const layer = (fill, dx, dy, shrink, keep) =>
    blobs
      .filter(keep)
      .map(([x, y, r]) => `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="${n(r * shrink)}" fill="${fill}"/>`)
      .join('');
  return `<ellipse cx="190" cy="429" rx="158" ry="15" fill="#2D5FA8" opacity=".3"/>
<g transform="translate(262 352)"><g class="swing"><path d="M0 0V56" stroke="#8A6F4E" stroke-width="1.6"/><ellipse cy="65" rx="8" ry="10" fill="none" stroke="#2B2B33" stroke-width="4.5"/></g></g>
<g transform="translate(176 426)"><path d="M-21 0c7-22 9-46 5-74l-36-38 11-9 35 31 5-46h15l3 48 42-27 8 11-44 37c-2 26 2 46 9 67z" fill="#5B4634"/>
<g transform="translate(0 -150)">${layer('#2F6B41', 2, 9, 1, () => true)}${layer('#3F8350', 0, 0, 1, () => true)}${layer('#52A062', -9, -10, 0.62, ([, y]) => y < 14)}${layer('#69B573', -15, -17, 0.3, ([x, y]) => y < -8 && x < 60)}</g></g>`;
}

const windmill = () => {
  const blades = Array.from(
    { length: 14 },
    (_, i) => `<path d="M-2.2-9L-4.6-30H4.6L2.2-9z" transform="rotate(${n((i * 360) / 14)})" fill="${i % 2 ? '#E2DCCD' : '#F7F4EB'}"/>`,
  ).join('');
  return `<g transform="translate(905 352)"><path d="M-13 0v-10M13 0v-10" stroke="#6F6257" stroke-width="2"/><ellipse cy="-10" rx="18" ry="5" fill="#8CA2AF"/><rect x="-18" y="-34" width="36" height="24" fill="#9FB4C0"/><ellipse cy="-34" rx="18" ry="5" fill="#BECFD8"/></g>
<g transform="translate(858 352)"><path d="M-15 0L-3-112M15 0L3-112M-13-18H13M-10.5-44H10.5M-8-70H8M-5.5-92H5.5M-13-18L10.5-44M13-18L-10.5-44M-10.5-44L8-70M10.5-44L-8-70" fill="none" stroke="#6F6257" stroke-width="2" stroke-linecap="round"/>
<path d="M0-116H40" stroke="#6F6257" stroke-width="2"/><path d="M38-116l12-9v18z" fill="#C9553F"/>
<g transform="translate(0 -116)"><g class="mill">${blades}<circle r="31" fill="none" stroke="#CFC8B8" stroke-width="1.5"/><circle r="4.5" fill="#6F6257"/></g></g></g>`;
};

const BARN = `<g transform="translate(404 312)"><rect x="60" y="-24" width="13" height="42" fill="#DDD6C8"/><path d="M60-24a6.5 6.5 0 0 1 13 0z" fill="#B9B1A2"/><rect y="-8" width="54" height="26" fill="#C4553F"/><path d="M-3-8l8-12 22-9 22 9 8 12z" fill="#8D3F31"/><rect x="20" y="2" width="14" height="16" fill="#F3E9DA"/><path d="M20 2l14 16m0-16l-14 16" stroke="#C4553F" stroke-width="1.5"/></g>`;

const COW = `<g transform="translate(962 418)"><ellipse cx="-2" cy="1" rx="48" ry="5" fill="#2D5FA8" opacity=".28"/>
<g transform="translate(34 -32)"><g class="tail"><path d="M0 0c8 3 10 12 8 23" fill="none" stroke="#8E4E24" stroke-width="2.5" stroke-linecap="round"/><circle cx="8" cy="24" r="3" fill="#5E3317"/></g></g>
<path d="M-26-2v-14M-16-2v-14M18-2v-14M28-2v-14" stroke="#8E4E24" stroke-width="5" stroke-linecap="round"/>
<rect x="-34" y="-42" width="70" height="29" rx="13" fill="#B4652F"/><ellipse cx="8" cy="-32" rx="13" ry="8" fill="#F2E4CC"/><ellipse cx="-19" cy="-24" rx="8" ry="6" fill="#F2E4CC"/>
<g transform="translate(-41 -22)"><path d="M-8-13C-26-15-34-27-31-40M8-13C26-15 34-27 31-40" fill="none" stroke="#F6EEDC" stroke-width="3.6" stroke-linecap="round"/><path d="M-8-13l-7-3M8-13l7-3" stroke="#8E4E24" stroke-width="3.4" stroke-linecap="round"/><rect x="-9" y="-18" width="18" height="25" rx="8" fill="#B4652F"/><rect x="-6.5" y="-2" width="13" height="9.5" rx="4.7" fill="#F2E4CC"/><circle cx="-4" cy="-9" r="1.4" fill="#2B1A0E"/><circle cx="4" cy="-9" r="1.4" fill="#2B1A0E"/></g></g>`;

const egret = (x, y, flip) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M0 0v-8M3 0v-8" stroke="#3A3A3A" stroke-width="1"/><ellipse cx="2" cy="-11" rx="7" ry="4.5" fill="#fff"/><path d="M7-13c3-3 4-7 3-11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="-24.5" r="2.4" fill="#fff"/><path d="M12-25.2l6 1.2-6 1z" fill="#F2B233"/></g>`;

const HIKER = `<g transform="translate(570 472)"><ellipse cx="10" cy="1" rx="22" ry="3" fill="#B79F6A" opacity=".55"/>
<path d="M-3 0v-13M3 0v-13" stroke="#3D4A66" stroke-width="3.4" stroke-linecap="round"/><rect x="4" y="-28" width="7" height="13" rx="3" fill="#3F7D8C"/><rect x="-6.5" y="-29" width="13" height="18" rx="5" fill="#E2574C"/><circle cy="-34" r="5" fill="#E9B98F"/><path d="M-5-36.5a5 5 0 0 1 10 0z" fill="#E8C76C"/><path d="M-8.5-36.5h17" stroke="#D9B45B" stroke-width="2" stroke-linecap="round"/>
<g transform="translate(22 0)"><path d="M-6-3v3M6-3v3" stroke="#A8743A" stroke-width="2.2" stroke-linecap="round"/><rect x="-8" y="-10" width="16" height="7" rx="3.5" fill="#C98F4E"/><circle cx="9" cy="-11" r="3.6" fill="#C98F4E"/><path d="M-8-8l-5-5" stroke="#C98F4E" stroke-width="2" stroke-linecap="round"/><path d="M10.5-14l2-3" stroke="#A8743A" stroke-width="2" stroke-linecap="round"/></g></g>`;

// The bonus animal. Only its ears and eyes are above the flowers.
const rabbit = (x, y) =>
  `<g transform="translate(${x} ${y})"><ellipse cx="-4.5" cy="-49" rx="3.3" ry="12" transform="rotate(-11 -4.5 -49)" fill="#B89A78"/><ellipse cx="4.5" cy="-49" rx="3.3" ry="12" transform="rotate(11 4.5 -49)" fill="#B89A78"/><ellipse cx="-4.5" cy="-48" rx="1.5" ry="8.5" transform="rotate(-11 -4.5 -49)" fill="#E6B8A8"/><ellipse cx="4.5" cy="-48" rx="1.5" ry="8.5" transform="rotate(11 4.5 -49)" fill="#E6B8A8"/><ellipse cy="-30" rx="9" ry="9.5" fill="#B89A78"/><circle cx="-4" cy="-32" r="1.3" fill="#2B1A0E"/><circle cx="4" cy="-32" r="1.3" fill="#2B1A0E"/></g>`;

// Orange monarchs and small white butterflies. The white ones look a little like the cursor.
const butterfly = (x, y, k, white = false) => {
  const paint = white ? 'fill="#fff" stroke="#AEBBE6" stroke-width=".7"' : 'fill="#F08A24" stroke="#3A2A1A" stroke-width=".9"';
  const size = white ? ' transform="scale(.8)"' : '';
  return `<g transform="translate(${x} ${y})"><g class="bf b${k}"><g class="flap"><g${size} ${paint} stroke-linejoin="round"><path d="M0 0L-7-6-9.5 1-4 4.5z"/><path d="M0 0L7-6 9.5 1 4 4.5z"/></g></g></g></g>`;
};

export function findBluebonnets({ freezeAt = null, found = false } = {}) {
  const tl = createTimeline({ duration: found ? FOUND_LOOP : LOOP, freezeAt });
  const rand = seeded(11);
  const out = [];

  // ---- Sky -----------------------------------------------------------------
  out.push(`<rect width="${W}" height="${H}" fill="url(#sky)"/>`);
  out.push(`<g transform="translate(548 120)"><circle class="halo" r="112" fill="#FFF3C2" opacity=".22"/><circle r="74" fill="#FFF3C2" opacity=".36"/><circle r="42" fill="#FFF7D4"/></g>`);
  out.push(cloud(760, 78, 1.15, 'ca'), cloud(990, 150, 0.8, 'cb'), cloud(96, 70, 0.9, 'cb'), cloud(336, 112, 0.62, 'ca'));
  out.push(`<path d="M640 176l6 4 6-4M668 190l5 3.4 5-3.4M612 196l5 3.4 5-3.4" fill="none" stroke="#5D7896" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`);

  // ---- Hills ---------------------------------------------------------------
  out.push(ridge([[0, 292], [140, 262], [300, 286], [470, 250], [640, 281], [820, 244], [980, 270], [1100, 256]], '#B3CDE8', null, rand));
  out.push(ridge([[0, 322], [180, 300], [360, 326], [560, 296], [760, 322], [940, 292], [1100, 310]], '#9EC6B7', '#6FA389', rand));
  out.push(BARN);
  out.push(ridge([[0, 350], [220, 334], [480, 352], [700, 332], [900, 348], [1100, 336]], 'url(#mead)', null, rand));
  out.push(windmill());

  // ---- The field: a blue carpet with green in it ----------------------------
  const edge = [];
  for (let x = -20; x <= W + 20; x += 95) edge.push([x, 368 + rand.range(-5, 5)]);
  out.push(`<path d="${smooth(edge)}V${H}H-20z" fill="url(#carpet)"/>`);
  for (let i = 0; i < 26; i++) {
    const p = rand();
    const rx = (24 + rand() * 56) * (0.45 + p);
    out.push(`<ellipse cx="${n(rand.range(0, W))}" cy="${n(384 + p * 226)}" rx="${n(rx)}" ry="${n(rx * rand.range(0.1, 0.16))}" fill="${mix('#8CC281', '#5CA455', p)}" opacity=".9"/>`);
  }
  // Far rows: each dot is one flower with a white top.
  for (let k = 0; k < 9; k++) {
    const y = 358 + k * 9.5;
    const w = 2.4 + k * 0.55;
    const points = [];
    for (let x = -30; x <= W + 30; x += 110) points.push([x + rand.range(-20, 20), y + rand.range(-3, 3)]);
    const d = smooth(points);
    const dash = `stroke-linecap="round" stroke-dasharray="0 ${n(w * 2.3 + 1.5)}" stroke-dashoffset="${n(rand.range(0, 9))}"`;
    out.push(`<path d="${d}" fill="none" stroke="${mix('#C3D0F9', '#6D88EC', k / 8)}" stroke-width="${n(w)}" ${dash}/>`);
    out.push(`<path d="${d}" fill="none" stroke="#F6F8FF" stroke-width="${n(w * 0.5)}" ${dash} transform="translate(0 ${n(-w * 0.55)})"/>`);
  }

  // ---- Trail, fence, tree, cow --------------------------------------------
  const ys = [352, 366, 380, 410, 440, 470, 505, 540, 580, 620, 660];
  const left = ys.map((y) => [trailX(y) - trailW(y) / 2, y]);
  const right = ys.map((y) => [trailX(y) + trailW(y) / 2, y]).reverse();
  const trail = `${smooth(left)}${smooth(right).replace('M', 'L')}z`;
  out.push(`<path d="${trail}" fill="#6DAE62" stroke="#6DAE62" stroke-width="9" stroke-linejoin="round"/><path d="${trail}" fill="#EAD9B0"/>`);
  out.push(`<path d="${smooth([[640, 372], [612, 404], [590, 450], [552, 500], [500, 560], [470, 620]])}" fill="none" stroke="#D9C596" stroke-width="2" stroke-dasharray="2 14" stroke-linecap="round"/>`);

  const gate = trailX(404);
  let posts = '';
  for (let x = -6; x <= W + 10; x += 56) {
    if (Math.abs(x - gate) < 26) continue;
    posts += `<rect x="${n(x - 2.5)}" y="${n(fenceY(x) - 28)}" width="5" height="28" fill="#7B5E44"/>`;
  }
  for (const x of [gate - 23, gate + 23]) posts += `<rect x="${n(x - 3.5)}" y="${n(fenceY(x) - 35)}" width="7" height="35" fill="#6B5039"/>`;
  const wire = (x0, x1, dy) => {
    const points = [];
    for (let x = x0; x < x1; x += 56) points.push([x, fenceY(x) + dy]);
    points.push([x1, fenceY(x1) + dy]);
    return `<path d="${smooth(points)}" fill="none" stroke="#5E4937" stroke-width="1.2"/>`;
  };
  out.push(posts, wire(-10, gate - 23, -22), wire(-10, gate - 23, -10), wire(gate + 23, W + 10, -22), wire(gate + 23, W + 10, -10));
  out.push(`<g transform="translate(778 ${n(fenceY(778) - 28)})"><ellipse cx="0" cy="-5" rx="7" ry="4.6" fill="#8E9AA6"/><path d="M-6-5l-9 3" stroke="#6F7B87" stroke-width="2.4" stroke-linecap="round"/><circle cx="6" cy="-9" r="3.2" fill="#8E9AA6"/><path d="M8.6-9.6l4 .8-4 1z" fill="#3A3A3A"/></g>`);
  out.push(oak(), COW, egret(896, 420, false), egret(1024, 424, true));

  // ---- Flowers, from far to near -------------------------------------------
  BANDS.forEach(([baseY, s, id, gap], k) => {
    const items = [];
    for (let x = -24; x < W + 24; x += gap * s * rand.range(0.7, 1.3)) {
      const y = baseY + rand.range(-6, 6) * s;
      if (Math.abs(x - trailX(y)) < trailW(y) / 2 + 7 * s) continue;
      if (k === 3 && Math.abs(x - SPOT.x - 1) < 17) continue; // the flowers near the cursor are set by hand
      if (k === 2 && Math.abs(x - 572) < 34) continue; // room for the hiker
      const symbol = rand() < 0.07 ? 'ip' : id;
      items.push([y, `<use href="#${symbol}" transform="translate(${n(x)} ${n(y - baseY)}) rotate(${n(rand.range(-7, 7))}) scale(${n2(s * rand.range(0.9, 1.1))})"/>`]);
    }
    if (k === 2) out.push(HIKER);
    if (k === 3) {
      items.push([baseY - 5, hiddenCursor({ x: SPOT.x, y: SPOT.y - baseY, scale: 0.92, turn: -4 })]);
      // One flower stands in front of the cursor. Two more stand at its sides.
      items.push([baseY + 4, `<use href="#fb" transform="translate(${SPOT.x - 15} 4) rotate(-5)"/>`]);
      items.push([baseY + 6, `<use href="#fb" transform="translate(${SPOT.x + 3.5} 6) rotate(4)"/>`]);
      items.push([baseY + 2, `<use href="#fb" transform="translate(${SPOT.x + 20} 2) rotate(6) scale(.96)"/>`]);
    }
    if (k === 4) items.push([baseY - 4, rabbit(318, 0)]);
    items.sort((a, b) => a[0] - b[0]);
    out.push(`<g transform="translate(0 ${baseY})"><g class="sw s${k % 4}">${items.map((item) => item[1]).join('')}</g></g>`);
  });
  out.push(butterfly(548, 424, 0), butterfly(236, 478, 2));
  out.push(butterfly(668, 446, 1, true), butterfly(836, 498, 2, true), butterfly(414, 468, 0, true), butterfly(132, 452, 1, true), butterfly(972, 470, 0, true));

  // Large flowers in the two bottom corners make a frame.
  const corner = [];
  for (const x of [4, 52, 108, 170, 236, 884, 946, 1004, 1058, 1102]) {
    corner.push(`<use href="#fd" transform="translate(${x} ${n(rand.range(-10, 16))}) rotate(${n(rand.range(-8, 8))}) scale(${n2(rand.range(2.7, 3.3))})"/>`);
  }
  out.push(`<g transform="translate(0 676)"><g class="sw s1">${corner.join('')}</g></g>`);

  // ---- Motion --------------------------------------------------------------
  tl.keyframes('@keyframes glow{from{transform:scale(.94)}to{transform:scale(1.07)}}');
  tl.keyframes('@keyframes drift{to{transform:translateX(30px)}}');
  tl.keyframes('@keyframes spin{to{transform:rotate(360deg)}}');
  tl.keyframes('@keyframes swing{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}');
  tl.keyframes('@keyframes tail{from{transform:rotate(-9deg)}to{transform:rotate(13deg)}}');
  tl.keyframes('@keyframes sway{from{transform:skewX(-1.3deg)}to{transform:skewX(1.9deg)}}');
  tl.keyframes('@keyframes hover{to{transform:translate(20px,-13px)}}');
  tl.keyframes('@keyframes flap{to{transform:scaleX(.28)}}');
  tl.extra('.halo', 'glow 5s ease-in-out infinite alternate');
  tl.extra('.ca', 'drift 17s ease-in-out infinite alternate');
  tl.extra('.cb', 'drift 23s ease-in-out -6s infinite alternate');
  tl.extra('.mill', 'spin 11s linear infinite');
  tl.extra('.swing', 'swing 2.7s ease-in-out infinite alternate');
  tl.extra('.tail', 'tail 1.6s ease-in-out infinite alternate');
  [0, 1, 2, 3].forEach((k) => tl.extra(`.s${k}`, `sway 4.4s ease-in-out ${n(-k * 1.3)}s infinite alternate`));
  [0, 1, 2].forEach((k) => tl.extra(`.b${k}`, `hover ${5 + k}s ease-in-out ${-k * 2}s infinite alternate`));
  tl.extra('.flap', 'flap .3s ease-in-out infinite alternate');

  const shared = { defs: DEFS, body: out.join('\n'), tl };
  if (found) {
    return closeup({
      ...shared,
      title: 'Found: the cursor in the bluebonnets',
      desc: 'A close view of the field. A ring goes around a white arrow that stands between two bluebonnets. A label with the name Josh comes out.',
      page: 1,
      spot: SPOT,
      tag: [1, -1],
    });
  }
  wiggle(tl, 16);
  return picture({
    ...shared,
    title: 'Page 1: the bluebonnets',
    desc: 'Morning in the Texas Hill Country. A field of bluebonnets, an oak tree with a tire swing, a windmill, a longhorn cow and a trail. A white cursor arrow hides somewhere in the field.',
    theme: { id: 'bluebonnet', swatch: '#2E4BDB' },
    page: 1,
  });
}
