// Canvas helpers use stage pixels, radians for anchor angles, and seconds for time.
import {
  clamp, clamp01, createPostFX2DCanvas, createRng, drawSafeFlash, easeInOutQuint,
  easeInOutSine, easeOutExpo, laserScanWipe, lerp, shake, smoothstep, tornPaperPeel, zAxisDive,
} from './cinema-kit.js';

const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;
const mod = (x, period) => ((x % period) + period) % period;
function scratch(w, h) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h);
  const c = globalThis.document?.createElement('canvas');
  if (c) { c.width = w; c.height = h; }
  return c;
}

export const POSTFX_PRESETS = Object.freeze({
  cinema_dark: Object.freeze({aces: 0.22, bloomStrength: 0.11, bloomThreshold: 0.84, bloomRadius: 3,
    halationTint: '#ffd1a3', contrast: 1.025, vignette: 0.13}),
  doc_macro: Object.freeze({barrel: 0.055, dofMode: 'tilt', dofStrength: 0.18, dofBand: 0.36, vignette: 0.08}),
  clean_paper: Object.freeze({contrast: 1.016, saturation: 0.98, bloomStrength: 0.025, halationTint: '#ffead1', vignette: 0.025}),
  neutral: Object.freeze({}),
});

export function createStagePostFX(w = 1920, h = 1080, opts = {}) {
  const fx = createPostFX2DCanvas(w, h, opts);
  let buffer;
  return {
    get supported() { return fx.supported; },
    resize: fx.resize,
    applyPreset(ctx, source, presetOrName = opts.preset ?? 'neutral', overrides = {}) {
      if (!ctx || !source) return false;
      const preset = typeof presetOrName === 'string' ? POSTFX_PRESETS[presetOrName] : presetOrName;
      const params = {...preset, ...overrides};
      const {width, height} = ctx.canvas;
      const graded = fx.supported && preset && preset !== POSTFX_PRESETS.neutral && fx.apply(source, ctx, params);
      if (!graded && source !== ctx.canvas) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'copy';
        ctx.globalAlpha = 1;
        ctx.drawImage(source, 0, 0, width, height);
        ctx.restore();
      }
      const {whipDx = 0, whipDy = 0, zoomBlur = 0} = params;
      if (whipDx || whipDy || zoomBlur) {
        if (!buffer || buffer.width !== width || buffer.height !== height) buffer = scratch(width, height);
        const buf = buffer?.getContext('2d');
        if (buf) {
          buf.globalCompositeOperation = 'copy';
          buf.drawImage(ctx.canvas, 0, 0);
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalCompositeOperation = 'source-over';
          for (const tap of [-0.5, 0.5, -1, 1]) {
            const z = 1 + Math.abs(tap) * clamp(Math.abs(zoomBlur), 0, 0.25);
            ctx.globalAlpha = 0.12;
            ctx.drawImage(buffer, tap * whipDx + (1 - z) * width / 2,
              tap * whipDy + (1 - z) * height / 2, width * z, height * z);
          }
          ctx.restore();
        }
      }
      return Boolean(graded);
    },
    dispose() { fx.dispose(); buffer = null; },
  };
}

const anchorDefaults = {x: 0, y: 0, w: 1, h: 1, scale: 1, angle: 0, alpha: 1};
function interpolate(from, to, p) {
  const anchor = {};
  for (const [key, fallback] of Object.entries(anchorDefaults)) {
    const a = finite(from?.[key], finite(to?.[key], fallback));
    anchor[key] = lerp(a, finite(to?.[key], a), clamp01(finite(p, 0)));
  }
  return anchor;
}
export function createAnchorBus() {
  const exits = new Map();
  return {
    reset: () => exits.clear(),
    publishExit(id, anchor) { if (anchor) exits.set(id, {...anchor}); },
    readExit(id) { return exits.has(id) ? {...exits.get(id)} : null; },
    interpolate,
  };
}

export function renderTransition(ctx, bufA, bufB, spec = {}, progress = 0, t = 0, bus) {
  const {width: w, height: h} = ctx.canvas;
  const p = clamp01(finite(progress, 0));
  const drawA = g => g.drawImage(bufA, 0, 0, w, h);
  const drawB = g => g.drawImage(bufB, 0, 0, w, h);
  ctx.save();
  try {
    ctx.clearRect(0, 0, w, h);
    if (p === 0 || p === 1) return (p ? drawB : drawA)(ctx);
    switch (spec.type) {
      case 'blade': return laserScanWipe(ctx, w, h, p, drawA, drawB,
        {coreColor: '#fff2cb', midColor: '#ffbd66', outerColor: '#54cde9', sparks: 4, ...spec});
      case 'tear': return tornPaperPeel(ctx, w, h, p, drawA, drawB, spec);
      case 'zoom': return spec.dir === 'pull'
        ? zAxisDive(ctx, w, h, 1 - p, drawB, drawA, spec)
        : zAxisDive(ctx, w, h, p, drawA, drawB, spec);
      case 'flash': {
        (p < 0.48 ? drawA : drawB)(ctx);
        const pulse = Math.max(0, 1 - Math.abs(p - 0.48) / 0.34);
        return drawSafeFlash(ctx, w, h, 0.72 * smoothstep(pulse), spec.mode ?? 'amber', spec);
      }
      case 'whip': {
        const vertical = spec.dir === 'up' || spec.dir === 'down';
        const sign = spec.dir === 'right' || spec.dir === 'down' ? 1 : -1;
        const extent = vertical ? h : w;
        const pos = easeInOutQuint(p);
        const spread = 0.035 * Math.sin(Math.PI * p) ** 4;
        const opacity = ctx.globalAlpha;
        for (let j = 0; j < 5; j++) {
          const offset = Math.round(sign * extent * clamp01(pos + (j - 2) * spread / 2));
          const next = offset - sign * extent;
          ctx.globalAlpha = opacity / (j + 1);
          ctx.drawImage(bufA, vertical ? 0 : offset, vertical ? offset : 0, w, h);
          ctx.drawImage(bufB, vertical ? 0 : next, vertical ? next : 0, w, h);
        }
        return;
      }
      case 'match': {
        const from = bus?.readExit(spec.fromId), to = spec.toAnchor;
        if (!from || !to) return (p < 0.5 ? drawA : drawB)(ctx);
        const anchor = interpolate(from, to, smoothstep(p));
        // Both buffers map their registration point to the same moving position.
        const drawAligned = (draw, base) => {
          const ratio = anchor.scale / Math.max(1e-6, base.scale);
          ctx.save();
          ctx.translate(anchor.x, anchor.y);
          ctx.rotate(anchor.angle - base.angle);
          ctx.scale(ratio * anchor.w / Math.max(1e-6, base.w), ratio * anchor.h / Math.max(1e-6, base.h));
          ctx.translate(-base.x, -base.y);
          draw(ctx);
          ctx.restore();
        };
        const blend = smoothstep(0.38, 0.62, p);
        if (blend < 1) drawAligned(drawA, interpolate(from, to, 0));
        if (blend > 0) { ctx.globalAlpha *= blend; drawAligned(drawB, interpolate(from, to, 1)); }
        return;
      }
      case 'dissolve':
        drawA(ctx);
        ctx.globalAlpha *= easeInOutSine(p);
        return drawB(ctx);
      default: return (p < 0.5 ? drawA : drawB)(ctx);
    }
  } finally { ctx.restore(); }
}

export function springWithVel(t, start, from, to, {freq = 2.4, damp = 0.75} = {}) {
  const dt = t - start;
  if (dt <= 0 || freq <= 0) return {value: from, velocity: 0};
  const w = 2 * Math.PI * freq;
  const a = w * damp;
  let residual, speed;
  if (damp < 1) {
    const b = w * Math.sqrt(1 - damp * damp);
    const decay = Math.exp(-a * dt), sine = Math.sin(b * dt) / b;
    residual = decay * (Math.cos(b * dt) + a * sine);
    speed = decay * w * w * sine;
  } else if (damp === 1) {
    const decay = Math.exp(-w * dt);
    residual = decay * (1 + w * dt);
    speed = w * w * dt * decay;
  } else {
    const k = damp + Math.sqrt(damp * damp - 1);
    const slow = -w / k, fast = -w * k;
    const u = Math.exp(slow * dt), v = Math.exp(fast * dt);
    residual = (slow * v - fast * u) / (slow - fast);
    speed = w * w * (u - v) / (slow - fast);
  }
  return {value: to + (from - to) * residual, velocity: (to - from) * speed};
}

export function impactEnvelope(t, hitT, {anticDur = 0.14, hitstopDur = 0.067, seed = 1} = {}) {
  const age = t - hitT, release = age - hitstopDur;
  const result = {phase: 'idle', scale: 1, offsetY: 0, hitstopT: t,
    shakeX: 0, shakeY: 0, flashAlpha: 0, chromaPx: 0, burst: 0};
  if (age < -anticDur) return result;
  if (age < 0) {
    const pull = smoothstep(1 + age / anticDur);
    return {...result, phase: 'anticipation', scale: 1 - 0.065 * pull, offsetY: 6 * pull};
  }
  result.hitstopT = release <= 0 ? hitT : t - hitstopDur;
  if (release >= 0.95) return {...result, phase: 'settled'};
  const motionT = Math.max(0, release);
  result.phase = release < 0 ? 'hitstop' : release < 0.16 ? 'overshoot' : 'release';
  // Hold the contact pose, then release with an outward impulse.
  result.scale = springWithVel(motionT, 0, 1.035, 1, {freq: 3.6, damp: 0.45}).value
    + 0.18 * Math.exp(-9 * motionT) * Math.sin(21 * motionT);
  result.offsetY = (1 - result.scale) * 45;
  [result.shakeX, result.shakeY] = shake(motionT, [0], 6, 0.10, seed);
  result.burst = Math.exp(-motionT / 0.1);
  result.flashAlpha = 0.36 * Math.exp(-age / 0.045);
  result.chromaPx = 3.5 * result.burst;
  return result;
}

export function drawKineticLineMask(ctx, drawFn, rect, progress, {dir = 'up', feather = 0, travel = null} = {}) {
  const {x,y,w,h} = rect;
  if (progress <= 0 || w <= 0 || h <= 0) return;
  const vertical = dir === 'up' || dir === 'down';
  const sign = dir === 'down' || dir === 'right' ? -1 : 1;
  const offset = sign * (travel ?? (vertical ? h : w)) * (1 - easeOutExpo(progress));
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
    if (feather > 0 && progress < 1) {
      const layer = scratch(Math.ceil(w), Math.ceil(h))?.getContext('2d');
      if (layer) {
        layer.save();
        layer.translate(-x + (vertical ? 0 : offset), -y + (vertical ? offset : 0));
        drawFn(layer, rect);
        layer.restore();
        const gradient = layer.createLinearGradient(0,0,vertical ? 0 : w,vertical ? h : 0);
        const f = Math.min(0.5, feather / (vertical ? h : w));
        for (const [stop,color] of [[0,'transparent'],[f,'black'],[1-f,'black'],[1,'transparent']]) gradient.addColorStop(stop,color);
        layer.globalCompositeOperation = 'destination-in';
        layer.fillStyle = gradient; layer.fillRect(0,0,w,h);
        ctx.drawImage(layer.canvas,x,y);
        return;
      }
    }
    ctx.translate(vertical ? 0 : offset, vertical ? offset : 0);
    drawFn(ctx, rect);
  } finally { ctx.restore(); }
}

export function drawTiltedPlane(ctx, drawContent, rect, opts = {}) {
  const {x,y,w,h} = rect;
  const {tiltDeg = -3, skewX = 0, skewY = 0, scale = 1, shadow = true, highlightSweep = 0, edgeBlur = 0.1} = opts;
  const rad = Math.PI / 180;
  ctx.save();
  try {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(tiltDeg * rad);
    ctx.transform(scale, scale * Math.tan(skewY * rad), scale * Math.tan(skewX * rad), scale, -w/2, -h/2);
    ctx.save();
    if (shadow) { ctx.shadowColor = '#12151a66'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 12; }
    ctx.fillStyle = opts.paper ?? '#f3eee4'; ctx.fillRect(0,0,w,h);
    ctx.restore();
    ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
    drawContent(ctx, {x:0,y:0,w,h});
    if (highlightSweep > 0) {
      ctx.fillStyle = opts.highlightColor ?? 'rgba(255,176,42,0.33)';
      ctx.fillRect(0.06*w, 0.61*h, 0.88*w*clamp01(highlightSweep), 0.13*h);
    }
    if (edgeBlur > 0) {
      const g = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
      g.addColorStop(0.6,'transparent'); g.addColorStop(1,`rgba(22,16,12,${clamp01(edgeBlur)})`);
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
    }
  } finally { ctx.restore(); }
}

export function createDeterministicParticles(count, seed = 1, bounds = {}) {
  const rand = createRng(seed);
  const {x = 0, y = 0, w = bounds.width ?? 1920, h = bounds.height ?? 1080} = bounds;
  return Array.from({length: count}, () => ({x,y,w,h,u:rand(),v:rand(),phase:rand()*2*Math.PI,
    speed: 4 + 16*rand(), radius: 0.6 + 2.4*rand(), alpha: 0.15 + 0.4*rand()}));
}

export function drawDeterministicParticles(ctx, particles, t, style = {}) {
  const {kind = 'dust', speed = 1} = style;
  ctx.save();
  try {
    ctx.fillStyle = style.color ?? ({ember:'#ffb762', bokeh:'#77d8e8'}[kind] ?? '#ece1cf');
    const opacity = ctx.globalAlpha * (style.alpha ?? 1);
    for (const p of particles) {
      const x = p.x + mod(p.u*p.w + 8*Math.sin(t*0.4+p.phase) + t*speed*p.speed*0.2, p.w);
      const y = p.y + mod(p.v*p.h - t*speed*p.speed*(kind === 'ember' ? 2 : 0.45), p.h);
      ctx.globalAlpha = opacity * p.alpha;
      ctx.beginPath();
      ctx.ellipse(x,y,p.radius*(kind === 'bokeh' ? 3.5 : 1),p.radius,-0.32,0,2*Math.PI);
      ctx.fill();
    }
  } finally { ctx.restore(); }
}

export function createFrameSequence(manifestOrBase, opts = {}) {
  let manifest, images = [], pending;
  const manifestUrl = typeof manifestOrBase === 'string' ? manifestOrBase : null;
  function configure(m) {
    const frameCount = m.frameCount ?? m.frames?.length;
    if (!Number.isInteger(frameCount) || frameCount < 1 || !(Number.isFinite(m.fps) && m.fps > 0) ||
        (m.frames && m.frames.length !== frameCount)) throw new Error('Invalid frame sequence manifest');
    manifest = {...m, frameCount};
  }
  if (!manifestUrl) configure(manifestOrBase);

  async function preload() {
    let base = globalThis.document?.baseURI ?? globalThis.location?.href;
    if (manifestUrl) {
      const response = await fetch(manifestUrl);
      if (!response.ok) throw new Error('Frame manifest unavailable: ' + response.status);
      configure(await response.json());
      base = response.url || new URL(manifestUrl, base).href;
    }
    const dir = opts.baseUrl ?? manifest.baseUrl;
    if (dir) base = new URL(dir.replace(/\/?$/, '/'), base).href;
    const loaded = new Array(manifest.frameCount);
    let next = 0, failure;
    async function worker() {
      while (!failure && next < loaded.length) {
        const i = next++;
        const name = manifest.frames?.[i] ?? (manifest.pattern ?? 'f_%05d.jpg').replace(/%0?(\d*)d/, (_, digits) =>
          String(i + 1).padStart(Number(digits), '0'));
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error('Frame unavailable: ' + name));
          img.src = base ? new URL(name, base).href : name;
        });
        if (img.decode) await img.decode().catch(() => {});
        loaded[i] = img;
      }
    }
    // Finish outstanding decodes before rejecting. A retry gets a fresh pool.
    await Promise.all(Array.from({length: Math.min(8, loaded.length)}, () => worker().catch(error => { failure ??= error; })));
    if (failure) throw failure;
    images = loaded;
    return api;
  }

  function indexForTime(localT, settings = {}) {
    if (!manifest) throw new Error('Load the frame manifest before sampling');
    const {mode = 'clamp', holdAt = null, exitAt = null, exitSource = null, rate = 1} = {...opts, ...settings};
    const n = manifest.frameCount;
    let sourceT = localT * rate;
    if (mode === 'hold-exit') {
      if (exitAt !== null && localT >= exitAt) sourceT = (exitSource ?? holdAt ?? exitAt * rate) + (localT - exitAt) * rate;
      else if (holdAt !== null) sourceT = Math.min(sourceT, holdAt);
    }
    const i = Math.floor(finite(sourceT, 0) * manifest.fps + 1e-9);
    if (mode === 'loop') return mod(i, n);
    if (mode === 'pingpong' && n > 1) return n - 1 - Math.abs(mod(i, 2*(n-1)) - (n-1));
    return clamp(i, 0, n-1);
  }
  const api = {
    load() { return pending ??= preload().catch(err => { pending = null; throw err; }); },
    indexForTime,
    sample(t, settings) { return images[indexForTime(t, settings)] ?? null; },
    drawCover(ctx,x,y,w,h,t,settings = {}) {
      const img = api.sample(t,settings);
      if (!img || w <= 0 || h <= 0) return false;
      const {zoom = 1, panX = 0, panY = 0, alpha = 1} = {...opts, ...settings};
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const scale = Math.max(w/iw, h/ih) * Math.max(1, zoom);
      const sw = w/scale, sh = h/scale;
      // Normalized pan −1..1 selects an edge of the available crop.
      ctx.save();
      try {
        ctx.globalAlpha *= clamp01(alpha);
        ctx.drawImage(img,(iw-sw)*clamp01((1+panX)/2),(ih-sh)*clamp01((1+panY)/2),sw,sh,x,y,w,h);
      } finally { ctx.restore(); }
      return true;
    },
  };
  return api;
}
