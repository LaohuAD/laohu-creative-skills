#!/usr/bin/env node
import {execFile, spawn} from 'node:child_process';
import {createHash, webcrypto} from 'node:crypto';
import {constants, existsSync, readFileSync, statSync} from 'node:fs';
import * as fs from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs, promisify} from 'node:util';
import {ARGS, loadChromium} from '../templates/runtime/laohu-showreel/scripts/lib/browser.mjs';
import {resolveNativeCaptionProfile} from '../templates/runtime/native-presentation/captions.mjs';
import {mountShowreelThree, showreelThreeVendor, withShowreelThreeImportMap} from './showreel-three.mjs';

import {analyzeVideoEnergy, energySummary, parseFreezeDetect} from './motion-energy-qa.mjs';

export {parseFreezeDetect};
const runFile = promisify(execFile);
const SKILL = fileURLToPath(new URL('../', import.meta.url));
const RUNTIME = path.join(SKILL, 'templates/runtime/laohu-showreel/scripts');
const PROFILE = 'native-16x9-standard';
const MIME = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ttf': 'font/ttf', '.woff2': 'font/woff2',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.wasm': 'application/wasm',
}));
const FONTS = [
  ['Source Han Sans CN VF', '700', 'SourceHanSansCN-700.ttf',
    'templates/runtime/native-presentation/fonts/SourceHanSansCN-700.ttf'],
  ['Noto Serif SC', '200 900', 'NotoSerifSC-VF.ttf', 'assets/typography/vendor/noto-serif-sc/NotoSerifSC-VF.ttf'],
  ['JetBrains Mono', '100 800', 'JetBrainsMono-VF.ttf',
    'assets/typography/vendor/retained/jetbrains-mono-variable/JetBrainsMono[wght].ttf'],
  ['Ma Shan Zheng', '400', 'MaShanZheng-Regular.ttf', 'assets/typography/vendor/mashanzheng/MaShanZheng-Regular.ttf'],
  ['LXGW WenKai', '400', 'LXGWWenKai-Regular.ttf', 'assets/typography/vendor/lxgw-wenkai/LXGWWenKai-Regular.ttf'],
];
const str = {type: 'string'};
const bool = {type: 'boolean'};
const OPTIONS = {
  init: {title: str, duration: str, fps: str, size: str, audio: str, srt: str, words: str, scenes: str, 'with-three': bool, overwrite: bool},
  'extract-clip-frames': {out: str, fps: str, width: str, quality: str, start: str, duration: str},
  smoke: {samples: str, size: str, out: str},
  render: {
    mode: str, fps: str, workers: str, audio: str, out: str, 'also-silent': str,
    grain: str, subframes: str, 'blur-windows': str, 'blur-subframes': str, dpr: str, shutter: str, crf: str, png: bool,
    hw: bool, sheet: bool, 'no-audio': bool, 'no-subtitles': bool,
  },
  'sync-subtitles': {srt: str, words: str},
};
const HELP = [
  'fast-scaffold.mjs init --project <dir> [--title <text>] [--duration <sec>] [--fps 24|30|60] [--size 1920x1080]',
  '  [--audio <file>] [--srt <file>] [--words <file>] [--scenes <id:start:end:label,...>] [--with-three] [--overwrite]',
  'fast-scaffold.mjs extract-clip-frames <video> --out <dir> [--fps 30] [--width 1280] [--quality 3] [--start 0] [--duration D]',
  'fast-scaffold.mjs smoke --project <dir> [--samples 8] [--size 1280x720] [--out qa/smoke]',
  'fast-scaffold.mjs render --project <dir> [--mode preview|final] [--fps 24|30|60] [--workers 8] [--audio <file>|none]',
  '  [--grain <0-100>] [--subframes <1-32>] [--shutter <0-1>] [--blur-windows A-B,C-D] [--blur-subframes K] [--dpr <1-4>] [--crf <0-51>] [--png]',
  '  [--no-audio] [--no-subtitles] [--also-silent <mp4>] [--hw] [--out <mp4>] [--sheet]',
  'fast-scaffold.mjs sync-subtitles --project <dir> --srt <file> [--words <file>]',
].join('\n');

function positive(value, flag, integer = false) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || (integer && !Number.isSafeInteger(number))) {
    throw new Error(flag + ' requires a positive ' + (integer ? 'integer' : 'number'));
  }
  return number;
}

function boundedNumber(value, flag, min, max, integer = false) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max || (integer && !Number.isSafeInteger(number))) {
    throw new Error(flag + ' requires ' + (integer ? 'an integer' : 'a number') + ' in [' + min + ', ' + max + ']');
  }
  return number;
}

function sizeOf(value) {
  const match = /^([1-9]\d*)x([1-9]\d*)$/u.exec(value);
  if (!match) throw new Error('--size requires WxH');
  return [positive(match[1], '--size', true), positive(match[2], '--size', true)];
}

async function statOrNull(file, stat = fs.stat) {
  try { return await stat(file); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function explicitFile(project, value) {
  for (const file of [path.resolve(value), path.resolve(project, value)]) {
    if ((await statOrNull(file))?.isFile()) return fs.realpath(file);
  }
  throw new Error('Input file is missing: ' + value);
}

async function findInput(project, pattern) {
  const dir = path.join(project, 'input');
  const files = await fs.readdir(dir).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return [];
  });
  for (const name of files.sort()) {
    const file = path.join(dir, name);
    if (pattern.test(name) && (await statOrNull(file))?.isFile()) return file;
  }
  return null;
}

const AUDIO = /\.(wav|mp3)$/iu;
const HAN = /\p{Script=Han}/u;
const displayText = text => text.trim().replace(/[，。、]+$/u, '').trimEnd();
const byTime = (a, b) => a.start - b.start || a.end - b.end;

export function parseSrt(source) {
  const blocks = source.replace(/^\uFEFF/u, '').replace(/\r\n?/gu, '\n').trim().split(/\n[ \t]*\n+/u);
  const clock = '([0-9]+):([0-5][0-9]):([0-5][0-9])[,.]([0-9]{3})';
  const timing = new RegExp('^\\s*' + clock + '\\s*-->\\s*' + clock + '(?:\\s+.*)?$', 'u');
  const seconds = ([h, m, s, ms]) => Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
  return blocks.filter(Boolean).flatMap((block, index) => {
    const lines = block.split('\n');
    if (/^\s*\d+\s*$/u.test(lines[0])) lines.shift();
    const range = timing.exec(lines.shift() ?? '');
    if (!range) throw new Error('Invalid SRT timing in cue ' + (index + 1));
    const start = seconds(range.slice(1, 5));
    const end = seconds(range.slice(5, 9));
    if (!Number.isFinite(end) || end <= start) throw new Error('Invalid SRT interval in cue ' + (index + 1));
    const zh = [];
    const en = [];
    for (const line of lines.map(displayText).filter(Boolean)) (HAN.test(line) ? zh : en).push(line);
    return zh.length || en.length ? [{start, end, zh: zh.join(' '), en: en.join(' ')}] : [];
  }).sort(byTime);
}

export function parseWords(source) {
  const json = JSON.parse(source.replace(/^\uFEFF/u, ''));
  const words = Array.isArray(json) ? json : json?.words ?? json?.segments?.flatMap(segment => segment.words ?? []);
  if (!Array.isArray(words)) throw new Error('Expected a words array, words property, or Whisper segments');
  return words.map((row, index) => {
    const word = row?.word ?? row?.text;
    const tr = row?.targetRange;
    const sr = Number.isFinite(tr?.sampleRateHz) && tr.sampleRateHz > 0 ? tr.sampleRateHz : 0;
    const start = Number.isFinite(row?.start) ? row.start : Number.isFinite(row?.t0) ? row.t0 : (sr && Number.isFinite(tr?.startSample) ? tr.startSample / sr : NaN);
    const end = Number.isFinite(row?.end) ? row.end : Number.isFinite(row?.t1) ? row.t1 : (sr && Number.isFinite(tr?.endSample) ? tr.endSample / sr : NaN);
    if (typeof word !== 'string' || !word.trim() || !Number.isFinite(start) ||
        !Number.isFinite(end) || start < 0 || end < start) {
      throw new Error('Invalid ASR word at index ' + index);
    }
    return {word, start, end};
  }).sort(byTime);
}

function subtitlesFromWords(words) {
  const cues = [];
  let phrase = null;
  const emit = () => {
    if (!phrase) return;
    const {start, end} = phrase;
    const text = displayText(phrase.text);
    if (text && end > start) cues.push(HAN.test(text) ? {start, end, zh: text, en: ''} : {start, end, zh: '', en: text});
    phrase = null;
  };
  for (const {word, start, end} of words) {
    if (phrase && (start - phrase.end > 0.45 || end - phrase.start > 3)) emit();
    phrase ??= {start, end, text: ''};
    const token = word.trim();
    const space = /[a-z0-9]$/iu.test(phrase.text) && /^[a-z0-9]/iu.test(token) ? ' ' : '';
    phrase.text += space + token;
    phrase.end = Math.max(phrase.end, end);
    if (/[.!?。！？]$/u.test(token)) emit();
  }
  emit();
  return cues;
}

async function probeAudio(file) {
  if (!file) return null;
  try {
    const {stdout} = await runFile('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1', file]);
    const duration = Number(stdout.trim());
    return Number.isFinite(duration) && duration > 0 ? duration : null;
  } catch {
    return null;
  }
}

export function makeScenes(value, duration) {
  if (value === undefined) {
    const boundaries = [0, 0.25, 0.5, 23 / 30, 1].map(part => part * duration);
    return ['宏观定调', '机制展开', '实景破壁', '爆点收束'].map((label, i) => ({
      id: 's0' + (i + 1), start: boundaries[i], end: boundaries[i + 1], label,
    }));
  }
  const ids = new Set();
  let priorEnd = 0;
  const scenes = value.split(',').map(entry => {
    const match = /^([a-zA-Z0-9][a-zA-Z0-9_-]*):(\d+(?:\.\d+)?|\.\d+):(\d+(?:\.\d+)?|\.\d+):(.+)$/u.exec(entry.trim());
    if (!match) throw new Error('Invalid --scenes entry: ' + entry);
    const [, id, startText, endText, label] = match;
    const start = Number(startText);
    const end = Number(endText);
    if (ids.has(id.toLowerCase()) || !label.trim() || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > priorEnd + 1e-9 || end <= start) {
      throw new Error('Scenes must use unique IDs and contiguous or overlapping increasing time ranges: ' + entry);
    }
    ids.add(id.toLowerCase());
    priorEnd = Math.max(priorEnd, end);
    return {id, start, end, label: label.trim()};
  });
  if (Math.abs(priorEnd - duration) > 1e-9 || scenes.at(-1).start >= duration) {
    throw new Error('The final scene must end at the project duration (' + duration + ' s)');
  }
  scenes.at(-1).end = duration;
  return scenes;
}

function timelineSource({fps, width, height, duration, title, scenes, subtitles, words, audio}) {
  return Object.entries({FPS: fps, WIDTH: width, HEIGHT: height, DUR: duration, TITLE: title,
    SCENES: scenes.map(scene => ({...scene, transition: {type: 'hard', dur: 0}})), SUBTITLES: subtitles, WORDS: words, AUDIO: audio})
    .map(([key, value]) => 'export const ' + key + ' = ' + JSON.stringify(value, null, 2) + ';\n').join('') + '\n' +
`export const clamp01 = value => Math.max(0, Math.min(1, value));
export const easeOutCubic = value => 1 - (1 - clamp01(value)) ** 3;
export function easeInOutCubic(value) {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}
export function spring(value, damping = 6.5, frequency = 15) {
  const t = Math.max(0, value);
  return 1 - Math.exp(-damping * t) * Math.cos(frequency * t);
}
export function springTo(t, keyframes, opts = {}) {
  const {freq = 2.4, damp = 0.75} = opts;
  const w = freq * Math.PI * 2;
  let val = keyframes[0]?.v ?? 0;
  for (let i = 1; i < keyframes.length; i++) {
    const dt = t - keyframes[i].t;
    if (dt <= 0) break;
    const dv = keyframes[i].v - keyframes[i - 1].v;
    const wd = w * Math.sqrt(Math.max(0.01, 1 - damp * damp));
    const p = damp >= 1
      ? 1 - (1 + w * dt) * Math.exp(-w * dt)
      : 1 - Math.exp(-damp * w * dt) * (Math.cos(wd * dt) + (damp * w / wd) * Math.sin(wd * dt));
    val += dv * p;
  }
  return val;
}
export const snap = v => { const t = clamp01(v); return t === 0 ? 0 : 1 - Math.pow(2, -12 * t); };
export const glide = v => { const t = clamp01(v); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); };
export const whip = v => { const t = clamp01(v); return t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2; };
export const stepped = (t, fps = 12) => Math.floor(t * fps) / fps;
export const revealOn = (hit, dur, reveal = 0.35) => hit - dur * reveal;
export const segProgress = (t, start, end) => end > start ? clamp01((t - start) / (end - start)) : Number(t >= end);

export function activeScenes(t) {
  const clamped = Math.max(0, Math.min(DUR, t));
  if (clamped >= DUR) return SCENES.length ? [SCENES.at(-1)] : [];
  return SCENES.filter(scene => scene.start <= clamped && clamped < scene.end);
}
export function activeScene(t) {
  const list = activeScenes(t);
  return list.at(-1) ?? null;
}
export function activeSubtitle(t) {
  return SUBTITLES.findLast(cue => cue.start <= t && t < cue.end) ?? null;
}
`;
}

function drawLockedSubtitle(ctx, W, H, subtitle) {
  if (!subtitle || (!subtitle.zh && !subtitle.en)) return;
  const spec = SUBTITLE_SPEC;
  const s = H / 1080;
  const radians = spec.shadowAngleDeg * Math.PI / 180;
  const paintPad = (spec.outlineAt1080 + spec.shadowDistanceAt1080 + spec.shadowBlurAt1080) * s;
  const rows = [{text: subtitle.zh || subtitle.en, scale: 1, chinese: Boolean(subtitle.zh)}];
  if (subtitle.zh && subtitle.en) rows.push({text: subtitle.en, scale: spec.secondaryScale, chinese: false});
  let bottom = H * (1 - spec.bottomSafeFraction) - paintPad;

  ctx.save();
  try {
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = spec.outlineColor;
    ctx.fillStyle = spec.color;
    for (const {text, scale, chinese} of rows.reverse()) {
      const nominalSize = Number((spec.primarySizeAt1080 * scale).toFixed(4)) * s;
      let size = nominalSize;
      const setFont = () => {
        const fallback = chinese ? ', "PingFang SC", sans-serif' : ', sans-serif';
        ctx.font = spec.fontWeight + ' ' + size + 'px "' + spec.fontFamily + '"' + fallback;
      };
      setFont();
      const maxWidth = W * (1 - 2 * spec.horizontalSafeFraction) - 2 * paintPad * scale;
      const width = ctx.measureText(text).width;
      if (width > maxWidth && maxWidth > 0) {
        size *= maxWidth / width;
        setFont();
      }
      const metrics = ctx.measureText(text);
      const ascent = metrics.fontBoundingBoxAscent ?? size * 0.8;
      const descent = metrics.fontBoundingBoxDescent ?? size * 0.2;
      const lineHeight = nominalSize * spec.lineHeight;
      const baseline = bottom - (lineHeight - ascent + descent) / 2;
      const shadowScale = size / spec.primarySizeAt1080;
      ctx.lineWidth = 2 * spec.outlineAt1080 * s * (scale === 1 ? 1 : spec.secondaryOutlineScale);
      ctx.shadowColor = spec.shadowColor;
      ctx.shadowOffsetX = Math.cos(radians) * spec.shadowDistanceAt1080 * shadowScale;
      ctx.shadowOffsetY = Math.sin(Math.abs(radians)) * spec.shadowDistanceAt1080 * shadowScale;
      ctx.shadowBlur = spec.shadowBlurAt1080 * shadowScale;
      ctx.strokeText(text, W / 2, baseline);
      ctx.shadowColor = 'transparent';
      ctx.fillText(text, W / 2, baseline);
      bottom -= lineHeight + spec.rowGapAt1080 * s;
    }
  } finally {
    ctx.restore();
  }
}

async function subtitleSource() {
  globalThis.crypto ??= webcrypto;
  const {style} = await resolveNativeCaptionProfile(PROFILE, {
    width: 1920, height: 1080, displayLanguages: ['zh', 'en'],
  });
  const spec = {...style, id: PROFILE, color: style.color.toUpperCase(),
    shadowColor: 'rgba(0, 0, 0, ' + style.shadowOpacity + ')'};
  return 'export const SUBTITLE_SPEC = Object.freeze(' + JSON.stringify(spec, null, 2) + ');\n\nexport ' +
    drawLockedSubtitle.toString() + '\n';
}

const THEME = `export const palette = {background: '#121417', foreground: '#f3f0e9', accent: '#f5b959'};
export const typography = {
  sans: "'Source Han Sans CN VF', sans-serif",
  serif: "'Noto Serif SC', serif",
  mono: "'JetBrains Mono', monospace",
};

export const ready = Promise.resolve();
export const lerp = (a, b, t) => a + (b - a) * t;
export function fillBackground(ctx, width, height) {
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);
}
`;

const SCENE_STUB = `export function drawScene(ctx, W, H, t, localT, scene, shared) {
  // Draw this scene from localT (seconds since scene.start).
  // Shared cinema primitives are available at '../shared/cinema-kit.js'.
}
`;

function collectShowreelCaches(project) {
  const seen = new Set();
  const candidates = [];
  const pushRoot = root => {
    if (!root) return;
    const resolved = path.resolve(root);
    const cache = path.join(resolved, '.cache/laohu-showreel');
    if (seen.has(cache)) return;
    seen.add(cache);
    if (existsSync(cache)) candidates.push(cache);
  };
  pushRoot(process.cwd());
  pushRoot(project);
  for (const seed of [path.resolve(SKILL, '../../..'), project]) {
    let cur = path.resolve(seed);
    for (let depth = 0; depth < 8; depth++) {
      pushRoot(cur);
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
  }
  return candidates;
}

function resolveCachedThree(project) {
  const identity = target => target;
  for (const cache of collectShowreelCaches(project)) {
    try {
      const bundle = showreelThreeVendor(cache, identity, {install: false});
      if (bundle) return bundle;
    } catch {
      // Ignore mismatched/incomplete vendor caches and continue probing.
    }
  }
  return null;
}

function pageSource(scenes, {withThree = false, importMap = false} = {}) {
  const imports = scenes.map(({id}, i) => 'import {drawScene as draw' + i + '} from "./scenes/' + id + '.js";');
  const entries = scenes.map(({id}, i) => '[' + JSON.stringify(id) + ', draw' + i + ']');
  const webglCss = withThree ? '#webgl{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:2;pointer-events:none}' : '';
  const webglEl = withThree ? '<canvas id="webgl"></canvas>' : '';
  const webglInit = withThree ? "const webglCanvas = document.querySelector('#webgl');\nwebglCanvas.width = WIDTH; webglCanvas.height = HEIGHT;\nwindow.__webglCanvas = webglCanvas;" : 'const webglCanvas = null;';
  const webglResize = withThree ? '\n    webglCanvas.width = w; webglCanvas.height = h;' : '';
  const defaultBg = withThree
    ? 'ctx.clearRect(0, 0, WIDTH, HEIGHT);'
    : 'shared.fillBackground(ctx, WIDTH, HEIGHT, t);';
  const sceneCall = withThree
    ? 'scenes.get(scene.id)(ctx, WIDTH, HEIGHT, t, t - scene.start, scene, shared, overlay, webglCanvas);'
    : 'scenes.get(scene.id)(ctx, WIDTH, HEIGHT, t, t - scene.start, scene, shared, overlay);';
  const beforeCall = withThree
    ? 'shared.beforeFrame(ctx, overlay, WIDTH, HEIGHT, t, webglCanvas);'
    : 'shared.beforeFrame(ctx, overlay, WIDTH, HEIGHT, t);';
  const afterCall = withThree
    ? 'shared.afterFrame(ctx, overlay, WIDTH, HEIGHT, t, webglCanvas);'
    : 'shared.afterFrame(ctx, overlay, WIDTH, HEIGHT, t);';
  const html = [
    '<!doctype html>',
    '<html lang="zh"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<link rel="icon" href="data:,"><link rel="stylesheet" href="./fonts/fonts.css">',
    '<title>Animation</title>',
    '<style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#121417;overflow:hidden}' +
      '#stage-root{position:relative;width:min(100vw,calc(100vh * var(--aspect)));aspect-ratio:var(--aspect);overflow:hidden;background:#121417}' +
      'html.render #stage-root{width:100vw;height:100vh}' +
      webglCss +
      '#stage,#subtitles{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '#stage{z-index:5}' +
      '#overlay{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;pointer-events:none;perspective:1400px;z-index:10}' +
      '#subtitles{pointer-events:none;z-index:20}</style></head><body>',
    '<div id="stage-root">' + webglEl + '<canvas id="stage"></canvas><div id="overlay"></div><canvas id="subtitles"></canvas></div>',
    '<script type="module">',
    'import {WIDTH, HEIGHT, DUR, FPS, TITLE, activeScenes, activeSubtitle} from "./timeline.js";',
    'import * as shared from "./shared/theme.js";',
    'import {createAnchorBus} from "./scripts/motion-fx-bridge.js";',
    'const anchorBus = window.anchorBus = createAnchorBus();',
    'import {drawLockedSubtitle} from "./shared/subtitle-bar.js";',
    ...imports,
    'const scenes = new Map([' + entries.join(', ') + ']);',
    `const root = document.querySelector('#stage-root');
${webglInit}
const canvas = document.querySelector('#stage');
const overlay = document.querySelector('#overlay');
const subCanvas = document.querySelector('#subtitles');
canvas.width = WIDTH; canvas.height = HEIGHT;
subCanvas.width = WIDTH; subCanvas.height = HEIGHT;
root.style.setProperty('--aspect', WIDTH / HEIGHT);
const ctx = canvas.getContext('2d');
const subCtx = subCanvas.getContext('2d');
const query = new URLSearchParams(location.search);
document.title = TITLE;
const syncOverlayScale = () => {
  const rect = root.getBoundingClientRect();
  const sx = (rect.width || canvas.width) / WIDTH;
  const sy = (rect.height || canvas.height) / HEIGHT;
  overlay.style.width = WIDTH + 'px';
  overlay.style.height = HEIGHT + 'px';
  overlay.style.transform = 'scale(' + sx + ',' + sy + ')';
};
if (query.get('render') === '1') {
  document.documentElement.classList.add('render');
  const w = Number(query.get('w'));
  const h = Number(query.get('h'));
  if (Number.isSafeInteger(w) && w > 0 && Number.isSafeInteger(h) && h > 0) {
    canvas.width = w; canvas.height = h;
    subCanvas.width = w; subCanvas.height = h;${webglResize}
  }
}
syncOverlayScale();
window.addEventListener('resize', syncOverlayScale);
window.DUR = DUR;
window.RENDER_CONTEXT = true;
window.READY = false;
window.renderScene = (t, frame) => {
  anchorBus.reset();
  window.__renderFrame = frame ?? {frameTime: t, fps: FPS};
  subCtx.clearRect(0, 0, subCanvas.width, subCanvas.height);
  ctx.reset();
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  if (typeof shared.beforeFrame === 'function') ${beforeCall}
  else ${defaultBg}
  const list = activeScenes(t);
  for (const scene of list) {
    ctx.save();
    try { ${sceneCall} }
    finally { ctx.restore(); }
  }
  if (typeof shared.afterFrame === 'function') ${afterCall}
};
window.renderSubtitle = t => {
  subCtx.clearRect(0, 0, subCanvas.width, subCanvas.height);
  const sub = activeSubtitle(t);
  if (!sub || (!sub.zh && !sub.en)) return false;
  if (typeof shared.shouldShowSubtitle === 'function' && !shared.shouldShowSubtitle(t, sub)) return false;
  drawLockedSubtitle(subCtx, subCanvas.width, subCanvas.height, sub);
  return true;
};
window.render = (t, frame) => {
  window.renderScene(t, frame);
  if (query.get('nosub') !== '1') window.renderSubtitle(frame?.frameTime ?? t);
  else subCtx.clearRect(0, 0, subCanvas.width, subCanvas.height);
};
await Promise.all([shared.ready, document.fonts.load('700 48px "Source Han Sans CN VF"', '字幕 Aa')]);
await document.fonts.ready;
window.render(0);
window.READY = true;
</script></body></html>`,
  ].join('\n') + '\n';
  return importMap ? withShowreelThreeImportMap(html) : html;
}

async function init(project, options) {
  const [width, height] = sizeOf(options.size ?? '1920x1080');
  const fps = positive(options.fps ?? 30, '--fps');
  if (fps > 240) throw new Error('--fps must be at most 240');
  await fs.mkdir(project, {recursive: true});
  project = await fs.realpath(project);
  const kinds = [['audio', AUDIO], ['srt', /\.srt$/iu], ['words', /^words\.json$/u]];
  const inputs = Object.fromEntries(await Promise.all(kinds.map(async ([kind, pattern]) => {
    const file = options[kind] ? await explicitFile(project, options[kind]) : await findInput(project, pattern);
    if (!file) return [kind, null];
    const relative = path.relative(project, file);
    const outside = relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative);
    const name = kind === 'words' ? 'words.json' : path.basename(file);
    return [kind, {file, relative: outside ? 'input/' + name : relative.split(path.sep).join('/'), outside}];
  })));
  const [srt, words] = await Promise.all([
    inputs.srt ? fs.readFile(inputs.srt.file, 'utf8').then(parseSrt) : [],
    inputs.words ? fs.readFile(inputs.words.file, 'utf8').then(parseWords) : [],
  ]);
  const subtitles = srt.length ? srt : subtitlesFromWords(words);
  const lastTime = [...srt, ...words].reduce((latest, {end}) => Math.max(latest, end), 0);
  const duration = options.duration === undefined
    ? ((await probeAudio(inputs.audio?.file)) ?? (lastTime || 30))
    : positive(options.duration, '--duration');
  const scenes = makeScenes(options.scenes, duration);
  const title = options.title ?? path.basename(project);
  const css = FONTS.map(([family, weight, name]) => [
    '@font-face {', '  font-family: "' + family + '";', '  src: url("./' + name + '") format("truetype");',
    '  font-style: normal;', '  font-weight: ' + weight + ';', '  font-display: block;', '}',
  ].join('\n')).join('\n\n') + '\n';

  const withThree = options['with-three'] === true;
  const threeBundle = withThree ? resolveCachedThree(project) : null;
  const generated = new Map([
    ['package.json', '{"type":"module","private":true}\n'],
    ['timeline.js', timelineSource({fps, width, height, duration, title, scenes, subtitles, words,
      audio: inputs.audio?.relative ?? null})],
    ['shared/subtitle-bar.js', await subtitleSource()], ['shared/theme.js', THEME],
    ['scripts/cinema-kit.js', 'export * from "../shared/cinema-kit.js";\n'],
    ['fonts/fonts.css', css], ...scenes.map(({id}) => ['scenes/' + id + '.js', SCENE_STUB]),
    ['index.html', pageSource(scenes, {withThree, importMap: Boolean(threeBundle)})],
  ]);
  const copies = new Map([
    ...FONTS.map(([, , name, source]) => ['fonts/' + name, path.join(SKILL, source)]),
    ['shared/cinema-kit.js', path.join(SKILL, 'scripts/cinema-kit.js')],
    ['scripts/motion-fx-bridge.js', path.join(SKILL, 'scripts/motion-fx-bridge.js')],
    ...(withThree ? [['scripts/three-studio-rig.js', path.join(SKILL, 'scripts/three-studio-rig.js')]] : []),
  ]);
  for (const input of Object.values(inputs)) {
    if (!input?.outside) continue;
    if (copies.has(input.relative)) throw new Error('Conflicting input filenames: ' + input.relative);
    copies.set(input.relative, input.file);
  }
  await publishScaffold(project, copies, generated, options.overwrite);
  let three = null;
  if (withThree) {
    if (threeBundle) {
      mountShowreelThree(project, threeBundle, target => target);
      three = {requested: true, mounted: true, version: threeBundle.version, path: 'vendor/three'};
    } else {
      three = {requested: true, mounted: false, version: null, reason: 'local three cache not found'};
    }
  }
  return {
    project, duration, fps, size: width + 'x' + height, scenes: scenes.map(scene => scene.id),
    cinemaKit: 'shared/cinema-kit.js',
    ...(withThree ? {withThree: true, three} : {}),
  };
}

async function publishScaffold(project, copies, generated, overwrite) {
  const files = [...copies.keys(), ...generated.keys()];
  const lock = path.join(project, '.fast-scaffold-init');
  await fs.mkdir(lock);
  try {
    for (const file of files) {
      const target = path.join(project, file);
      const current = await statOrNull(target, fs.lstat);
      if (current && (!overwrite || !current.isFile())) {
        throw new Error(file + ' already exists. Use --overwrite to replace regular files.');
      }
      await fs.mkdir(path.dirname(path.join(lock, file)), {recursive: true});
    }
    const prepared = await Promise.allSettled([
      ...Array.from(copies, ([file, source]) => fs.copyFile(source, path.join(lock, file), constants.COPYFILE_FICLONE)),
      ...Array.from(generated, ([file, body]) => fs.writeFile(path.join(lock, file), body)),
    ]);
    const failure = prepared.find(result => result.status === 'rejected');
    if (failure) throw failure.reason;
    const published = [];
    try {
      for (const file of files) {
        const target = path.join(project, file);
        const backup = path.join(lock, '.previous', file);
        const parent = path.dirname(target);
        await fs.mkdir(parent, {recursive: true});
        if (await fs.realpath(parent) !== parent) throw new Error('Scaffold directory resolves through a symlink: ' + parent);
        if (overwrite && existsSync(target)) {
          await fs.mkdir(path.dirname(backup), {recursive: true});
          await fs.link(target, backup);
        }
        await (overwrite ? fs.rename : fs.link)(path.join(lock, file), target);
        published.push({target, backup});
      }
    } catch (error) {
      for (const {target, backup} of published.reverse()) {
        if (existsSync(backup)) await fs.rename(backup, target);
        else await fs.unlink(target);
      }
      throw error;
    }
  } finally {
    await fs.rm(lock, {recursive: true, force: true});
  }
}


function browserEnvironment(project, tmp) {
  const hash = createHash('sha256').update(readFileSync(path.join(RUNTIME, 'package-lock.json'))).digest('hex').slice(0, 16);
  const device = statSync(project).dev;
  const caches = collectShowreelCaches(project).filter(cache => statSync(cache).dev === device);
  const depsRoot = caches.map(cache => path.join(cache, 'runtime', hash))
    .find(dir => existsSync(path.join(dir, 'node_modules/playwright/package.json')));
  const browsers = caches.map(cache => path.join(cache, 'playwright-browsers')).find(existsSync);
  const env = {...process.env, TMPDIR: tmp, TMP: tmp, TEMP: tmp};
  if (browsers) env.PLAYWRIGHT_BROWSERS_PATH ??= browsers;
  if (depsRoot) env.NODE_PATH = [path.join(depsRoot, 'node_modules'), env.NODE_PATH].filter(Boolean).join(path.delimiter);
  return {env, depsRoot};
}

async function serveProject(project) {
  const root = await fs.realpath(project);
  const origin = 'http://127.0.0.1';
  const server = createServer(async (request, response) => {
    try {
      const name = decodeURIComponent(new URL(request.url, origin).pathname);
      const file = await fs.realpath(path.resolve(root, '.' + name));
      if (!file.startsWith(root + path.sep) || !(await fs.stat(file)).isFile()) {
        response.writeHead(404).end();
        return;
      }
      const handle = await fs.open(file, 'r');
      response.setHeader('Content-Type', MIME.get(path.extname(file).toLowerCase()) ?? 'application/octet-stream');
      response.setHeader('Cache-Control', 'no-store');
      const stream = handle.createReadStream();
      stream.on('error', error => response.destroy(error));
      response.on('close', () => stream.destroy());
      stream.pipe(response);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server;
}

async function launchSmokeBrowser(project, env, depsRoot) {
  const candidates = [depsRoot, RUNTIME, project, process.cwd()].filter(Boolean);
  let chromium = null;
  for (const base of candidates) {
    const require = createRequire(path.join(base, 'package.json'));
    for (const name of ['playwright', 'playwright-core']) {
      try { ({chromium} = require(name)); break; }
      catch {}
    }
    if (chromium) break;
  }
  if (!chromium) throw new Error('Playwright is missing. Run the Showreel setup command in the work project.');
  if (env.PLAYWRIGHT_BROWSERS_PATH && !process.env.PLAYWRIGHT_BROWSERS_PATH) {
    process.env.PLAYWRIGHT_BROWSERS_PATH = env.PLAYWRIGHT_BROWSERS_PATH;
  }
  if (env.CHROME_PATH) return chromium.launch({headless: true, args: ARGS, executablePath: env.CHROME_PATH});
  try { return await chromium.launch({headless: true, args: ARGS}); }
  catch (error) {
    if (!error.message.includes("Executable doesn't exist")) throw error;
    return chromium.launch({headless: true, args: ARGS, channel: 'chrome'});
  }
}

async function smoke(project, options) {
  const start = performance.now();
  const [width, height] = sizeOf(options.size ?? '1280x720');
  const samples = positive(options.samples ?? 8, '--samples', true);
  const out = path.resolve(project, options.out ?? 'qa/smoke');
  const report = {ok: false, elapsedMs: 0, consoleErrors: [], pageErrors: [], failedAssets: [], frames: []};
  const failed = new Set();
  let tmp;
  let server;
  let browser;
  try {
    if (!(await statOrNull(path.join(project, 'index.html')))?.isFile()) throw new Error('Project index.html is missing');
    tmp = await fs.mkdtemp(path.join(project, '.fast-scaffold-browser-'));
    const {env, depsRoot} = browserEnvironment(project, tmp);
    Object.assign(process.env, env);
    server = await serveProject(project);
    browser = await launchSmokeBrowser(depsRoot ?? project, env);
    const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1});
    page.on('console', message => {
      if (message.type() === 'error') report.consoleErrors.push(message.text());
    });
    page.on('pageerror', error => report.pageErrors.push(error.message));
    page.on('requestfailed', request => failed.add(request.url()));
    page.on('response', response => {
      if (response.status() >= 400) failed.add(response.url());
    });
    await page.addInitScript(() => {
      addEventListener('error', () => { window.__fastScaffoldPageError = true; });
      addEventListener('unhandledrejection', () => { window.__fastScaffoldPageError = true; });
    });
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?render=1&w=' + width + '&h=' + height,
      {waitUntil: 'load'});
    await page.waitForFunction(() => window.READY === true || window.__fastScaffoldPageError === true,
      null, {timeout: 30_000});
    if (!await page.evaluate(() => window.READY === true)) throw new Error('The page failed before window.READY');
    const duration = positive(await page.evaluate(() => window.DUR), 'window.DUR');
    const checkImages = async () => {
      const missing = await page.locator('img').evaluateAll(images => images
        .filter(img => !img.complete || img.naturalWidth <= 0)
        .map(img => img.currentSrc || img.getAttribute('src') || '<img without src>'));
      for (const file of missing) failed.add(file);
    };
    await checkImages();
    await fs.mkdir(out, {recursive: true});
    for (let i = 0; i < samples; i++) {
      const t = samples === 1 ? 0 : i * (duration - Math.min(0.001, duration / samples)) / (samples - 1);
      await page.evaluate(time => window.render(time), t);
      const file = path.join(out, 'frame-' + String(i + 1).padStart(2, '0') + '.png');
      await page.screenshot({path: file, type: 'png'});
      await checkImages();
      report.frames.push({time: t, path: path.relative(project, file)});
    }
  } catch (error) {
    report.pageErrors.push(error.message);
  } finally {
    await browser?.close();
    if (server) await new Promise(resolve => server.close(resolve));
    if (tmp) await fs.rm(tmp, {recursive: true, force: true});
  }
  report.failedAssets = [...failed];
  report.ok = !report.consoleErrors.length && !report.pageErrors.length && !report.failedAssets.length &&
    report.frames.length === samples;
  report.elapsedMs = Math.round(performance.now() - start);
  return report;
}

export function planContactSheet(durationSec, opts = {}) {
  const dur = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
  const tileWidth = positive(opts.tileWidth ?? 960, 'tileWidth', true);
  const tileHeight = positive(opts.tileHeight ?? 540, 'tileHeight', true);
  const padding = Number.isInteger(opts.padding) && opts.padding >= 0 ? opts.padding : 4;
  const margin = Number.isInteger(opts.margin) && opts.margin >= 0 ? opts.margin : 4;
  const maxSheets = positive(opts.maxSheets ?? 12, 'maxSheets', true);

  let cols;
  let rows;
  let sheetCount = 1;
  if (opts.cols && opts.rows) {
    cols = positive(opts.cols, 'cols', true);
    rows = positive(opts.rows, 'rows', true);
  } else if (dur <= 15) {
    cols = 2; rows = 2;
  } else if (dur <= 45) {
    cols = 3; rows = 3;
  } else if (dur <= 120) {
    cols = 4; rows = 3;
  } else if (dur <= 240) {
    cols = 4; rows = 4;
  } else {
    cols = 4; rows = 4;
    const intervalSec = positive(opts.targetIntervalSec ?? 15, 'targetIntervalSec');
    const targetTiles = Math.ceil(dur / intervalSec);
    sheetCount = Math.min(maxSheets, Math.max(2, Math.ceil(targetTiles / (cols * rows))));
  }
  const tilesPerSheet = cols * rows;
  const totalTiles = tilesPerSheet * sheetCount;
  const sheetWidth = cols * tileWidth + (cols - 1) * padding + margin * 2;
  const sheetHeight = rows * tileHeight + (rows - 1) * padding + margin * 2;
  return {cols, rows, tilesPerSheet, sheetCount, totalTiles, tileWidth, tileHeight, padding, margin, sheetWidth, sheetHeight};
}

export async function detectFreezes(output, opts = {}) {
  const noise = opts.noise ?? 0.004;
  const minDuration = opts.minDuration ?? 3.5;
  const durationSec = opts.durationSec ?? null;
  if (!opts.force && Number.isFinite(durationSec) && durationSec < minDuration) {
    return {
      noise,
      minDurationSec: minDuration,
      skipped: true,
      warningCount: 0,
      hasWarnings: false,
      freezes: [],
      summary: `ok: clip (${durationSec.toFixed(2)}s) shorter than ${minDuration}s freeze threshold`,
    };
  }
  try {
    const {stderr} = await runFile(
      'ffmpeg',
      ['-hide_banner', '-nostats', '-v', 'info', '-i', output, '-vf', `freezedetect=n=${noise}:d=${minDuration}`, '-f', 'null', '-'],
      {maxBuffer: 16 * 1024 * 1024},
    );
    const freezes = parseFreezeDetect(stderr, durationSec);
    const hasWarnings = freezes.length > 0;
    const detail = freezes.map(f => `${f.startSec.toFixed(2)}s–${f.endSec.toFixed(2)}s (${f.durationSec.toFixed(2)}s)`).join(', ');
    const summary = hasWarnings
      ? `warning: ${freezes.length} freeze/blank span(s) >= ${minDuration}s detected [${detail}]`
      : `ok: no freeze/blank spans >= ${minDuration}s (n=${noise})`;
    return {noise, minDurationSec: minDuration, skipped: false, warningCount: freezes.length, hasWarnings, freezes, summary};
  } catch (error) {
    return {
      noise,
      minDurationSec: minDuration,
      skipped: true,
      warningCount: 0,
      hasWarnings: false,
      freezes: [],
      error: error?.message ?? 'freezedetect failed',
      summary: 'freezedetect unavailable (non-blocking)',
    };
  }
}

export async function contactSheet(output, options = {}) {
  const {stdout} = await runFile('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration:stream=codec_type,codec_name,width,height,nb_frames,channels,sample_rate',
    '-of', 'json', output]);
  const probe = JSON.parse(stdout);
  const video = probe.streams.find(stream => stream.codec_type === 'video');
  const count = positive(video?.nb_frames, 'Decoded video frame count', true);
  const durationSec = Number(probe.format.duration);
  const layout = planContactSheet(durationSec, options);
  const dir = path.dirname(output);
  const stem = path.parse(output).name;
  const allFrames = Array.from(
    {length: layout.totalTiles},
    (_, i) => layout.totalTiles === 1 ? 0 : Math.floor(i * (count - 1) / (layout.totalTiles - 1)),
  );
  const scaleAndPad = `scale=${layout.tileWidth}:${layout.tileHeight}:force_original_aspect_ratio=decrease,` +
    `pad=${layout.tileWidth}:${layout.tileHeight}:(ow-iw)/2:(oh-ih)/2:color=black`;
  const tileFilter = `tile=${layout.cols}x${layout.rows}:padding=${layout.padding}:margin=${layout.margin}:color=black`;
  const sheets = [];

  for (let s = 0; s < layout.sheetCount; s++) {
    const suffix = s === 0 ? '-sheet.png' : `-sheet-${String(s + 1).padStart(2, '0')}.png`;
    const sheetPath = path.join(dir, stem + suffix);
    const slice = allFrames.slice(s * layout.tilesPerSheet, (s + 1) * layout.tilesPerSheet);
    const source = (layout.sheetCount === 1 && count < layout.tilesPerSheet)
      ? `tpad=stop_mode=clone:stop=${layout.tilesPerSheet - 1},trim=end_frame=${layout.tilesPerSheet}`
      : "select='" + slice.map(frame => 'eq(n,' + frame + ')').join('+') + "'";
    const filter = `${source},${scaleAndPad},${tileFilter}`;
    await runFile('ffmpeg', ['-v', 'error', '-y', '-i', output, '-vf', filter,
      '-frames:v', '1', '-update', '1', sheetPath]);
    sheets.push(sheetPath);
  }

  const freezeDetect = await detectFreezes(output, {
    noise: options.freezeNoise ?? 0.004,
    minDuration: options.freezeDuration ?? 3.5,
    durationSec,
    force: options.forceFreezeDetect === true,
  });
  if (freezeDetect.hasWarnings) {
    console.error(`[fast-scaffold][freezedetect] ${freezeDetect.summary}`);
  }
  const result = {
    path: sheets[0],
    sheets,
    layout,
    durationSec,
    width: video.width,
    height: video.height,
    audioStreams: probe.streams.filter(stream => stream.codec_type === 'audio'),
    freezeDetect,
  };
  const reportPath = path.join(dir, stem + '-sheet.json');
  await fs.writeFile(reportPath, JSON.stringify({
    output: path.basename(output),
    sheets: sheets.map(file => path.basename(file)),
    layout,
    durationSec,
    width: video.width,
    height: video.height,
    freezeDetect,
  }, null, 2) + '\n', 'utf8');
  return {...result, reportPath};
}

function replaceExportedConst(source, name, value) {
  const marker = 'export const ' + name + ' = ';
  const start = source.indexOf(marker);
  if (start < 0) throw new Error('timeline.js is missing ' + marker.trim());
  const valueStart = start + marker.length;
  let i = valueStart;
  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') { inString = true; continue; }
    if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') depth--;
    else if (ch === ';' && depth === 0) { end = i + 1; break; }
  }
  if (end < 0) throw new Error('Could not locate statement terminator for ' + marker.trim());
  return source.slice(0, start) + marker + JSON.stringify(value, null, 2) + ';' + source.slice(end);
}

export async function syncSubtitles(project, options) {
  if (!options.srt && !options.words) {
    throw new Error('sync-subtitles requires --srt <file> and/or --words <file>');
  }
  const realProject = await fs.realpath(project);
  const timelinePath = path.join(realProject, 'timeline.js');
  if (!(await statOrNull(timelinePath))?.isFile()) {
    throw new Error('Project timeline.js is missing: ' + timelinePath);
  }
  const [srtFile, wordsFile] = await Promise.all([
    options.srt ? explicitFile(realProject, options.srt) : null,
    options.words ? explicitFile(realProject, options.words) : null,
  ]);
  const [srt, words] = await Promise.all([
    srtFile ? fs.readFile(srtFile, 'utf8').then(parseSrt) : null,
    wordsFile ? fs.readFile(wordsFile, 'utf8').then(parseWords) : null,
  ]);
  const subtitles = srt ?? subtitlesFromWords(words);
  let source = await fs.readFile(timelinePath, 'utf8');
  const updated = ['SUBTITLES'];
  source = replaceExportedConst(source, 'SUBTITLES', subtitles);
  if (words !== null) {
    source = replaceExportedConst(source, 'WORDS', words);
    updated.push('WORDS');
  }
  const tempPath = path.join(realProject, '.timeline.js.sync-' + process.pid + '-' + Date.now());
  try {
    await fs.writeFile(tempPath, source, 'utf8');
    await fs.rename(tempPath, timelinePath);
  } catch (error) {
    await fs.rm(tempPath, {force: true}).catch(() => {});
    throw error;
  }
  return {
    project: realProject,
    timeline: 'timeline.js',
    updated,
    subtitleCount: subtitles.length,
    ...(words !== null ? {wordCount: words.length} : {}),
  };
}

export async function resolveRenderPlan(project, options) {
  const mode = options.mode ?? 'preview';
  if (!['preview', 'final'].includes(mode)) throw new Error('--mode must be preview or final');
  const workers = positive(options.workers ?? 6, '--workers', true);
  if (workers > 16) throw new Error('--workers must be at most 16');
  const defaultFps = 30;
  const fps = options.fps !== undefined ? boundedNumber(options.fps, '--fps', 1, 240) : defaultFps;
  const grain = options.grain !== undefined ? boundedNumber(options.grain, '--grain', 0, 100) : null;
  const subframes = options.subframes !== undefined ? boundedNumber(options.subframes, '--subframes', 1, 32, true) : null;
  const dpr = options.dpr !== undefined ? boundedNumber(options.dpr, '--dpr', 1, 4) : null;
  const shutter = options.shutter !== undefined ? boundedNumber(options.shutter, '--shutter', 0, 1) : null;
  const crf = options.crf !== undefined ? boundedNumber(options.crf, '--crf', 0, 51) : null;
  const png = options.png === true;
  const [size, defaultOut] = mode === 'preview'
    ? ['1280x720', 'out/preview-720p.mp4']
    : ['1920x1080', 'out/final-1080p.mp4'];
  const output = path.resolve(project, options.out ?? defaultOut);
  const alsoSilent = options['also-silent'] ? path.resolve(project, options['also-silent']) : null;
  const silentRequested = options['no-audio'] === true || options.audio === 'none';
  if (options['no-audio'] === true && options.audio && options.audio !== 'none') {
    throw new Error('--no-audio cannot be combined with --audio <file>');
  }
  const mix = path.join(project, 'audio/mix.wav');
  const audio = silentRequested ? null : (options.audio ? await explicitFile(project, options.audio) :
    ((await statOrNull(mix))?.isFile() ? mix : (await findInput(project, /\.wav$/iu)) ?? (await findInput(project, /\.mp3$/iu))));
  const useHw = options.hw === true || (mode === 'preview' && process.platform === 'darwin');
  const args = [path.join(RUNTIME, 'render.mjs'), project, '--out', output, '--size', size,
    '--fps', String(fps), '--workers', String(workers)];
  if (useHw) args.push('--hw');
  else if (mode === 'preview') args.push('--preset', 'veryfast');
  if (grain !== null) args.push('--grain', String(grain));
  if (subframes !== null) args.push('--subframes', String(subframes));
  for (const name of ['blur-windows', 'blur-subframes']) {
    if (options[name] !== undefined) args.push('--' + name, String(options[name]));
  }
  if (dpr !== null) args.push('--dpr', String(dpr));
  if (shutter !== null) args.push('--shutter', String(shutter));
  if (crf !== null) args.push('--crf', String(crf));
  if (png) args.push('--png');
  if (audio) args.push('--audio', audio);
  if (alsoSilent) args.push('--also-silent', alsoSilent);
  if (options['no-subtitles'] === true) args.push('--q', 'nosub=1');
  return {
    mode, size, fps, workers, output, alsoSilent, hw: useHw, audio,
    silent: !audio, subtitles: !options['no-subtitles'],
    grain, subframes, dpr, shutter, crf, png,
    args,
  };
}

async function render(project, options) {
  const start = performance.now();
  const plan = await resolveRenderPlan(project, options);
  const {mode, size, fps, workers, output, alsoSilent, hw, silent, subtitles, args} = plan;
  const tmp = await fs.mkdtemp(path.join(project, '.fast-scaffold-browser-'));
  try {
    const {env} = browserEnvironment(project, tmp);
    await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, args, {env, stdio: ['ignore', process.stderr, process.stderr]});
      child.once('error', reject);
      child.once('close', (code, signal) => {
        if (code === 0) resolve();
        else reject(new Error('Showreel render exited with ' + (signal ?? code)));
      });
    });
    const sheet = options.sheet ? await contactSheet(output) : null;
    const freezeCheck = sheet?.freezeDetect;
    // Report after publication. A QA failure cannot withhold a successfully encoded video.
    void analyzeVideoEnergy(output, {
      freezes: freezeCheck && !freezeCheck.error ? freezeCheck.freezes : undefined, noAudio: silent,
    }).then(qa => console.error(energySummary(qa))).catch(error => console.error('[energy QA] ' + error.message));
    return {mode, output, alsoSilent, hw, elapsedSec: (performance.now() - start) / 1000, size, fps, workers, silent, subtitles, sheet};
  } finally {
    await fs.rm(tmp, {recursive: true, force: true});
  }
}

// Publish the manifest last. Exclusive links keep pre-existing frames intact if an export collides.
export async function extractClipFrames(video, options = {}) {
  if (!video || !options.out) throw new Error('Expected a video path and --out <dir>');
  const source = path.resolve(video), out = path.resolve(options.out);
  const fps = positive(options.fps ?? 30, '--fps');
  const width = positive(options.width ?? 1280, '--width', true);
  const quality = boundedNumber(options.quality ?? 3, '--quality', 1, 31, true);
  const start = boundedNumber(options.start ?? 0, '--start', 0, Number.MAX_SAFE_INTEGER);
  const duration = options.duration === undefined ? null : positive(options.duration, '--duration');
  await fs.mkdir(out, {recursive: true});
  const lock = path.join(out, '.extract-clip-frames');
  await fs.mkdir(lock);
  const published = [];
  try {
    if ((await fs.readdir(out)).some(name => name === 'manifest.json' || /^f_\d+\.jpg$/.test(name)))
      throw new Error('Output already contains a frame sequence: ' + out);
    const pattern = 'f_%05d.jpg';
    await runFile('ffmpeg', ['-nostdin','-v','error','-ss',String(start),'-i',source,'-map','0:v:0',
      ...(duration === null ? [] : ['-t',String(duration)]), '-vf', `fps=${fps},scale=${width}:-2,setsar=1`,
      '-q:v',String(quality),'-fps_mode','vfr',path.join(lock,pattern)]);
    const files = (await fs.readdir(lock)).filter(f => /^f_\d+\.jpg$/.test(f)).sort();
    if (!files.length) throw new Error('The selected interval contains no frames');
    const {stdout} = await runFile('ffprobe', ['-v','error','-select_streams','v:0','-show_entries',
      'stream=width,height','-of','json',path.join(lock,files[0])]);
    const dimensions = JSON.parse(stdout).streams[0];
    const manifest = {version: 1, source: path.basename(source), fps, frameCount: files.length,
      width: dimensions.width, height: dimensions.height, pattern};
    await fs.writeFile(path.join(lock,'manifest.json'), JSON.stringify(manifest,null,2) + '\n');
    for (const name of [...files,'manifest.json']) {
      const target = path.join(out,name);
      await fs.link(path.join(lock,name),target);
      published.push(target);
    }
    return manifest;
  } catch (error) {
    for (const target of published) await fs.unlink(target);
    throw error;
  } finally { await fs.rm(lock,{recursive:true,force:true}); }
}

async function main([command, ...args]) {
  if (!command || command === '--help' || args.includes('--help')) {
    console.log(HELP);
    return;
  }
  if (!Object.hasOwn(OPTIONS, command)) throw new Error('Unknown command: ' + command + '\n' + HELP);
  if (command === 'extract-clip-frames') {
    const {values, positionals} = parseArgs({args, allowPositionals: true, options: OPTIONS[command]});
    if (positionals.length !== 1) throw new Error('Expected exactly one video path');
    console.log(JSON.stringify(await extractClipFrames(positionals[0], values)));
    return;
  }
  const {values} = parseArgs({args, options: {project: str, ...OPTIONS[command]}});
  if (!values.project) throw new Error('--project <dir> is required');
  const project = path.resolve(values.project);
  const result = await ({init, smoke, render, 'sync-subtitles': syncSubtitles})[command](project, values);
  console.log(JSON.stringify(result));
  if (command === 'smoke' && !result.ok) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error('fast-scaffold: ' + error.message);
    process.exitCode = 1;
  });
}
