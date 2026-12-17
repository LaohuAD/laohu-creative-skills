// cinema-kit.js — zero-dependency deterministic cinema optics, physics & transition ES module.
// Strictly pure & time-driven: no unseeded RNG, no wall-clock timers, no frame-to-frame hidden state.
// Designed for window.render(t) across Canvas 2D and optional WebGL2 post-processing.

export const CINEMA_KIT_VERSION = '1.0.0';
export const TAU = Math.PI * 2;

// ───────────────────────────── scalar math & time ─────────────────────────────

export const clamp = (x, min = 0, max = 1) => (x < min ? min : x > max ? max : x);
export const clamp01 = x => clamp(x, 0, 1);
export const lerp = (a, b, u) => a + (b - a) * u;

export function invLerp(a, b, x) {
  const span = b - a;
  if (!Number.isFinite(span) || Math.abs(span) < 1e-12) return x >= b ? 1 : 0;
  return (x - a) / span;
}

export function remap(x, a, b, c, d, easeFn = null) {
  const u = clamp01(invLerp(a, b, x));
  return lerp(c, d, easeFn ? easeFn(u) : u);
}

/**
 * Hermite smoothstep.
 * - 3-arg GLSL form: smoothstep(edge0, edge1, x)
 * - 1-arg normalized form: smoothstep(x) equivalent to smoothstep(0, 1, x)
 */
export function smoothstep(edge0, edge1, x) {
  const u = edge1 === undefined
    ? clamp01(edge0)
    : clamp01(invLerp(edge0, edge1, x));
  return u * u * (3 - 2 * u);
}

/** 0 -> 1 clamped progress of t through [start, end]. */
export function seg(t, start, end) {
  const d = end - start;
  return d > 0 && Number.isFinite(d) ? clamp01((t - start) / d) : (t >= start ? 1 : 0);
}
export const segProgress = seg;

/** Quantize time for stepped / cel / line-boil cadence (default 12 fps). */
export const stepped = (t, fps = 12) => Math.floor(t * fps + 1e-6) / fps;

/** Start-time offset for item i of n spread across span seconds. */
export function stagger(i, n, span, { from = 'start' } = {}) {
  if (n <= 1) return 0;
  const k = from === 'center'
    ? Math.abs(i - (n - 1) / 2) / ((n - 1) / 2)
    : from === 'end'
      ? (n - 1 - i) / (n - 1)
      : i / (n - 1);
  return k * span;
}

// ───────────────────────────── easing & cubic-bezier ─────────────────────────────

export const easeLinear = x => clamp01(x);
export const easeInQuad = x => { const u = clamp01(x); return u * u; };
export const easeOutQuad = x => { const u = clamp01(x); return 1 - (1 - u) * (1 - u); };
export const easeInCubic = x => { const u = clamp01(x); return u * u * u; };
export const easeOutCubic = x => { const u = clamp01(x); return 1 - (1 - u) ** 3; };
export const easeInOutCubic = x => {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
};
export const easeOutQuart = x => { const u = clamp01(x); return 1 - (1 - u) ** 4; };
export const easeInOutQuart = x => {
  const u = clamp01(x);
  return u < 0.5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2;
};
export const easeOutQuint = x => { const u = clamp01(x); return 1 - (1 - u) ** 5; };
export const easeInOutQuint = x => {
  const u = clamp01(x);
  return u < 0.5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2;
};
export const easeInExpo = x => { const u = clamp01(x); return u <= 0 ? 0 : 2 ** (10 * u - 10); };
export const easeOutExpo = x => { const u = clamp01(x); return u >= 1 ? 1 : 1 - 2 ** (-10 * u); };
export const easeInOutExpo = x => {
  const u = clamp01(x);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return u < 0.5 ? (2 ** (20 * u - 10)) / 2 : (2 - 2 ** (-20 * u + 10)) / 2;
};
export const easeInOutSine = x => -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
export const easeOutBack = (x, s = 1.70158) => {
  const u = clamp01(x);
  return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2;
};
export const easeInBack = (x, s = 1.70158) => {
  const u = clamp01(x);
  return (s + 1) * u ** 3 - s * u ** 2;
};

/** CSS cubic-bezier(x1, y1, x2, y2) with Newton-Raphson + bisection fallback. */
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = u => ((ax * u + bx) * u + cx) * u;
  const sampleY = u => ((ay * u + by) * u + cy) * u;
  const sampleDX = u => (3 * ax * u + 2 * bx) * u + cx;

  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-7) return sampleY(u);
      const d = sampleDX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0;
    let hi = 1;
    u = clamp01(u);
    for (let i = 0; i < 14; i++) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-7) break;
      if (err < 0) lo = u;
      else hi = u;
      u = (lo + hi) * 0.5;
    }
    return sampleY(u);
  };
}

export const snap = bezier(0.7, 0, 0.2, 1);    // decisive start, long glide
export const glide = bezier(0.16, 1, 0.3, 1);  // smooth arrival & settle
export const whip = bezier(0.85, 0, 0.15, 1);  // high-energy smash / whip-pan

export const ease = Object.freeze({
  linear: easeLinear,
  inQuad: easeInQuad,
  outQuad: easeOutQuad,
  inCubic: easeInCubic,
  outCubic: easeOutCubic,
  inOutCubic: easeInOutCubic,
  outQuart: easeOutQuart,
  inOutQuart: easeInOutQuart,
  outQuint: easeOutQuint,
  inOutQuint: easeInOutQuint,
  inExpo: easeInExpo,
  outExpo: easeOutExpo,
  inOutExpo: easeInOutExpo,
  inOutSine: easeInOutSine,
  outBack: easeOutBack,
  inBack: easeInBack,
  snap,
  glide,
  whip,
});

/** 0 -> 1 -> 0 smooth window over [start, end]. */
export function win(t, start, end, inDur = 0.25, outDur = 0.25, easeIn = easeOutCubic, easeOut = easeInCubic) {
  return Math.min(
    easeIn(seg(t, start, start + inDur)),
    1 - easeOut(seg(t, end - outDur, end)),
  );
}

// ───────────────────────────── canonical physics & cue primitives ─────────────────────────────

function resolveSpringParams(opts = {}) {
  const mass = Math.max(1e-6, opts.mass ?? 1);
  let omega;
  if (Number.isFinite(opts.omega)) {
    omega = Math.max(1e-4, opts.omega);
  } else if (Number.isFinite(opts.stiffness)) {
    omega = Math.sqrt(Math.max(1e-4, opts.stiffness) / mass);
  } else if (Number.isFinite(opts.freq)) {
    omega = TAU * Math.max(1e-4, opts.freq);
  } else {
    omega = TAU * 2.4; // ~15.08 rad/s crisp cinema default
  }

  let zeta;
  if (Number.isFinite(opts.zeta)) {
    zeta = Math.max(0.01, opts.zeta);
  } else if (Number.isFinite(opts.damp)) {
    zeta = Math.max(0.01, opts.damp);
  } else if (Number.isFinite(opts.damping)) {
    zeta = Math.max(0.01, opts.damping / (2 * mass * omega));
  } else {
    zeta = 0.72; // classic underdamped overshoot (~4% peak)
  }

  return { omega, zeta };
}

/**
 * Closed-form analytical spring step response (0 -> 1) at elapsed seconds t.
 * Unified signature: spring(t, { stiffness, damping, mass, zeta, omega, freq, damp }).
 * Default is classic underdamped zeta = 0.72, freq = 2.4 Hz (omega ≈ 15.08 rad/s).
 */
export function spring(t, opts = {}) {
  if (!(t > 0)) return 0;
  const { omega: w, zeta: z } = resolveSpringParams(opts);
  const env = Math.exp(-z * w * t);
  if (env < 1e-7 && z <= 1) return 1;
  if (Math.abs(z - 1) < 1e-4) {
    return 1 - Math.exp(-w * t) * (1 + w * t);
  }
  if (z > 1) {
    const s = Math.sqrt(z * z - 1);
    const r1 = -w * (z - s);
    const r2 = -w * (z + s);
    const val = 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
    return Math.abs(1 - val) < 1e-7 ? 1 : val;
  }
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - env * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}

/**
 * Spring interpolation from `from` to `to` starting at `start` seconds.
 * Unified signature: springTo(t, start, from, to, opts).
 * Supports scalar numbers and equal-length numeric arrays.
 */
export function springTo(t, start, from, to, opts = {}) {
  const p = spring(t - start, opts);
  if (Array.isArray(from) && Array.isArray(to)) {
    const out = new Array(from.length);
    for (let i = 0; i < from.length; i++) out[i] = from[i] + (to[i] - from[i]) * p;
    return out;
  }
  return from + (to - from) * p;
}

/**
 * Continuous multi-keyframe spring retargeting:
 * keys may be [[t0, v0, opts?], ...] or [{ t, v, opts? }, ...].
 */
export function springTrack(t, keys, opts = {}) {
  if (!Array.isArray(keys) || keys.length === 0) return 0;
  const readKey = k => (Array.isArray(k) ? { t: k[0], v: k[1], opts: k[2] } : k);
  const first = readKey(keys[0]);
  const isArr = Array.isArray(first.v);
  let val = isArr ? first.v.slice() : first.v;
  let prev = first.v;
  for (let i = 1; i < keys.length; i++) {
    const cur = readKey(keys[i]);
    const p = spring(t - cur.t, cur.opts ? { ...opts, ...cur.opts } : opts);
    if (isArr) {
      for (let j = 0; j < val.length; j++) val[j] += (cur.v[j] - prev[j]) * p;
    } else {
      val += (cur.v - prev) * p;
    }
    prev = cur.v;
  }
  return val;
}

/**
 * Speech/beat-aligned reveal progress (0 -> 1).
 * Unified signature: revealOn(t, cueTime, lead = 0.14, dur = 0.42, easeFn = glide).
 * Starts at (cueTime - lead) so fast anticipation lands visually right on cueTime.
 */
export function revealOn(t, cueTime, lead = 0.14, dur = 0.42, easeFn = glide) {
  const start = cueTime - lead;
  const u = dur > 0 ? clamp01((t - start) / dur) : (t >= start ? 1 : 0);
  return typeof easeFn === 'function' ? easeFn(u) : u;
}

/** Keyframe tween: keys = [[t, value, easeFn?], ...]. Supports numbers and equal-length arrays. */
export function tween(t, keys, defaultEase = easeInOutCubic) {
  if (!keys.length) return 0;
  if (t <= keys[0][0]) return Array.isArray(keys[0][1]) ? keys[0][1].slice() : keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e1] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      const u = clamp01(invLerp(t0, t1, t));
      const k = (e1 || defaultEase)(u);
      return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], k)) : lerp(v0, v1, k);
    }
  }
  const last = keys[keys.length - 1][1];
  return Array.isArray(last) ? last.slice() : last;
}

/** Decaying impact pulse after hit timestamp(s). */
export function pulse(t, times, decay = 0.18, attack = 0.012) {
  const list = Array.isArray(times) ? times : [times];
  let sum = 0;
  for (let i = 0; i < list.length; i++) {
    const d = t - list[i];
    if (d >= -attack && d < decay * 7) {
      sum += d < 0 ? 1 + d / attack : Math.exp(-d / decay);
    }
  }
  return sum;
}

// ───────────────────────────── deterministic hash, PRNG & noise ─────────────────────────────

/** Stateless integer hash -> [0, 1). */
export function hash(n, seed = 0) {
  let h = Math.imul((n | 0) ^ Math.imul(seed | 0, 0x9E3779B1), 0x85EBCA6B);
  h ^= h >>> 13;
  h = Math.imul(h, 0xC2B2AE35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Stateless 2D integer hash -> [0, 1). */
export function hash2(ix, iy, seed = 0) {
  return hash(Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263), seed);
}

/** Seeded mulberry32 PRNG. Instantiate inside render(t) with a fixed seed. */
export function createRng(seed = 1) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export const rng = createRng;

const quinticFade = x => x * x * x * (x * (x * 6 - 15) + 10);

export function noise1(x, seed = 0) {
  const i = Math.floor(x);
  return lerp(hash(i, seed), hash(i + 1, seed), quinticFade(x - i));
}

export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = quinticFade(x - xi);
  const yf = quinticFade(y - yi);
  return lerp(
    lerp(hash2(xi, yi, seed), hash2(xi + 1, yi, seed), xf),
    lerp(hash2(xi, yi + 1, seed), hash2(xi + 1, yi + 1, seed), xf),
    yf,
  );
}

export function fbm(x, y, octaves = 4, seed = 0) {
  let total = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    total += amp * noise2(x * freq, y * freq, seed + i * 31);
    norm += amp;
    freq *= 2;
    amp *= 0.5;
  }
  return norm > 0 ? total / norm : 0;
}

/** Deterministic camera shake [dx, dy, rotRad] decaying after impact time(s). */
export function shake(t, times, amp = 12, decay = 0.25, seed = 1) {
  const env = pulse(t, times, decay, 0.001);
  const dx = (noise1(t * 28, seed) * 2 - 1) * amp * env;
  const dy = (noise1(t * 28, seed + 7) * 2 - 1) * amp * env;
  const rot = (noise1(t * 21, seed + 13) * 2 - 1) * 0.012 * env;
  return [dx, dy, rot];
}

// ───────────────────────────── OKLab perceptual color ─────────────────────────────

export function hexToRgb(color) {
  if (Array.isArray(color) && color.length >= 3) {
    return [clamp(Math.round(color[0]), 0, 255), clamp(Math.round(color[1]), 0, 255), clamp(Math.round(color[2]), 0, 255)];
  }
  if (color && typeof color === 'object' && 'r' in color) {
    return [clamp(Math.round(color.r), 0, 255), clamp(Math.round(color.g), 0, 255), clamp(Math.round(color.b), 0, 255)];
  }
  const str = String(color ?? '#000000').trim();
  const rgbMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/iu.exec(str);
  if (rgbMatch) {
    return [
      clamp(Math.round(Number(rgbMatch[1])), 0, 255),
      clamp(Math.round(Number(rgbMatch[2])), 0, 255),
      clamp(Math.round(Number(rgbMatch[3])), 0, 255),
    ];
  }
  let h = str.replace(/^#/u, '');
  if (h.length === 3 || h.length === 4) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (h.length < 6) return [0, 0, 0];
  return [
    parseInt(h.slice(0, 2), 16) || 0,
    parseInt(h.slice(2, 4), 16) || 0,
    parseInt(h.slice(4, 6), 16) || 0,
  ];
}

export function rgbToHex(r, g, b) {
  const to2 = v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return '#' + to2(r) + to2(g) + to2(b);
}

export function rgba(color, alpha = 1) {
  const [r, g, b] = hexToRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha)})`;
}

const srgbToLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const linearToSrgb = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * (Math.max(0, c) ** (1 / 2.4)) - 0.055);

function rgb01ToOklab([r0, g0, b0]) {
  const r = srgbToLinear(r0);
  const g = srgbToLinear(g0);
  const b = srgbToLinear(b0);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}

function oklabToRgb01([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
  return [
    clamp01(linearToSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    clamp01(linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    clamp01(linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)),
  ];
}

/**
 * Perceptually uniform OKLab mix between two colors (`#hex`, `rgb(...)`, or `[r,g,b]`).
 * Returns `#rrggbb` when alpha >= 1 (chainable across Canvas/CSS/Three.js), or `rgba(...)` when alpha < 1.
 */
export function oklabMix(hexA, hexB, u, alpha = 1) {
  const k = clamp01(u);
  const labA = rgb01ToOklab(hexToRgb(hexA).map(v => v / 255));
  const labB = rgb01ToOklab(hexToRgb(hexB).map(v => v / 255));
  const rgb = oklabToRgb01([
    lerp(labA[0], labB[0], k),
    lerp(labA[1], labB[1], k),
    lerp(labA[2], labB[2], k),
  ]).map(v => Math.round(v * 255));
  return alpha < 1 ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamp01(alpha)})` : rgbToHex(rgb[0], rgb[1], rgb[2]);
}

// ───────────────────────────── 3D perspective camera (pure & deterministic) ─────────────────────────────

const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * Orbit / perspective camera with focal length, roll, deterministic slowDrift(t), and project(x, y, z).
 * World convention: +x right, +y up, +z toward viewer (at yaw = 0, pitch = 0).
 */
export function createCamera3D(opts = {}) {
  const width = opts.width ?? opts.W ?? 1920;
  const height = opts.height ?? opts.H ?? 1080;
  const pitch = opts.pitch ?? 0;
  const yaw = opts.yaw ?? 0;
  const roll = opts.roll ?? 0;
  const dist = Math.max(1, opts.dist ?? 1400);
  const focal = opts.focal !== undefined
    ? opts.focal
    : (opts.fovDeg !== undefined
      ? (height * 0.5) / Math.tan(clamp(opts.fovDeg, 5, 165) * Math.PI / 360)
      : dist);
  const target = Array.isArray(opts.target) ? [opts.target[0] ?? 0, opts.target[1] ?? 0, opts.target[2] ?? 0] : [0, 0, 0];
  const cx = opts.cx ?? width * 0.5;
  const cy = opts.cy ?? height * 0.5;
  const near = Math.max(0.01, opts.near ?? 1);

  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const ct = Math.cos(yaw);
  const st = Math.sin(yaw);

  const pos = [
    target[0] + dist * cp * st,
    target[1] + dist * sp,
    target[2] + dist * cp * ct,
  ];
  const fwd = [-cp * st, -sp, -cp * ct];
  const baseRight = [ct, 0, -st];
  const baseUp = [
    baseRight[1] * fwd[2] - baseRight[2] * fwd[1],
    baseRight[2] * fwd[0] - baseRight[0] * fwd[2],
    baseRight[0] * fwd[1] - baseRight[1] * fwd[0],
  ];

  let right = baseRight;
  let up = baseUp;
  if (Math.abs(roll) > 1e-9) {
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    right = [
      baseRight[0] * cr + baseUp[0] * sr,
      baseRight[1] * cr + baseUp[1] * sr,
      baseRight[2] * cr + baseUp[2] * sr,
    ];
    up = [
      baseUp[0] * cr - baseRight[0] * sr,
      baseUp[1] * cr - baseRight[1] * sr,
      baseUp[2] * cr - baseRight[2] * sr,
    ];
  }

  function project(x, y, z) {
    let wx = x;
    let wy = y;
    let wz = z;
    if (Array.isArray(x)) {
      wx = x[0];
      wy = x[1];
      wz = x[2];
    }
    const rel = [wx - pos[0], wy - pos[1], wz - pos[2]];
    const depth = dot3(rel, fwd);
    const safeDepth = depth > near ? depth : near;
    const scale = focal / safeDepth;
    return {
      x: cx + dot3(rel, right) * scale,
      y: cy - dot3(rel, up) * scale,
      z: depth,
      depth,
      scale: depth > near ? scale : 0,
      visible: depth > near,
    };
  }

  function withState(overrides = {}) {
    return createCamera3D({
      width, height, pitch, yaw, roll, dist, focal, target, cx, cy, near,
      ...overrides,
    });
  }

  /**
   * Pure deterministic handheld / floating dolly drift snapshot at time t (seconds).
   * Returns a new camera instance without mutating this camera.
   */
  function slowDrift(t, driftOpts = {}) {
    const ampX = driftOpts.ampX ?? opts.driftAmpX ?? 18;
    const ampY = driftOpts.ampY ?? opts.driftAmpY ?? 10;
    const ampZ = driftOpts.ampZ ?? opts.driftAmpZ ?? 24;
    const yawAmp = driftOpts.yawAmp ?? opts.driftYaw ?? 0.028;
    const pitchAmp = driftOpts.pitchAmp ?? opts.driftPitch ?? 0.016;
    const rollAmp = driftOpts.rollAmp ?? opts.driftRoll ?? 0.004;
    const speed = driftOpts.speed ?? opts.driftSpeed ?? 0.35;
    const seed = driftOpts.seed ?? opts.seed ?? 7;

    const p1 = hash(1, seed) * TAU;
    const p2 = hash(2, seed) * TAU;
    const p3 = hash(3, seed) * TAU;
    const p4 = hash(4, seed) * TAU;
    const p5 = hash(5, seed) * TAU;
    const p6 = hash(6, seed) * TAU;
    const wt = t * speed;

    const wave = (f1, f2, phase) => 0.65 * Math.sin(wt * f1 + phase) + 0.35 * Math.cos(wt * f2 + phase * 1.7);
    return withState({
      target: [
        target[0] + ampX * wave(1.0, 1.618, p1),
        target[1] + ampY * wave(0.83, 1.414, p2),
        target[2] + ampZ * wave(0.67, 1.27, p3) * 0.25,
      ],
      dist: Math.max(near + 1, dist + ampZ * wave(0.55, 1.13, p3)),
      yaw: yaw + yawAmp * wave(0.74, 1.33, p4),
      pitch: pitch + pitchAmp * wave(0.61, 1.19, p5),
      roll: roll + rollAmp * wave(0.47, 0.93, p6),
    });
  }

  return Object.freeze({
    width, height, pitch, yaw, roll, dist, focal, target, cx, cy, near,
    pos, fwd, right, up,
    project,
    slowDrift,
    withState,
  });
}

/** Painter's-algorithm extruded axis-aligned boxes rendered via createCamera3D. */
export function drawCameraBoxes(ctx, cam, boxes) {
  const C = cam.pos;
  const sorted = boxes
    .filter(b => b.w > 0)
    .map(b => ({ b, distSq: (b.x - C[0]) ** 2 + ((b.y ?? 0) - C[1]) ** 2 + (b.z - C[2]) ** 2 }))
    .sort((a, b) => b.distSq - a.distSq);

  const drawQuad = (pts, color) => {
    const q = pts.map(p => cam.project(p[0], p[1], p[2]));
    if (q.some(p => !p.visible)) return;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(q[0].x, q[0].y);
    for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  for (const { b } of sorted) {
    const { x, z, w, d = w, h = 0, y = 0, color: c } = b;
    const x0 = x - w * 0.5;
    const x1 = x + w * 0.5;
    const z0 = z - d * 0.5;
    const z1 = z + d * 0.5;
    const y1 = y + h;
    if (h > 0.5) {
      if (C[2] > z1 && c.pz) drawQuad([[x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]], c.pz);
      if (C[2] < z0 && c.nz) drawQuad([[x0, y, z0], [x1, y, z0], [x1, y1, z0], [x0, y1, z0]], c.nz);
      if (C[0] > x1 && c.px) drawQuad([[x1, y, z0], [x1, y, z1], [x1, y1, z1], [x1, y1, z0]], c.px);
      if (C[0] < x0 && c.nx) drawQuad([[x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]], c.nx);
    }
    if (C[1] > y1 && c.top) drawQuad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c.top);
  }
}

// ───────────────────────────── 2D cinema lighting & optics ─────────────────────────────

/**
 * Dual-layer optical shadow: tight near AO contact shadow + wide soft diffuse cast shadow.
 * Always enforces positive Gaussian blur radii (never hard unblurred staircase blocks).
 *
 * `drawPathFn(ctx, pass)` may either:
 * - draw directly (fill/stroke/drawImage) when fillStyle/strokeStyle opts are omitted, OR
 * - trace a path when `opts.fillStyle` / `opts.strokeStyle` is supplied.
 */
export function drawDualShadow(ctx, drawPathFn, opts = {}) {
  const elev = Math.max(0.15, opts.elevation ?? 1);
  const hasAngle = Number.isFinite(opts.lightAngleDeg);
  const rad = hasAngle ? ((opts.lightAngleDeg + 180) * Math.PI) / 180 : null;

  const contactDist = opts.contactDist ?? 4 * elev;
  const castDist = opts.castDist ?? 26 * elev;
  const contactOffsetX = opts.contactOffsetX ?? (rad !== null ? Math.cos(rad) * contactDist : 2 * elev);
  const contactOffsetY = opts.contactOffsetY ?? (rad !== null ? Math.sin(rad) * contactDist : 4 * elev);
  const castOffsetX = opts.castOffsetX ?? (rad !== null ? Math.cos(rad) * castDist : 14 * elev);
  const castOffsetY = opts.castOffsetY ?? (rad !== null ? Math.sin(rad) * castDist : 24 * elev);

  // Enforce non-zero optical softness floor so unblurred hard step blocks cannot occur.
  const contactBlur = Math.max(1.5, opts.contactBlur ?? 6 * Math.sqrt(elev));
  const castBlur = Math.max(6, opts.castBlur ?? 34 * elev);

  const tint = opts.tint ?? '#080a0f';
  const contactColor = opts.contactColor ?? rgba(tint, opts.contactAlpha ?? 0.42);
  const castColor = opts.castColor ?? rgba(tint, opts.castAlpha ?? 0.22);
  const drawSubject = opts.drawSubject !== false;
  const autoPaint = opts.fillStyle !== undefined || opts.strokeStyle !== undefined;

  const invoke = pass => {
    if (autoPaint) {
      ctx.beginPath();
      drawPathFn(ctx, pass);
      if (opts.fillStyle !== undefined) {
        ctx.fillStyle = opts.fillStyle;
        ctx.fill();
      }
      if (opts.strokeStyle !== undefined) {
        ctx.strokeStyle = opts.strokeStyle;
        if (opts.lineWidth !== undefined) ctx.lineWidth = opts.lineWidth;
        ctx.stroke();
      }
    } else {
      drawPathFn(ctx, pass);
    }
  };

  ctx.save();
  try {
    // Pass 1: Far soft diffuse cast shadow
    ctx.save();
    ctx.shadowColor = castColor;
    ctx.shadowBlur = castBlur;
    ctx.shadowOffsetX = castOffsetX;
    ctx.shadowOffsetY = castOffsetY;
    invoke('cast');
    ctx.restore();

    // Pass 2: Near tight AO contact shadow
    ctx.save();
    ctx.shadowColor = contactColor;
    ctx.shadowBlur = contactBlur;
    ctx.shadowOffsetX = contactOffsetX;
    ctx.shadowOffsetY = contactOffsetY;
    invoke('contact');
    ctx.restore();

    // Pass 3: Clean subject pass with no shadow bleed
    if (drawSubject) {
      ctx.save();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      invoke('subject');
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Multi-layer transverse Gaussian-feathered volumetric spotlight cone with deterministic floating dust motes.
 * Zero knife-cut hard edges; composites additively via `screen` or `lighter`.
 */
export function drawVolumetricBeam(ctx, x1, y1, x2, y2, w1, w2, color = '#ffd9a0', opts = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-3) return;

  const nx = -dy / len;
  const ny = dx / len;
  const layers = Math.max(4, Math.round(opts.layers ?? 11));
  const opacity = clamp(opts.opacity ?? opts.alpha ?? 0.34, 0, 1.5);
  const blend = opts.blend ?? 'screen';
  const falloff = opts.falloff ?? 1.8;
  const dustCount = Math.max(0, Math.round(opts.dustCount ?? 26));
  const dustAlpha = clamp01(opts.dustAlpha ?? 0.55);
  const t = opts.t ?? 0;
  const seed = opts.seed ?? 19;
  const sourceGlow = opts.sourceGlow !== false;

  ctx.save();
  try {
    ctx.globalCompositeOperation = blend;

    // Stacked cosine/Gaussian transverse slices fade outer apron cleanly to zero.
    let weightSum = 0;
    const weights = [];
    for (let i = 0; i < layers; i++) {
      const frac = (i + 1) / layers; // 1/layers (inner core) -> 1.0 (widest soft feather)
      const g = Math.exp(-2.6 * frac * frac) * (0.5 + 0.5 * Math.cos(Math.PI * 0.46 * frac));
      weights.push({ frac, g });
      weightSum += g;
    }

    for (let i = layers - 1; i >= 0; i--) {
      const { frac, g } = weights[i];
      const hw1 = (w1 * 0.5) * (0.18 + 1.15 * frac);
      const hw2 = (w2 * 0.5) * (0.18 + 1.25 * frac);
      const layerAlpha = clamp01(opacity * (g / weightSum) * 2.15);
      if (layerAlpha < 0.001) continue;

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, rgba(color, layerAlpha));
      grad.addColorStop(0.28, rgba(color, layerAlpha * Math.pow(0.72, falloff * 0.6)));
      grad.addColorStop(0.68, rgba(color, layerAlpha * Math.pow(0.28, falloff * 0.7)));
      grad.addColorStop(1, rgba(color, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x1 + nx * hw1, y1 + ny * hw1);
      ctx.lineTo(x2 + nx * hw2, y2 + ny * hw2);
      ctx.lineTo(x2 - nx * hw2, y2 - ny * hw2);
      ctx.lineTo(x1 - nx * hw1, y1 - ny * hw1);
      ctx.closePath();
      ctx.fill();
    }

    // Soft emitter flare at lamp origin
    if (sourceGlow) {
      const sr = Math.max(w1 * 0.9, 18);
      const sg = ctx.createRadialGradient(x1, y1, 0, x1, y1, sr);
      sg.addColorStop(0, rgba('#ffffff', clamp01(opacity * 0.62)));
      sg.addColorStop(0.32, rgba(color, clamp01(opacity * 0.36)));
      sg.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(x1, y1, sr, 0, TAU);
      ctx.fill();
    }

    // Deterministic suspended dust motes catching light inside the cone
    if (dustCount > 0 && dustAlpha > 0) {
      const ux = dx / len;
      const uy = dy / len;
      for (let i = 0; i < dustCount; i++) {
        const baseU = 0.06 + hash(i * 5 + 1, seed) * 0.88;
        const baseV = (hash(i * 5 + 2, seed) * 2 - 1) * 0.78;
        const driftRate = 0.015 + hash(i * 5 + 3, seed) * 0.032;
        const phase = hash(i * 5 + 4, seed) * TAU;
        const size = 0.9 + hash(i * 5 + 5, seed) * 2.2;

        const u = (baseU + t * driftRate * 0.35 + 0.018 * Math.sin(t * 0.7 + phase)) % 0.96;
        const axial = u < 0 ? u + 0.96 : u;
        const lateral = baseV + 0.09 * Math.sin(t * 0.9 + phase * 1.4);
        const halfW = lerp(w1, w2, axial) * 0.5;
        const px = x1 + ux * (axial * len) + nx * (lateral * halfW);
        const py = y1 + uy * (axial * len) + ny * (lateral * halfW);

        const radialFade = Math.exp(-3.1 * lateral * lateral);
        const axialFade = Math.sin(clamp01(axial) * Math.PI) * (1 - axial * 0.45);
        const twinkle = 0.55 + 0.45 * Math.sin(t * (2.2 + (i % 5) * 0.4) + phase);
        const a = clamp01(opacity * dustAlpha * radialFade * axialFade * twinkle * 1.8);
        if (a < 0.01) continue;

        const mg = ctx.createRadialGradient(px, py, 0, px, py, size * 2.4);
        mg.addColorStop(0, rgba('#ffffff', a));
        mg.addColorStop(0.45, rgba(color, a * 0.55));
        mg.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(px, py, size * 2.4, 0, TAU);
        ctx.fill();
      }
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Three-tier additive (`lighter`) optical Bloom: outer atmosphere + mid saturated glow + hot core.
 * Calls `drawShapeFn(ctx, color, tier)` where `tier` is `'outer' | 'mid' | 'core'`.
 */
export function drawTripleBloom(
  ctx,
  drawShapeFn,
  coreColor = '#ffffff',
  midColor = '#ffd080',
  outerColor = '#ff7b29',
  opts = {},
) {
  const intensity = clamp(opts.intensity ?? 1, 0, 2.5);
  if (intensity <= 0) return;
  const blend = opts.blend ?? 'lighter';
  const tiers = [
    {
      name: 'outer',
      color: outerColor,
      blur: Math.max(4, opts.outerBlur ?? 52),
      alpha: clamp01((opts.outerAlpha ?? 0.28) * intensity),
      lineScale: opts.outerLineScale ?? 2.2,
    },
    {
      name: 'mid',
      color: midColor,
      blur: Math.max(2, opts.midBlur ?? 20),
      alpha: clamp01((opts.midAlpha ?? 0.55) * intensity),
      lineScale: opts.midLineScale ?? 1.35,
    },
    {
      name: 'core',
      color: coreColor,
      blur: Math.max(0.5, opts.coreBlur ?? 4),
      alpha: clamp01((opts.coreAlpha ?? 0.96) * Math.min(1.2, intensity)),
      lineScale: opts.coreLineScale ?? 1,
    },
  ];

  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  try {
    ctx.globalCompositeOperation = blend;
    for (const tier of tiers) {
      if (tier.alpha <= 0.001) continue;
      ctx.save();
      ctx.globalAlpha = baseAlpha * tier.alpha;
      ctx.fillStyle = tier.color;
      ctx.strokeStyle = tier.color;
      ctx.shadowColor = tier.color;
      ctx.shadowBlur = tier.blur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      drawShapeFn(ctx, tier.color, tier.name, tier.lineScale);
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Inverted soft charcoal halo behind luminous elements on bright backgrounds
 * so white/amber/gold highlights stay legible without muddy hard rings.
 */
export function drawBrightBgHalo(ctx, x, y, r, alpha = 0.22, opts = {}) {
  if (!(r > 0) || alpha <= 0) return;
  const tint = opts.tint ?? '#1b1d22';
  const blend = opts.blend ?? 'multiply';
  const rx = opts.rx ?? r;
  const ry = opts.ry ?? r;
  const a = clamp01(alpha);

  ctx.save();
  try {
    ctx.globalCompositeOperation = blend;
    ctx.translate(x, y);
    if (rx !== ry) ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, rgba(tint, a));
    grad.addColorStop(0.32, rgba(tint, a * 0.66));
    grad.addColorStop(0.64, rgba(tint, a * 0.24));
    grad.addColorStop(0.86, rgba(tint, a * 0.05));
    grad.addColorStop(1, rgba(tint, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
  } finally {
    ctx.restore();
  }
}

/** Paper-ink multiply blend wrapper so pigment absorbs naturally into underlying texture. */
export function drawInkMultiply(ctx, drawFn, alpha = 0.92) {
  ctx.save();
  try {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha *= clamp01(alpha);
    drawFn(ctx);
  } finally {
    ctx.restore();
  }
}

/**
 * Deterministic double-pass hand-drawn cross-hatching (charcoal ink / vermilion ink aesthetic).
 */
export function drawRoughHatch(ctx, x, y, w, h, opts = {}) {
  if (!(w > 0) || !(h > 0)) return;
  const spacing = Math.max(2.5, opts.spacing ?? 10);
  const angleDeg = opts.angleDeg ?? -42;
  const cross = opts.cross !== false;
  const crossAngleDeg = opts.crossAngleDeg ?? (angleDeg + 88);
  const color = opts.color ?? '#1e1b18';
  const secondaryColor = opts.secondaryColor ?? color;
  const lineWidth = Math.max(0.4, opts.lineWidth ?? 1.15);
  const jitter = opts.jitter ?? 2.2;
  const bow = opts.bow ?? 1.6;
  const alpha = clamp01(opts.alpha ?? 0.34);
  const doubleStroke = opts.doubleStroke !== false;
  const clip = opts.clip !== false;
  const boilBucket = opts.boilFps > 0 ? Math.floor((opts.t ?? 0) * opts.boilFps + 1e-6) : 0;
  const baseSeed = (opts.seed ?? 13) + boilBucket * 97;

  const diag = Math.hypot(w, h);
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;

  const drawPass = (deg, strokeColor, passAlpha, passSeed) => {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const halfSpan = diag * 0.55;
    const count = Math.ceil((diag * 1.1) / spacing);
    const strokesPerLine = doubleStroke ? 2 : 1;

    ctx.strokeStyle = strokeColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let s = 0; s < strokesPerLine; s++) {
      ctx.globalAlpha = passAlpha * (s === 0 ? 1 : 0.58);
      ctx.lineWidth = lineWidth * (s === 0 ? 1 : 0.78);
      ctx.beginPath();
      for (let i = 0; i <= count; i++) {
        const key = i * 11 + s * 503;
        const offset = -halfSpan + i * spacing + (hash(key + 1, passSeed) - 0.5) * jitter * 0.9;
        const overshotA = (hash(key + 2, passSeed) - 0.5) * jitter * 2.5;
        const overshotB = (hash(key + 3, passSeed) - 0.5) * jitter * 2.5;
        const lenA = -halfSpan + overshotA;
        const lenB = halfSpan + overshotB;

        const ax = cx + cos * lenA - sin * offset + (hash(key + 4, passSeed) - 0.5) * jitter;
        const ay = cy + sin * lenA + cos * offset + (hash(key + 5, passSeed) - 0.5) * jitter;
        const bx = cx + cos * lenB - sin * offset + (hash(key + 6, passSeed) - 0.5) * jitter;
        const by = cy + sin * lenB + cos * offset + (hash(key + 7, passSeed) - 0.5) * jitter;
        const midBow = (hash(key + 8, passSeed) - 0.5) * 2 * bow * (1 + s * 0.5);
        const mx = (ax + bx) * 0.5 - sin * midBow;
        const my = (ay + by) * 0.5 + cos * midBow;

        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
      }
      ctx.stroke();
    }
  };

  ctx.save();
  try {
    if (clip) {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
    }
    if (opts.blend) ctx.globalCompositeOperation = opts.blend;
    const startAlpha = ctx.globalAlpha;
    drawPass(angleDeg, color, startAlpha * alpha, baseSeed);
    if (cross) {
      drawPass(crossAngleDeg, secondaryColor, startAlpha * alpha * (opts.crossAlphaRatio ?? 0.68), baseSeed + 1009);
    }
  } finally {
    ctx.restore();
  }
}

function makeScratchCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return null;
}

/**
 * Deterministic temporal film grain overlay (`overlay` / `soft-light`, default opacity 0.045 in 0.03–0.06).
 * Every (frameBucket, seed, tileSize, monochrome) produces identical grain pixels regardless of render order.
 */
export function drawFilmGrainOverlay(ctx, w, h, t = 0, opts = {}) {
  const opacity = clamp(opts.opacity ?? 0.045, 0, 0.25);
  if (opacity <= 0 || !(w > 0) || !(h > 0)) return;
  const blend = opts.blend ?? 'overlay';
  const fps = Math.max(1, opts.fps ?? 24);
  const tileSize = clamp(Math.round(opts.tileSize ?? 128), 32, 256);
  const monochrome = opts.monochrome !== false;
  const seed = opts.seed ?? 17;
  const scale = Math.max(0.5, opts.scale ?? 1);
  const bucket = Math.floor(t * fps + 1e-6);

  const tile = makeScratchCanvas(tileSize, tileSize);
  if (!tile) return;
  const g = tile.getContext('2d');
  if (!g || typeof g.createImageData !== 'function') return;

  const img = g.createImageData(tileSize, tileSize);
  const data = img.data;
  const frameSeed = (seed * 73856093) ^ (bucket * 19349663);

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    // Triangular distribution around 128 mimics organic silver-halide grain better than flat uniform noise.
    const n1 = hash(p, frameSeed);
    const n2 = hash(p, frameSeed + 101);
    const tri = (n1 + n2) * 0.5;
    if (monochrome) {
      const v = Math.round(tri * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    } else {
      data[i] = Math.round(tri * 255);
      data[i + 1] = Math.round(((hash(p, frameSeed + 211) + n2) * 0.5) * 255);
      data[i + 2] = Math.round(((hash(p, frameSeed + 307) + n1) * 0.5) * 255);
    }
    data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);

  ctx.save();
  try {
    ctx.globalCompositeOperation = blend;
    ctx.globalAlpha *= opacity;
    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern) {
      const ox = Math.floor(hash(bucket, seed + 509) * tileSize);
      const oy = Math.floor(hash(bucket, seed + 613) * tileSize);
      ctx.scale(scale, scale);
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pattern;
      ctx.fillRect(ox, oy, w / scale + tileSize, h / scale + tileSize);
    }
  } finally {
    ctx.restore();
  }
}

/** Smooth aspect-correct cinematic optical lens vignette. */
export function drawVignette(ctx, w, h, strength = 0.42, tint = '#090b10', opts = {}) {
  const s = clamp01(strength);
  if (s <= 0 || !(w > 0) || !(h > 0)) return;
  const cx = opts.cx ?? w * 0.5;
  const cy = opts.cy ?? h * 0.5;
  const inner = clamp(opts.innerRadius ?? 0.36, 0, 0.9);
  const outer = Math.max(inner + 0.05, opts.outerRadius ?? 0.94);
  const blend = opts.blend ?? 'source-over';
  const rx = Math.max(w, h) * 0.72;

  ctx.save();
  try {
    ctx.globalCompositeOperation = blend;
    ctx.translate(cx, cy);
    ctx.scale(w / (rx * 1.4), h / (rx * 1.4));
    const grad = ctx.createRadialGradient(0, 0, rx * inner, 0, 0, rx * outer);
    grad.addColorStop(0, rgba(tint, 0));
    grad.addColorStop(0.5, rgba(tint, s * 0.22));
    grad.addColorStop(0.8, rgba(tint, s * 0.65));
    grad.addColorStop(1, rgba(tint, s));
    ctx.fillStyle = grad;
    ctx.fillRect(-rx * 1.5, -rx * 1.5, rx * 3, rx * 3);
  } finally {
    ctx.restore();
  }
}

/**
 * Safe cinematic highlight / exposure flash.
 * Never uses `difference` compositing (preserves skin tones and portrait integrity).
 * Modes: 'white' | 'warm-gold' | 'bw-impact' | 'halation'
 */
export function drawSafeFlash(ctx, w, h, intensity, mode = 'white', opts = {}) {
  const k = clamp01(intensity);
  if (k <= 0.001 || !(w > 0) || !(h > 0)) return;
  const cx = opts.cx ?? w * 0.5;
  const cy = opts.cy ?? h * 0.5;
  const radius = Math.hypot(w, h) * 0.72;

  ctx.save();
  try {
    if (mode === 'warm-gold' || mode === 'gold' || mode === 'amber') {
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, rgba('#fff7dc', clamp01(k * 1.05)));
      g.addColorStop(0.45, rgba('#ffc766', clamp01(k * 0.78)));
      g.addColorStop(1, rgba('#d97822', clamp01(k * 0.42)));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      if (k > 0.55) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = rgba('#fff6e0', (k - 0.55) / 0.45 * 0.65);
        ctx.fillRect(0, 0, w, h);
      }
    } else if (mode === 'halation') {
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, rgba('#ffe2b0', clamp01(k * 0.95)));
      g.addColorStop(0.4, rgba('#ff6b2b', clamp01(k * 0.72)));
      g.addColorStop(1, rgba('#6e1208', clamp01(k * 0.45)));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (mode === 'bw-impact' || mode === 'mono-flash' || mode === 'black') {
      const dark = mode === 'black' || opts.polarity === 'dark';
      ctx.globalCompositeOperation = 'source-over';
      const base = dark ? '#08090c' : '#f7f5f0';
      const edge = dark ? '#000000' : '#ffffff';
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, rgba(base, clamp01(k * 0.96)));
      g.addColorStop(1, rgba(edge, clamp01(k)));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Default 'white': additive screen bloom + controlled overexposure veil
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, rgba('#ffffff', clamp01(k)));
      g.addColorStop(0.6, rgba('#fbfaf7', clamp01(k * 0.85)));
      g.addColorStop(1, rgba('#eef1f6', clamp01(k * 0.6)));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = rgba('#ffffff', k * k * 0.82);
      ctx.fillRect(0, 0, w, h);
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Velocity-coupled vertical motion-blur odometer numeric/string readout.
 * Uses multi-slice Gaussian ghost stacking (zero slow ctx.filter calls, 100% deterministic).
 */
export function drawOdometerValue(ctx, valueStr, x, y, velocity = 0, style = {}) {
  const text = String(valueStr ?? '');
  if (!text) return;
  const font = style.font ?? "700 96px 'JetBrains Mono', monospace";
  const color = style.color ?? '#f5f2eb';
  const blurColor = style.blurColor ?? color;
  const align = style.align ?? 'center';
  const baseline = style.baseline ?? 'middle';
  const maxSamples = clamp(Math.round(style.maxBlurSamples ?? 9), 3, 15);
  const blurGain = style.blurGain ?? 0.42;
  const maxOffsetPx = style.maxOffsetPx ?? 34;
  const rollOffset = style.rollOffset ?? 0;

  const speed = Math.abs(velocity);
  const dir = velocity < 0 ? -1 : 1;
  const spread = Math.min(maxOffsetPx, speed * blurGain);
  const stretch = Math.min(0.22, (spread / Math.max(1, maxOffsetPx)) * 0.18);

  ctx.save();
  try {
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    const baseAlpha = ctx.globalAlpha;

    if (style.clipHeight > 0) {
      const m = ctx.measureText(text);
      const padX = style.clipPadX ?? 40;
      const w = (m.width || text.length * 48) + padX * 2;
      const left = align === 'left' ? x - padX : align === 'right' ? x - w + padX : x - w * 0.5;
      ctx.beginPath();
      ctx.rect(left, y - style.clipHeight * 0.5, w, style.clipHeight);
      ctx.clip();
    }

    ctx.translate(x, y + rollOffset);
    if (stretch > 0.002) ctx.scale(1 - stretch * 0.35, 1 + stretch);

    if (spread < 0.75) {
      ctx.fillStyle = color;
      if (style.strokeStyle) {
        ctx.strokeStyle = style.strokeStyle;
        ctx.lineWidth = style.lineWidth ?? 2;
        ctx.strokeText(text, 0, 0);
      }
      ctx.fillText(text, 0, 0);
      return;
    }

    const half = Math.floor(maxSamples / 2);
    let wSum = 0;
    const taps = [];
    for (let i = -half; i <= half; i++) {
      const norm = i / Math.max(1, half);
      const weight = Math.exp(-2.8 * norm * norm);
      taps.push({ norm, weight });
      wSum += weight;
    }

    ctx.fillStyle = blurColor;
    for (const tap of taps) {
      ctx.globalAlpha = baseAlpha * clamp01((tap.weight / wSum) * 1.45);
      const dy = tap.norm * spread * dir;
      ctx.fillText(text, 0, dy);
    }

    // Crisp core anchor keeps digits readable even during high-speed rolls
    const coreAlpha = clamp(1 - (spread / Math.max(1, maxOffsetPx)) * 0.52, 0.36, 0.92);
    ctx.globalAlpha = baseAlpha * coreAlpha;
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
  } finally {
    ctx.restore();
  }
}

/**
 * Hand-drawn tapered motion smear arc with multi-ribbon dry-brush speed lines.
 */
export function drawSmearArc(ctx, cx, cy, radius, startAngle, endAngle, opts = {}) {
  const span = endAngle - startAngle;
  if (!(radius > 0) || Math.abs(span) < 1e-4) return;
  const color = opts.color ?? '#ffffff';
  const trailColor = opts.trailColor ?? color;
  const thickness = Math.max(1, opts.thickness ?? 18);
  const ribbons = clamp(Math.round(opts.ribbons ?? 4), 1, 10);
  const alpha = clamp01(opts.alpha ?? 0.85);
  const blend = opts.blend ?? 'source-over';
  const samples = clamp(Math.round(opts.samples ?? 24), 8, 64);
  const seed = opts.seed ?? 3;
  const dryBrush = opts.dryBrush !== false;

  ctx.save();
  try {
    ctx.globalCompositeOperation = blend;
    const baseAlpha = ctx.globalAlpha;

    // Primary tapered crescent smear ribbon (tail = 0 width -> head = full width)
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const a = startAngle + span * u;
      const profile = Math.sin(Math.pow(u, 0.72) * Math.PI * 0.88);
      const hw = thickness * 0.5 * profile;
      const c = Math.cos(a);
      const s = Math.sin(a);
      outerPts.push([cx + c * (radius + hw), cy + s * (radius + hw)]);
      innerPts.push([cx + c * Math.max(0.5, radius - hw), cy + s * Math.max(0.5, radius - hw)]);
    }

    const tailX = cx + Math.cos(startAngle) * radius;
    const tailY = cy + Math.sin(startAngle) * radius;
    const headX = cx + Math.cos(endAngle) * radius;
    const headY = cy + Math.sin(endAngle) * radius;
    const grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
    grad.addColorStop(0, rgba(trailColor, 0));
    grad.addColorStop(0.45, rgba(trailColor, alpha * 0.45));
    grad.addColorStop(0.88, rgba(color, alpha * 0.92));
    grad.addColorStop(1, rgba(color, alpha));

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(outerPts[0][0], outerPts[0][1]);
    for (let i = 1; i < outerPts.length; i++) ctx.lineTo(outerPts[i][0], outerPts[i][1]);
    for (let i = innerPts.length - 1; i >= 0; i--) ctx.lineTo(innerPts[i][0], innerPts[i][1]);
    ctx.closePath();
    ctx.fill();

    // Secondary dry-brush speed-line streaks
    if (dryBrush && ribbons > 1) {
      ctx.lineCap = 'round';
      for (let r = 0; r < ribbons; r++) {
        const lane = ((r + 0.5) / ribbons - 0.5) * thickness * 1.45;
        const subStart = hash(r * 7 + 1, seed) * 0.35;
        const subEnd = 0.65 + hash(r * 7 + 2, seed) * 0.33;
        const a0 = startAngle + span * subStart;
        const a1 = startAngle + span * subEnd;
        const rr = Math.max(1, radius + lane);
        ctx.strokeStyle = r % 2 === 0 ? color : trailColor;
        ctx.globalAlpha = baseAlpha * alpha * (0.28 + hash(r * 7 + 3, seed) * 0.35);
        ctx.lineWidth = Math.max(0.8, thickness * (0.06 + hash(r * 7 + 4, seed) * 0.09));
        ctx.beginPath();
        ctx.arc(cx, cy, rr, a0, a1, span < 0);
        ctx.stroke();
      }
    }
  } finally {
    ctx.restore();
  }
}

// ───────────────────────────── 5 cinematic transition primitives ─────────────────────────────

function traceMatchShape(ctx, shape, box, customPath) {
  const { x, y, w, h, r, rot = 0 } = box;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.beginPath();
  if (typeof customPath === 'function') {
    customPath(ctx, box);
  } else if (shape === 'rect') {
    const rw = w ?? r * 2;
    const rh = h ?? r * 2;
    ctx.rect(-rw * 0.5, -rh * 0.5, rw, rh);
  } else if (shape === 'diamond') {
    const rw = (w ?? r * 2) * 0.5;
    const rh = (h ?? r * 2) * 0.5;
    ctx.moveTo(0, -rh);
    ctx.lineTo(rw, 0);
    ctx.lineTo(0, rh);
    ctx.lineTo(-rw, 0);
    ctx.closePath();
  } else {
    ctx.arc(0, 0, Math.max(0.5, r ?? Math.min(w ?? 80, h ?? 80) * 0.5), 0, TAU);
  }
  ctx.restore();
}

/**
 * 1. Symbol Match Cut: locks a shared geometric emblem between outgoing and incoming scenes,
 * pushing into `fromBox`, locking on the graphic cut, and pulling out from `toBox`.
 */
export function symbolMatchCut(ctx, W, H, progress, drawFrom, drawTo, opts = {}) {
  const p = clamp01(progress);
  const shape = opts.shape ?? 'circle';
  const fromBox = { x: W * 0.5, y: H * 0.5, r: 90, rot: 0, ...opts.fromBox };
  const toBox = { x: W * 0.5, y: H * 0.5, r: 90, rot: 0, ...opts.toBox };
  const strokeColor = opts.color ?? '#f5f2eb';
  const expandScale = opts.expandScale ?? 1.8;
  const flashPeak = opts.flash ?? 0.24;
  const cut = opts.cutPoint ?? 0.5;
  const m = whip(p);

  const cur = {
    x: lerp(fromBox.x, toBox.x, m),
    y: lerp(fromBox.y, toBox.y, m),
    r: lerp(fromBox.r ?? 90, toBox.r ?? 90, m),
    w: lerp(fromBox.w ?? (fromBox.r ?? 90) * 2, toBox.w ?? (toBox.r ?? 90) * 2, m),
    h: lerp(fromBox.h ?? (fromBox.r ?? 90) * 2, toBox.h ?? (toBox.r ?? 90) * 2, m),
    rot: lerp(fromBox.rot ?? 0, toBox.rot ?? 0, m),
  };

  ctx.save();
  try {
    if (p < cut) {
      const u = easeInCubic(p / cut);
      const scale = 1 + (expandScale - 1) * u;
      ctx.save();
      ctx.translate(cur.x, cur.y);
      ctx.scale(scale, scale);
      ctx.translate(-fromBox.x, -fromBox.y);
      drawFrom?.(ctx, W, H, p);
      ctx.restore();
    } else {
      const u = glide((p - cut) / Math.max(1e-4, 1 - cut));
      const scale = lerp(expandScale, 1, u);
      ctx.save();
      ctx.translate(cur.x, cur.y);
      ctx.scale(scale, scale);
      ctx.translate(-toBox.x, -toBox.y);
      drawTo?.(ctx, W, H, p);
      ctx.restore();
    }

    // Crisp geometric bridge outline anchoring the eye across the splice
    const bridgeAlpha = Math.sin(p * Math.PI);
    if (bridgeAlpha > 0.01 && opts.showBridge !== false) {
      const pulseScale = 1 + (expandScale - 1) * (1 - Math.abs(p - cut) / Math.max(cut, 1 - cut)) * 0.25;
      const bBox = { ...cur, r: cur.r * pulseScale, w: cur.w * pulseScale, h: cur.h * pulseScale };
      ctx.save();
      ctx.globalAlpha = bridgeAlpha * (opts.bridgeAlpha ?? 0.9);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = opts.lineWidth ?? 4;
      traceMatchShape(ctx, shape, bBox, opts.customPath);
      ctx.stroke();
      ctx.restore();
    }

    if (flashPeak > 0) {
      const d = Math.abs(p - cut) / 0.14;
      if (d < 1) drawSafeFlash(ctx, W, H, (1 - d * d) * flashPeak, opts.flashMode ?? 'white', { cx: cur.x, cy: cur.y });
    }
  } finally {
    ctx.restore();
  }
}

/**
 * 2. Laser Scan Wipe: angled clean split with 3-layer glowing optical scan line and spark ticks.
 */
export function laserScanWipe(ctx, W, H, progress, drawFrom, drawTo, opts = {}) {
  const p = clamp01(progress);
  const eased = (opts.ease ?? snap)(p);
  const angleDeg = opts.angleDeg ?? (opts.direction === 'ttb' ? 90 : opts.direction === 'btt' ? -90 : opts.direction === 'rtl' ? 180 : 0);
  const rad = (angleDeg * Math.PI) / 180;
  const nx = Math.cos(rad);
  const ny = Math.sin(rad);
  const tx = -ny;
  const ty = nx;
  const diag = Math.hypot(W, H);
  const margin = 80;
  const travel = lerp(-diag * 0.55 - margin, diag * 0.55 + margin, eased);
  const cx = W * 0.5 + nx * travel;
  const cy = H * 0.5 + ny * travel;
  const span = diag * 0.9;

  const coreColor = opts.coreColor ?? '#ffffff';
  const midColor = opts.midColor ?? '#6ce5ff';
  const outerColor = opts.outerColor ?? '#0b78ff';
  const beamWidth = opts.beamWidth ?? 4.5;
  const sparkCount = Math.max(0, Math.round(opts.sparks ?? 14));
  const seed = opts.seed ?? 11;

  ctx.save();
  try {
    // Draw outgoing scene behind the scan plane
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + tx * span, cy + ty * span);
    ctx.lineTo(cx - tx * span, cy - ty * span);
    ctx.lineTo(cx - tx * span + nx * diag * 1.4, cy - ty * span + ny * diag * 1.4);
    ctx.lineTo(cx + tx * span + nx * diag * 1.4, cy + ty * span + ny * diag * 1.4);
    ctx.closePath();
    ctx.clip();
    drawFrom?.(ctx, W, H, p);
    ctx.restore();

    // Draw incoming scene ahead (revealed side) of the scan plane
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + tx * span, cy + ty * span);
    ctx.lineTo(cx - tx * span, cy - ty * span);
    ctx.lineTo(cx - tx * span - nx * diag * 1.4, cy - ty * span - ny * diag * 1.4);
    ctx.lineTo(cx + tx * span - nx * diag * 1.4, cy + ty * span - ny * diag * 1.4);
    ctx.closePath();
    ctx.clip();
    drawTo?.(ctx, W, H, p);
    ctx.restore();

    // Three-layer additive laser beam along seam
    const edgeFade = Math.sin(p * Math.PI);
    const intensity = clamp(Math.pow(edgeFade, 0.35) * (opts.intensity ?? 1.1), 0, 1.8);
    if (intensity > 0.01) {
      // Soft trailing ionization ribbon
      const glowW = opts.glowWidth ?? 88;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rg = ctx.createLinearGradient(cx - nx * glowW, cy - ny * glowW, cx + nx * glowW * 0.45, cy + ny * glowW * 0.45);
      rg.addColorStop(0, rgba(outerColor, 0));
      rg.addColorStop(0.68, rgba(midColor, 0.28 * intensity));
      rg.addColorStop(1, rgba(outerColor, 0));
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(cx - nx * glowW + tx * span, cy - ny * glowW + ty * span);
      ctx.lineTo(cx - nx * glowW - tx * span, cy - ny * glowW - ty * span);
      ctx.lineTo(cx + nx * glowW * 0.45 - tx * span, cy + ny * glowW * 0.45 - ty * span);
      ctx.lineTo(cx + nx * glowW * 0.45 + tx * span, cy + ny * glowW * 0.45 + ty * span);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      drawTripleBloom(
        ctx,
        (g, _col, _tier, lineScale) => {
          g.lineWidth = beamWidth * lineScale;
          g.lineCap = 'butt';
          g.beginPath();
          g.moveTo(cx + tx * span, cy + ty * span);
          g.lineTo(cx - tx * span, cy - ty * span);
          g.stroke();
        },
        coreColor,
        midColor,
        outerColor,
        { intensity, outerBlur: 48, midBlur: 18, coreBlur: 3.5 },
      );

      // Deterministic optical scan sparks trailing behind the beam
      if (sparkCount > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let i = 0; i < sparkCount; i++) {
          const along = (hash(i * 4 + 1, seed) * 2 - 1) * Math.max(W, H) * 0.56;
          const lag = (4 + hash(i * 4 + 2, seed) * 44) * (0.4 + 0.6 * edgeFade);
          const len = 8 + hash(i * 4 + 3, seed) * 24;
          const sx = cx + tx * along - nx * lag;
          const sy = cy + ty * along - ny * lag;
          ctx.strokeStyle = rgba(i % 3 === 0 ? coreColor : midColor, (0.35 + hash(i * 4 + 4, seed) * 0.5) * edgeFade);
          ctx.lineWidth = 1.4 + (i % 2) * 0.9;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - nx * len, sy - ny * len);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } finally {
    ctx.restore();
  }
}

/**
 * 3. Z-Axis Dive: recursive depth plunge + radial micro-zoom blur echoes across the splice.
 */
export function zAxisDive(ctx, W, H, progress, drawFrom, drawTo, opts = {}) {
  const p = clamp01(progress);
  const px = opts.pivotX ?? W * 0.5;
  const py = opts.pivotY ?? H * 0.5;
  const maxScale = Math.max(1.5, opts.maxScale ?? 5.2);
  const incomingStart = clamp(opts.incomingStartScale ?? 0.2, 0.05, 0.9);
  const echoes = clamp(Math.round(opts.blurEchoes ?? 4), 1, 8);
  const echoSpread = opts.echoSpread ?? 0.1;
  const twistRad = opts.twistRad ?? 0;
  const cut = opts.cutPoint ?? 0.52;
  const tunnelRings = Math.max(0, Math.round(opts.tunnelRings ?? 4));
  const ringColor = opts.ringColor ?? '#ffffff';

  const drawScaled = (fn, scale, rot, alpha) => {
    if (!fn || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= clamp01(alpha);
    ctx.translate(px, py);
    if (rot) ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.translate(-px, -py);
    fn(ctx, W, H, p);
    ctx.restore();
  };

  ctx.save();
  try {
    const velocityEnv = Math.sin(p * Math.PI) ** 1.4;
    if (p < cut) {
      const u = easeInExpo(p / cut);
      const baseScale = lerp(1, maxScale, u);
      const baseRot = twistRad * u;
      drawScaled(drawFrom, baseScale, baseRot, 1);
      // Radial micro-zoom blur echoes
      for (let i = 1; i < echoes; i++) {
        const frac = i / echoes;
        const s = baseScale * (1 - frac * echoSpread * velocityEnv * 1.4);
        drawScaled(drawFrom, s, baseRot * (1 - frac * 0.15), velocityEnv * 0.22 * (1 - frac * 0.65));
      }
      // Subtle early incoming core peeking deep inside tunnel
      if (p > cut * 0.55) {
        const peek = smoothstep(cut * 0.55, cut, p);
        drawScaled(drawTo, lerp(incomingStart * 0.5, incomingStart, peek), -twistRad * (1 - peek) * 0.4, peek * 0.55);
      }
    } else {
      const u = easeOutExpo((p - cut) / Math.max(1e-4, 1 - cut));
      const baseScale = lerp(incomingStart, 1, u);
      const baseRot = -twistRad * (1 - u);
      // Fading foreground frame rushing past camera
      const trailAlpha = (1 - smoothstep(cut, Math.min(1, cut + 0.18), p)) * 0.55;
      if (trailAlpha > 0.01) {
        drawScaled(drawFrom, maxScale * lerp(1, 1.45, u), twistRad, trailAlpha);
      }
      drawScaled(drawTo, baseScale, baseRot, 1);
      for (let i = 1; i < echoes; i++) {
        const frac = i / echoes;
        const s = baseScale * (1 + frac * echoSpread * velocityEnv * 1.6);
        drawScaled(drawTo, s, baseRot * (1 - frac * 0.2), velocityEnv * 0.2 * (1 - frac * 0.65));
      }
    }

    // Subtle recursive depth-guide portal frames enhancing Z-axis rush
    if (tunnelRings > 0 && velocityEnv > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < tunnelRings; i++) {
        const phase = (p * 2.4 + i / tunnelRings) % 1;
        const sc = Math.pow(phase, 2.2) * 1.45;
        if (sc < 0.04) continue;
        const rw = W * sc;
        const rh = H * sc;
        ctx.strokeStyle = rgba(ringColor, velocityEnv * Math.sin(phase * Math.PI) * 0.14);
        ctx.lineWidth = 1.5 + phase * 3;
        ctx.strokeRect(px - rw * 0.5, py - rh * 0.5, rw, rh);
      }
      ctx.restore();
    }

    if ((opts.vignetteBoost ?? 0.35) > 0 && velocityEnv > 0.01) {
      drawVignette(ctx, W, H, velocityEnv * (opts.vignetteBoost ?? 0.35), opts.vignetteTint ?? '#06080d');
    }
  } finally {
    ctx.restore();
  }
}

/**
 * 4. Torn Paper Peel: diagonal jagged tear + curled white paper back + dual-layer optical shadow.
 */
export function tornPaperPeel(ctx, W, H, progress, drawFrom, drawTo, opts = {}) {
  const p = clamp01(progress);
  const eased = (opts.ease ?? easeInOutQuart)(p);
  const angleDeg = opts.angleDeg ?? -26;
  const rad = (angleDeg * Math.PI) / 180;
  const nx = Math.cos(rad);
  const ny = Math.sin(rad);
  const tx = -ny;
  const ty = nx;
  const diag = Math.hypot(W, H);
  const curlBase = opts.curlWidth ?? 68;
  const jaggedAmp = opts.jaggedAmp ?? 13;
  const steps = Math.max(18, Math.round(opts.jaggedSteps ?? 42));
  const seed = opts.seed ?? 23;
  const backColor = opts.backColor ?? '#f6f1e7';
  const backShade = opts.backShade ?? '#d6cbb9';
  const fiberColor = opts.fiberColor ?? '#fffdf8';

  const travel = lerp(-diag * 0.58 - curlBase, diag * 0.58 + curlBase, eased);
  const cx = W * 0.5 + nx * travel;
  const cy = H * 0.5 + ny * travel;
  const span = diag * 0.85;
  const curlW = curlBase * (0.35 + 0.65 * Math.sin(p * Math.PI));

  // Build deterministic deckled/jagged tear seam polyline
  const seam = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const along = lerp(-span, span, u);
    const tooth = (hash(i * 3 + 1, seed) * 2 - 1) * jaggedAmp
      + (hash(i * 3 + 2, seed) * 2 - 1) * jaggedAmp * 0.42;
    seam.push([
      cx + tx * along + nx * tooth,
      cy + ty * along + ny * tooth,
    ]);
  }

  const traceOutgoingPoly = g => {
    g.beginPath();
    g.moveTo(seam[0][0], seam[0][1]);
    for (let i = 1; i < seam.length; i++) g.lineTo(seam[i][0], seam[i][1]);
    g.lineTo(cx + tx * span + nx * diag * 1.4, cy + ty * span + ny * diag * 1.4);
    g.lineTo(cx - tx * span + nx * diag * 1.4, cy - ty * span + ny * diag * 1.4);
    g.closePath();
  };

  ctx.save();
  try {
    // 1. Incoming scene underneath
    drawTo?.(ctx, W, H, p);

    // 2. Dual-layer shadow cast by peeling paper onto incoming scene (tight contact + wide soft cast)
    const activeEnv = smoothstep(0, 0.08, p) * (1 - smoothstep(0.92, 1, p));
    if (activeEnv > 0.01) {
      drawDualShadow(
        ctx,
        g => {
          traceOutgoingPoly(g);
          g.fillStyle = backColor;
          g.fill();
        },
        {
          drawSubject: false,
          contactOffsetX: -nx * 5,
          contactOffsetY: -ny * 5 + 3,
          contactBlur: 7,
          contactAlpha: 0.36 * activeEnv,
          castOffsetX: -nx * (18 + curlW * 0.25),
          castOffsetY: -ny * (18 + curlW * 0.25) + 14,
          castBlur: 34,
          castAlpha: 0.24 * activeEnv,
        },
      );
    }

    // 3. Outgoing scene clipped cleanly to the unpeeled half
    ctx.save();
    traceOutgoingPoly(ctx);
    ctx.clip();
    drawFrom?.(ctx, W, H, p);
    ctx.restore();

    // 4. Torn deckled fiber edge & curled white paper back flap
    if (activeEnv > 0.01 && curlW > 1) {
      ctx.save();
      // Subtle raw white torn paper fiber fringe along seam
      ctx.beginPath();
      ctx.moveTo(seam[0][0], seam[0][1]);
      for (let i = 1; i < seam.length; i++) {
        const fuzz = (hash(i * 5 + 9, seed) - 0.5) * 4;
        ctx.lineTo(seam[i][0] - nx * (3 + fuzz), seam[i][1] - ny * (3 + fuzz));
      }
      for (let i = seam.length - 1; i >= 0; i--) ctx.lineTo(seam[i][0] + nx * 5, seam[i][1] + ny * 5);
      ctx.closePath();
      ctx.fillStyle = rgba(fiberColor, 0.9 * activeEnv);
      ctx.fill();

      // Curled paper underside ribbon shaded like a soft cylinder
      const cg = ctx.createLinearGradient(cx, cy, cx + nx * curlW, cy + ny * curlW);
      cg.addColorStop(0, backShade);
      cg.addColorStop(0.28, backColor);
      cg.addColorStop(0.62, fiberColor);
      cg.addColorStop(0.88, backShade);
      cg.addColorStop(1, rgba('#5c5346', 0.28));

      ctx.beginPath();
      ctx.moveTo(seam[0][0], seam[0][1]);
      for (let i = 1; i < seam.length; i++) ctx.lineTo(seam[i][0], seam[i][1]);
      for (let i = seam.length - 1; i >= 0; i--) {
        const taper = 0.85 + 0.15 * Math.sin((i / steps) * Math.PI);
        ctx.lineTo(seam[i][0] + nx * curlW * taper, seam[i][1] + ny * curlW * taper);
      }
      ctx.closePath();
      ctx.shadowColor = rgba('#12100d', 0.24 * activeEnv);
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = nx * 6;
      ctx.shadowOffsetY = ny * 6 + 3;
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * 5. Extreme Flash Cut: punchy exposure splice + camera micro-recoil using drawSafeFlash (zero `difference`).
 */
export function extremeFlashCut(ctx, W, H, progress, drawFrom, drawTo, opts = {}) {
  const p = clamp01(progress);
  const cut = clamp(opts.cutPoint ?? 0.48, 0.15, 0.85);
  const mode = opts.mode ?? 'white';
  const peak = clamp01(opts.peakIntensity ?? 0.96);
  const punchScale = opts.punchScale ?? 1.07;
  const shakeAmp = opts.shakeAmp ?? 9;
  const seed = opts.seed ?? 31;

  ctx.save();
  try {
    if (p < cut) {
      const u = easeInCubic(p / cut);
      const sc = lerp(1, punchScale, u);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(sc, sc);
      ctx.translate(-W * 0.5, -H * 0.5);
      drawFrom?.(ctx, W, H, p);
      ctx.restore();
    } else {
      const post = (p - cut) / Math.max(1e-4, 1 - cut);
      const recoil = lerp(punchScale * 1.015, 1, glide(post));
      const [dx, dy, rot] = shake(post * 0.45, 0, shakeAmp, 0.14, seed);
      ctx.save();
      ctx.translate(W * 0.5 + dx, H * 0.5 + dy);
      ctx.rotate(rot);
      ctx.scale(recoil, recoil);
      ctx.translate(-W * 0.5, -H * 0.5);
      drawTo?.(ctx, W, H, p);
      ctx.restore();
    }

    const flashEnv = p < cut
      ? Math.pow(clamp01(p / cut), 2.4)
      : Math.pow(clamp01(1 - (p - cut) / Math.max(1e-4, 1 - cut)), 1.75);
    drawSafeFlash(ctx, W, H, flashEnv * peak, mode, opts);
  } finally {
    ctx.restore();
  }
}

// ───────────────────────────── editable text/number region registry ─────────────────────────────

function normalizeBox(box) {
  if (Array.isArray(box)) {
    return { x: Number(box[0]) || 0, y: Number(box[1]) || 0, w: Number(box[2]) || 0, h: Number(box[3]) || 0 };
  }
  return {
    x: Number(box?.x) || 0,
    y: Number(box?.y) || 0,
    w: Number(box?.w ?? box?.width) || 0,
    h: Number(box?.h ?? box?.height) || 0,
  };
}

/**
 * Lightweight editable text/number region registry for interactive inspection & QA.
 */
export function createRegionRegistry() {
  const entries = new Map();

  function region(id, text, box, meta = {}) {
    const key = String(id);
    if (!key) throw new Error('region id must be a non-empty string');
    const record = {
      id: key,
      text: String(text ?? ''),
      box: normalizeBox(box),
      meta: meta && typeof meta === 'object' ? { ...meta } : {},
    };
    entries.set(key, record);
    return record;
  }

  function get(id) {
    return entries.get(String(id)) ?? null;
  }

  function list() {
    return Array.from(entries.values(), r => ({
      id: r.id,
      text: r.text,
      box: { ...r.box },
      meta: { ...r.meta },
    }));
  }

  function clear() {
    entries.clear();
  }

  function findAt(px, py) {
    const hits = [];
    for (const r of entries.values()) {
      const { x, y, w, h } = r.box;
      if (px >= x && px <= x + w && py >= y && py <= y + h) hits.push(r);
    }
    return hits;
  }

  function toJSON() {
    const regions = list();
    return { version: 1, count: regions.length, regions };
  }

  return {
    region,
    register: region,
    get,
    list,
    clear,
    findAt,
    toJSON,
    get count() { return entries.size; },
  };
}

// ───────────────────────────── safe blueprint dark-stage lineart tinter ─────────────────────────────

/**
 * Luminance-gated lineart tinting for dark stages.
 * Retains dark ink strokes and discards high-luminance cream/white interior fills,
 * preventing opaque solid-silhouette artifacts produced by naive `source-in` tinting.
 *
 * Accepts either:
 * - raw pixel buffer `{ width, height, data }` (returns `{ width, height, data: Uint8ClampedArray }`, works in Node), OR
 * - HTMLImageElement / HTMLCanvasElement / OffscreenCanvas / ImageBitmap (returns tinted Canvas).
 */
export function tintBlueprintSafe(img, targetRgb = [132, 218, 255], opts = {}) {
  const [tr, tg, tb] = hexToRgb(targetRgb);
  const threshold = clamp(opts.threshold ?? 192, 1, 255);
  const softKnee = Math.max(1, opts.softKnee ?? 48);
  const blackPoint = opts.blackPoint !== undefined
    ? clamp(opts.blackPoint, 0, threshold - 1)
    : Math.max(0, threshold - softKnee * 2);
  const opacity = clamp01(opts.opacity ?? 1);
  const boost = Math.max(0.1, opts.boost ?? 1.15);
  const gamma = Math.max(0.2, opts.gamma ?? 0.9);
  const minAlpha = clamp(Math.round(opts.minAlpha ?? 4), 0, 254);
  const invert = opts.invert === true;

  const processPixels = (srcData, outData) => {
    for (let i = 0; i < srcData.length; i += 4) {
      const origA = srcData[i + 3];
      if (origA === 0) {
        outData[i] = 0;
        outData[i + 1] = 0;
        outData[i + 2] = 0;
        outData[i + 3] = 0;
        continue;
      }
      const lum = 0.299 * srcData[i] + 0.587 * srcData[i + 1] + 0.114 * srcData[i + 2];
      let strength;
      if (invert) {
        // Keep bright white strokes on dark background
        strength = smoothstep(blackPoint, threshold, lum);
      } else {
        // Keep dark ink lines; drop bright cream / white fills completely to 0
        if (lum >= threshold) strength = 0;
        else strength = 1 - smoothstep(blackPoint, threshold, lum);
      }
      if (strength <= 0) {
        outData[i] = 0;
        outData[i + 1] = 0;
        outData[i + 2] = 0;
        outData[i + 3] = 0;
        continue;
      }
      const shaped = clamp01(Math.pow(strength, gamma) * boost);
      const finalA = Math.round(origA * shaped * opacity);
      if (finalA < minAlpha) {
        outData[i] = 0;
        outData[i + 1] = 0;
        outData[i + 2] = 0;
        outData[i + 3] = 0;
        continue;
      }
      outData[i] = tr;
      outData[i + 1] = tg;
      outData[i + 2] = tb;
      outData[i + 3] = finalA;
    }
  };

  // Raw ImageData / Node-friendly object path
  if (img && img.data && Number.isFinite(img.width) && Number.isFinite(img.height)) {
    const out = new Uint8ClampedArray(img.data.length);
    processPixels(img.data, out);
    return { width: img.width, height: img.height, data: out };
  }

  const w = Math.round(opts.width ?? img?.naturalWidth ?? img?.videoWidth ?? img?.width ?? 0);
  const h = Math.round(opts.height ?? img?.naturalHeight ?? img?.videoHeight ?? img?.height ?? 0);
  if (!(w > 0) || !(h > 0)) return null;

  const canvas = makeScratchCanvas(w, h);
  if (!canvas) return null;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.clearRect(0, 0, w, h);
  g.drawImage(img, 0, 0, w, h);
  const srcImg = g.getImageData(0, 0, w, h);
  const dstImg = g.createImageData(w, h);
  processPixels(srcImg.data, dstImg.data);
  if (opts.returnImageData) return dstImg;
  g.putImageData(dstImg, 0, 0);
  return canvas;
}

// ───────────────────────────── optional WebGL2 post-processing helper ─────────────────────────────

const POST_FX_VS = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const POST_FX_FS = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 o_col;

uniform sampler2D u_tex;
uniform vec2 u_texel;
uniform float u_barrel;
uniform float u_dofStrength;
uniform vec2 u_dofFocus;
uniform float u_dofBand;
uniform float u_dofMode;
uniform float u_bloomStrength;
uniform float u_bloomThreshold;
uniform float u_bloomRadius;
uniform vec3 u_halationTint;
uniform float u_chromaticPx;
uniform float u_aces;
uniform float u_exposure;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_vignette;

vec2 applyBarrel(vec2 uv, float k) {
  if (abs(k) < 1e-5) return uv;
  vec2 c = uv * 2.0 - 1.0;
  float r2 = dot(c, c);
  c *= (1.0 + k * r2) / (1.0 + max(0.0, k));
  return c * 0.5 + 0.5;
}

vec3 sampleChromatic(vec2 uv, float px) {
  if (abs(px) < 0.01) return texture(u_tex, uv).rgb;
  vec2 dir = uv - 0.5;
  float edge = 0.45 + 1.1 * length(dir);
  vec2 shift = vec2(px * edge * u_texel.x, 0.0);
  return vec3(
    texture(u_tex, uv + shift).r,
    texture(u_tex, uv).g,
    texture(u_tex, uv - shift).b
  );
}

vec3 acesFilmic(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 uv = applyBarrel(v_uv, u_barrel);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    o_col = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec3 col = sampleChromatic(uv, u_chromaticPx);

  // Tilt-shift (mode 0) or radial rack-focus (mode 1) shallow DOF
  if (u_dofStrength > 0.01) {
    float dist = u_dofMode > 0.5
      ? length((uv - u_dofFocus) * vec2(1.0, u_texel.x / max(1e-6, u_texel.y)))
      : abs(uv.y - u_dofFocus.y);
    float coc = smoothstep(u_dofBand, u_dofBand + 0.32, dist) * u_dofStrength;
    if (coc > 0.05) {
      vec3 acc = col * 0.2;
      float wSum = 0.2;
      vec2 taps[8] = vec2[](
        vec2( 1.0,  0.0), vec2(-1.0,  0.0), vec2( 0.0,  1.0), vec2( 0.0, -1.0),
        vec2( 0.707, 0.707), vec2(-0.707, 0.707), vec2( 0.707, -0.707), vec2(-0.707, -0.707)
      );
      for (int i = 0; i < 8; i++) {
        vec2 off = taps[i] * coc * u_texel;
        acc += sampleChromatic(clamp(uv + off, 0.0, 1.0), u_chromaticPx * 0.5) * 0.065;
        acc += sampleChromatic(clamp(uv + off * 1.9, 0.0, 1.0), u_chromaticPx * 0.5) * 0.035;
        wSum += 0.1;
      }
      col = acc / wSum;
    }
  }

  // Single-pass radial bright-pass Halation / Bloom
  if (u_bloomStrength > 0.001) {
    vec3 glow = vec3(0.0);
    vec2 ring[8] = vec2[](
      vec2( 1.0,  0.0), vec2(-1.0,  0.0), vec2( 0.0,  1.0), vec2( 0.0, -1.0),
      vec2( 0.707, 0.707), vec2(-0.707, 0.707), vec2( 0.707, -0.707), vec2(-0.707, -0.707)
    );
    for (int i = 0; i < 8; i++) {
      vec3 s1 = texture(u_tex, clamp(uv + ring[i] * u_bloomRadius * u_texel, 0.0, 1.0)).rgb;
      vec3 s2 = texture(u_tex, clamp(uv + ring[i] * u_bloomRadius * 2.4 * u_texel, 0.0, 1.0)).rgb;
      float l1 = dot(s1, vec3(0.2126, 0.7152, 0.0722));
      float l2 = dot(s2, vec3(0.2126, 0.7152, 0.0722));
      glow += s1 * smoothstep(u_bloomThreshold, 1.0, l1) * 0.085;
      glow += s2 * smoothstep(u_bloomThreshold, 1.0, l2) * 0.04;
    }
    col += glow * u_halationTint * u_bloomStrength;
  }

  // Exposure, contrast, saturation & optional ACES filmic roll-off
  col *= u_exposure;
  if (u_aces > 0.001) {
    col = mix(col, acesFilmic(col), clamp(u_aces, 0.0, 1.0));
  }
  col = (col - 0.5) * u_contrast + 0.5;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, u_saturation);

  if (u_vignette > 0.001) {
    float r = length((v_uv - 0.5) * vec2(1.28, 1.18));
    col *= 1.0 - u_vignette * smoothstep(0.32, 0.96, r);
  }

  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/**
 * Lightweight optional WebGL2 post-processing helper with automatic try/catch 2D fallback.
 * Supports: barrel distortion, tilt-shift / radial rack-focus DOF, halation/bloom,
 * RGB chromatic aberration (±px), ACES filmic tone mapping, and optical vignette.
 */
export function createPostFX2DCanvas(w = 1920, h = 1080, opts = {}) {
  let width = Math.max(1, Math.round(w));
  let height = Math.max(1, Math.round(h));

  const fallback = reason => ({
    supported: false,
    reason,
    canvas: null,
    get width() { return width; },
    get height() { return height; },
    resize(nw, nh) {
      width = Math.max(1, Math.round(nw));
      height = Math.max(1, Math.round(nh));
    },
    render(src) { return src; },
    apply(src, targetCtx, params = {}) {
      if (targetCtx && src && src !== targetCtx.canvas) {
        targetCtx.save();
        targetCtx.drawImage(src, 0, 0, width, height);
        targetCtx.restore();
      }
      if (targetCtx && params.vignette > 0) {
        drawVignette(targetCtx, width, height, params.vignette);
      }
      return false;
    },
    dispose() {},
  });

  try {
    const canvas = opts.canvas ?? makeScratchCanvas(width, height);
    if (!canvas) return fallback('canvas unavailable in current environment');
    canvas.width = width;
    canvas.height = height;

    const gl = canvas.getContext('webgl2', {
      alpha: opts.alpha === true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
    });
    if (!gl) return fallback('webgl2 context unavailable');

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'shader compile error';
        gl.deleteShader(sh);
        throw new Error(log);
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, POST_FX_VS);
    const fs = compile(gl.FRAGMENT_SHADER, POST_FX_FS);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || 'program link error';
      gl.deleteProgram(prog);
      throw new Error(log);
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const u = Object.fromEntries([
      'u_tex', 'u_texel', 'u_barrel', 'u_dofStrength', 'u_dofFocus', 'u_dofBand', 'u_dofMode',
      'u_bloomStrength', 'u_bloomThreshold', 'u_bloomRadius', 'u_halationTint',
      'u_chromaticPx', 'u_aces', 'u_exposure', 'u_contrast', 'u_saturation', 'u_vignette',
    ].map(name => [name, gl.getUniformLocation(prog, name)]));

    let disposed = false;

    const resize = (nw, nh) => {
      const rw = Math.max(1, Math.round(nw));
      const rh = Math.max(1, Math.round(nh));
      if (rw === width && rh === height) return;
      width = rw;
      height = rh;
      canvas.width = width;
      canvas.height = height;
    };

    const render = (src, params = {}) => {
      if (disposed || !src) return src;
      const tint = Array.isArray(params.halationTint)
        ? params.halationTint
        : (typeof params.halationTint === 'string'
          ? hexToRgb(params.halationTint).map(v => v / 255)
          : [1.0, 0.86, 0.72]);

      gl.viewport(0, 0, width, height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);

      gl.uniform1i(u.u_tex, 0);
      gl.uniform2f(u.u_texel, 1 / width, 1 / height);
      gl.uniform1f(u.u_barrel, params.barrel ?? 0);
      gl.uniform1f(u.u_dofStrength, params.dofStrength ?? 0);
      gl.uniform2f(u.u_dofFocus, params.dofFocusX ?? 0.5, params.dofFocusY ?? 0.5);
      gl.uniform1f(u.u_dofBand, params.dofBand ?? 0.22);
      gl.uniform1f(u.u_dofMode, params.dofMode === 'radial' || params.dofMode === 1 ? 1 : 0);
      gl.uniform1f(u.u_bloomStrength, params.bloomStrength ?? 0);
      gl.uniform1f(u.u_bloomThreshold, params.bloomThreshold ?? 0.74);
      gl.uniform1f(u.u_bloomRadius, params.bloomRadius ?? 5.5);
      gl.uniform3f(u.u_halationTint, tint[0] ?? 1, tint[1] ?? 0.86, tint[2] ?? 0.72);
      gl.uniform1f(u.u_chromaticPx, params.chromaticPx ?? 0);
      gl.uniform1f(u.u_aces, params.aces === true ? 1 : (params.aces ?? 0));
      gl.uniform1f(u.u_exposure, params.exposure ?? 1);
      gl.uniform1f(u.u_contrast, params.contrast ?? 1);
      gl.uniform1f(u.u_saturation, params.saturation ?? 1);
      gl.uniform1f(u.u_vignette, params.vignette ?? 0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.finish();
      return canvas;
    };

    const apply = (src, targetCtx, params = {}) => {
      try {
        const out = render(src, params);
        if (targetCtx && out) {
          targetCtx.save();
          targetCtx.setTransform(1, 0, 0, 1, 0, 0);
          targetCtx.clearRect(0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
          targetCtx.drawImage(out, 0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
          targetCtx.restore();
        }
        return true;
      } catch {
        return false;
      }
    };

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      gl.deleteTexture(tex);
      gl.deleteBuffer(vbo);
      gl.deleteProgram(prog);
    };

    return {
      supported: true,
      canvas,
      gl,
      get width() { return width; },
      get height() { return height; },
      resize,
      render,
      apply,
      dispose,
    };
  } catch (error) {
    return fallback(error?.message || 'webgl2 post-fx initialization failed');
  }
}
