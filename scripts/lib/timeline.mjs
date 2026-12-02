// Helpers that write looping CSS keyframe timelines for SVG files.
// All times are in seconds on one shared loop, so every track stays in step.

const r3 = (value) => +value.toFixed(3);

/** A cubic-bezier easing that can also be solved in JavaScript. */
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  const Y = (t) => ((ay * t + by) * t + cy) * t;
  const solve = (fn, target) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 48; i++) {
      const mid = (lo + hi) / 2;
      if (fn(mid) < target) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  };
  const css = `cubic-bezier(${x1},${y1},${x2},${y2})`;
  return {
    css,
    /** Progress at a time fraction. */
    at: (x) => Y(solve(X, x)),
    /** Time fraction at which the progress reaches y. */
    inv: (y) => X(solve(Y, y)),
    toString: () => css,
  };
}

/** Frames for a value that holds, then changes. changes = [start, end, value, ease]. */
export function tween(first, changes) {
  const frames = [[0, first]];
  let current = first;
  for (const [t0, t1, value, ease] of changes) {
    const last = frames[frames.length - 1];
    if (Math.abs(last[0] - t0) < 1e-6) last[2] = ease;
    else frames.push([t0, current, ease]);
    frames.push([t1, value]);
    current = value;
  }
  return frames;
}

/** Frames for a value that jumps. changes = [time, value]. */
export function flip(first, changes) {
  const frames = [[0, first, 'step-end']];
  for (const [time, value] of changes) frames.push([time, value, 'step-end']);
  return frames;
}

/** Apply a formatter to the values of a frame list. */
export const format = (frames, fn) => frames.map(([t, v, e]) => [t, fn(v), e]);

/**
 * Collects tracks and writes the CSS.
 * freezeAt stops every loop track at one time. The build uses it to make still frames for checks.
 */
export function createTimeline({ duration, delay = 0, freezeAt = null }) {
  const rules = new Map();
  const blocks = [];
  let count = 0;
  const frozen = freezeAt != null;
  const pct = (t) => `${r3((t / duration) * 100)}%`;
  const rule = (selector) => {
    if (!rules.has(selector)) rules.set(selector, { base: [], anims: [] });
    return rules.get(selector);
  };

  return {
    duration,
    delay,
    frozen,

    /** Animate one CSS property of one selector on the shared loop. */
    track(selector, prop, frames, { base = true } = {}) {
      const list = frames.map((frame) => [...frame]).sort((a, b) => a[0] - b[0]);
      if (list[0][0] > 0) list.unshift([0, list[0][1]]);
      if (list[list.length - 1][0] < duration) list.push([duration, list[list.length - 1][1]]);
      const target = rule(selector);
      if (list.every((frame) => frame[1] === list[0][1])) {
        if (base) target.base.push(`${prop}:${list[0][1]}`);
        return null;
      }
      const name = `k${(count++).toString(36)}`;
      const body = list
        .map(([t, v, e]) => `${pct(t)}{${prop}:${v}${e ? `;animation-timing-function:${e}` : ''}}`)
        .join('');
      blocks.push(`@keyframes ${name}{${body}}`);
      if (base) target.base.push(`${prop}:${list[0][1]}`);
      target.anims.push(
        frozen
          ? `${name} ${duration}s linear ${r3(-freezeAt)}s infinite paused`
          : `${name} ${duration}s linear ${delay}s infinite`,
      );
      return name;
    },

    /** Add an animation that is not on the loop: an intro or an ambient pulse. Still frames skip it. */
    extra(selector, animation, { first = false } = {}) {
      if (frozen) return;
      const target = rule(selector);
      if (first) target.anims.unshift(animation); else target.anims.push(animation);
    },

    /** Add a static declaration. */
    set(selector, declaration) {
      rule(selector).base.push(declaration);
    },

    keyframes(text) {
      blocks.push(text);
    },

    css() {
      const out = [];
      for (const [selector, { base, anims }] of rules) {
        const body = [...base];
        if (anims.length) body.push(`animation:${anims.join(',')}`);
        if (body.length) out.push(`${selector}{${body.join(';')}}`);
      }
      return `${out.join('\n')}\n${blocks.join('\n')}`;
    },
  };
}
