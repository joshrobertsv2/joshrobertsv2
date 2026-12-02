// A constructed monoline alphabet for the wordmark. Only the letters in the name exist.
// Each letter is a set of strokes on one lattice, so a stroke can also become a row of dots
// and the dots of two strokes agree where the strokes meet.

export const CAP = 80; // cap height
const R = CAP / 4; // bowl radius
export const PERIOD = (Math.PI * R) / 3; // dot spacing: one third of a half bowl

const rad = (deg) => (deg * Math.PI) / 180;
const n2 = (value) => +value.toFixed(2);

function stroke() {
  let d = '';
  let length = 0;
  let px = 0;
  let py = 0;
  const api = {
    M(x, y) {
      d += `M${n2(x)} ${n2(y)}`;
      px = x;
      py = y;
      return api;
    },
    L(x, y) {
      d += `L${n2(x)} ${n2(y)}`;
      length += Math.hypot(x - px, y - py);
      px = x;
      py = y;
      return api;
    },
    // Arc around (ox, oy) from angle a0 to angle a1, in degrees.
    // A positive angle turns clockwise on the screen. The current point must be the start point.
    A(ox, oy, r, a0, a1) {
      const span = Math.abs(a1 - a0);
      const parts = span > 359 ? 2 : 1;
      for (let i = 1; i <= parts; i++) {
        const a = a0 + ((a1 - a0) * i) / parts;
        px = ox + r * Math.cos(rad(a));
        py = oy + r * Math.sin(rad(a));
        d += `A${n2(r)} ${n2(r)} 0 ${span / parts > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${n2(px)} ${n2(py)}`;
      }
      length += r * rad(span);
      return api;
    },
    Z() {
      d += 'Z';
      return api;
    },
    // dots = the number of gaps between dots along the stroke
    end(dots) {
      return { d, length, dots: dots ?? Math.max(1, Math.round(length / PERIOD)) };
    },
  };
  return api;
}

const stem = (x) => stroke().M(x, 0).L(x, CAP).end(4);
const bowl = (y) =>
  stroke()
    .M(0, y)
    .L(PERIOD, y)
    .A(PERIOD, y + R, R, -90, 90)
    .L(0, y + 2 * R)
    .end(5);

const GLYPHS = {
  J: { w: 36, strokes: [stroke().M(36, 0).L(36, 62).A(18, 62, 18, 0, 180).end()] },
  O: { w: 80, strokes: [stroke().M(40, 0).A(40, 40, 40, -90, 270).Z().end(12)] },
  S: {
    w: 40,
    strokes: [
      stroke()
        .M(20 + R * Math.cos(rad(-30)), 20 + R * Math.sin(rad(-30)))
        .A(20, 20, R, -30, -270)
        .A(20, 60, R, -90, 150)
        .end(8),
    ],
  },
  H: {
    w: 3 * PERIOD,
    strokes: [stem(0), stem(3 * PERIOD), stroke().M(0, 40).L(3 * PERIOD, 40).end(3)],
  },
  R: { w: 44, strokes: [stem(0), bowl(0), stroke().M(PERIOD, 40).L(44, 80).end(2)] },
  B: {
    w: PERIOD + R,
    strokes: [
      stem(0),
      bowl(0),
      stroke().M(PERIOD, 40).A(PERIOD, 60, R, -90, 90).L(0, 80).end(4),
    ],
  },
  E: {
    w: 2 * PERIOD,
    strokes: [
      stem(0),
      stroke().M(0, 0).L(2 * PERIOD, 0).end(2),
      stroke().M(0, 40).L(2 * PERIOD - 5, 40).end(2),
      stroke().M(0, 80).L(2 * PERIOD, 80).end(2),
    ],
  },
  T: { w: 50, strokes: [stroke().M(0, 0).L(50, 0).end(2), stroke().M(25, 0).L(25, CAP).end(4)] },
};

/** Place the letters on one line. gaps[i] is the space after letter i. */
export function layout(text, gaps) {
  let x = 0;
  const letters = [...text].map((ch, i) => {
    const glyph = GLYPHS[ch];
    if (!glyph) throw new Error(`No glyph for "${ch}"`);
    const letter = { ch, x, w: glyph.w, strokes: glyph.strokes };
    x += glyph.w + (gaps[i] ?? 0);
    return letter;
  });
  const last = letters[letters.length - 1];
  return { letters, width: last.x + last.w };
}
