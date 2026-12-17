import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const roots = ['assets', 'audio', 'input', 'out', 'qa', 'scenes', 'shared', 'sound'];
const rootArtifacts = ['brief.md', 'timeline-plan.json', 'timeline.js'];
const maxDepth = 4;
const maxFiles = 2000;
const natural = new Intl.Collator('en', { numeric: true });
const compare = (a, b) => natural.compare(a, b) || (a < b ? -1 : Number(a > b));
const newest = (a, b) => b.mtimeMs - a.mtimeMs || compare(a.rel, b.rel);
const number = (...values) => values.find(value => typeof value === 'number' && Number.isFinite(value));
const safeNumber = (...values) => number(...values.map(value =>
  typeof value === 'string' && value.trim() ? Number(value) : value)) ?? null;
const array = value => Array.isArray(value) ? value : [];
const encodePath = rel => rel.split('/').map(encodeURIComponent).join('/');
const defaultUrl = rel => '/project/' + encodePath(rel);
const img = /\.(?:png|jpe?g|webp)$/i;
const audio = /\.(?:wav|mp3|m4a|aac|flac|ogg)$/i;

const labels = {
  input: '输入素材', voice: '配音', srt: '字幕', brief: '规划文档', cover: '关键帧与视觉',
  motion: '场景', music: '音乐', sfx: '音效', mix: '混音', export: '导出与评审',
};
const categoriesInOrder = {
  planning: '规划文档', visual: '主视觉图', cutout: '分层与抠像', presenter: '角色序列帧',
  keyframe: '关键帧与总览', voice: '配音与提示词', subtitle: '字幕与对齐',
  music: '音乐与联合轨', sfx: '独立音效', mix: '混音分轨', scene: '场景脚本',
  qa: '质检联系表', export: '导出成品', html: '交互审听页',
};

export function isDiscoverablePath(rel) {
  return typeof rel === 'string' && !/[\\?#\0]/.test(rel) && rel.split('/').every(name =>
    name && !name.startsWith('.') && !/^(?:vendor|node_modules)$/i.test(name) && !/\.(?:key|pem|p12)$/i.test(name));
}

function collectFiles(root, extras = []) {
  let realRoot;
  try { realRoot = fs.realpathSync(root); } catch { return { files: new Map(), present: [] }; }
  const files = new Map(), present = [];
  const prefix = realRoot.endsWith(path.sep) ? realRoot : realRoot + path.sep;
  function visit(rel, absolute, depth, entry, ancestors) {
    if (files.size >= maxFiles || !isDiscoverablePath(path.basename(rel))) return;
    try {
      // Directories already resolved by their parent walk need only resolve symbolic entries.
      if (!entry || entry.isSymbolicLink()) {
        absolute = fs.realpathSync(absolute);
        if (!absolute.startsWith(prefix) || !isDiscoverablePath(path.relative(realRoot, absolute))) return;
      }
      const stat = fs.lstatSync(absolute, { throwIfNoEntry: false });
      if (!stat?.isFile() && !stat?.isDirectory()) return;
      if (depth === 1) present.push(rel);
      if (stat.isFile()) {
        files.set(rel, { rel, absolute, size: stat.size, mtimeMs: stat.mtimeMs });
      } else if (stat.isDirectory() && depth < maxDepth && !ancestors.includes(absolute)) {
        const children = fs.readdirSync(absolute, { withFileTypes: true }).sort((a, b) => compare(a.name, b.name));
        for (const child of children) {
          if (files.size >= maxFiles) break;
          visit(rel + '/' + child.name, path.join(absolute, child.name), depth + 1, child, [...ancestors, absolute]);
        }
      }
    } catch { /* A file may be unavailable or replaced while the producer is writing. */ }
  }
  for (const rel of extras) {
    const depth = typeof rel === 'string' ? rel.split('/').length : 0;
    if (depth <= maxDepth && isDiscoverablePath(rel)) visit(rel, path.join(realRoot, rel), depth, null, [realRoot]);
  }
  for (const rel of roots) visit(rel, path.join(realRoot, rel), 1, null, [realRoot]);
  return { files, present, realRoot };
}

export function scanFingerprint(root) {
  const { files, present, realRoot } = collectFiles(root);
  const hash = createHash('sha256');
  hash.update(JSON.stringify([Boolean(realRoot), ...present]));
  for (const { rel, size, mtimeMs } of files.values()) hash.update(JSON.stringify([rel, size, mtimeMs]));
  return hash.digest('hex').slice(0, 16);
}

function fileKind(rel) {
  if (/\.(?:png|jpe?g|webp|gif|avif|svg)$/i.test(rel)) return 'image';
  if (audio.test(rel)) return 'audio';
  if (/\.(?:mp4|webm|mov|m4v)$/i.test(rel)) return 'video';
  return ({
    '.md': 'markdown', '.srt': 'srt', '.vtt': 'srt', '.json': 'json',
    '.txt': 'text', '.csv': 'text', '.css': 'code', '.js': 'code', '.mjs': 'code', '.html': 'html',
  })[path.extname(rel).toLowerCase()] || 'other';
}

function mixMetrics(report) {
  const legacy = report?.master;
  const measured = report?.audio_qa?.analysis ?? report?.audio_qa;
  const output = (report?.outputs?.mix_master ?? report?.outputs?.master)?.ebur128;
  const pass = report?.mastering?.pass2;
  const normalization = [pass?.normalization_type, legacy?.normalizationType, legacy?.normalization_type,
    report?.mastering?.normalization_type, report?.normalization_type];
  return {
    lufs: safeNumber(legacy?.integratedLUFS, measured?.integratedLufs, output?.integrated_lufs, pass?.output_i),
    truePeak: safeNumber(legacy?.truePeakDbTP, measured?.truePeakDbfs, output?.true_peak_dbtp, pass?.output_tp),
    lra: safeNumber(legacy?.loudnessRangeLU, legacy?.loudnessRangeLu, legacy?.lra, measured?.loudnessRangeLu, output?.lra_lu, pass?.output_lra),
    normalizationType: normalization.find(value => typeof value === 'string' && value.trim()) ?? null,
  };
}

export function scanWorkspace(root, {
  setup = {}, clock = {}, captions = [], exportFile, exportCurrent, projectUrl = defaultUrl, materials,
} = {}) {
  const extras = [...new Set([...rootArtifacts, setup.voicePath, setup.subtitles, setup.mix, setup.mixReceipt,
    exportFile, ...(materials?.inputs ?? []).map(row => row.file)])];
  const { files } = collectFiles(root, extras);
  const paths = [...files.keys()].sort(compare);
  const matching = pattern => paths.filter(rel => pattern.test(rel));
  const first = (...choices) => choices.find(rel => files.has(rel));
  const itemMap = new Map(), history = new Map();
  const stageAssets = Object.fromEntries(Object.keys(labels).map(id => [id, []]));
  const json = rel => {
    const entry = files.get(rel);
    if (!entry) return null;
    try {
      // Read the observed file only. A producer may replace it between inventory and enrichment.
      if (fs.realpathSync(entry.absolute) !== entry.absolute) return null;
      return JSON.parse(fs.readFileSync(entry.absolute, 'utf8'));
    }
    catch { return null; }
  };
  function file(rel, stageId, category, group, extra) {
    const { size, mtimeMs } = files.get(rel);
    const kind = fileKind(rel);
    const rawUrl = projectUrl(rel);
    return { id: rel, rel, name: path.posix.basename(rel), stageId, category, group, kind,
      url: kind === 'html' ? '/__scene/' + encodePath(rel) : rawUrl, rawUrl, size, mtimeMs, ...extra };
  }
  function add(rel, stageId, category, group, extra, { inStage = true, alias = false } = {}) {
    if (!files.has(rel) || history.has(rel)) return;
    const row = file(rel, stageId, category, group, extra);
    if (inStage) stageAssets[stageId].push(row);
    if (!alias) itemMap.set(rel, row);
    return row;
  }
  function archive(rel, stageId, category, group, extra) {
    if (files.has(rel)) history.set(rel, file(rel, stageId, category, group, { isHistory: true, ...extra }));
  }
  function companions(entries) {
    return entries.filter(([rel]) => files.has(rel)).map(([rel, label]) => {
      const { kind, url, rawUrl } = file(rel);
      return { rel, label, kind, url, rawUrl };
    });
  }

  const voiceDir = 'sound/voice_bgm_v3';
  const v3Master = voiceDir + '/voice_bgm_master_48k.wav';
  const v3Bible = voiceDir + '/vbm-master-bible.md';
  const v3Offsets = voiceDir + '/chunk_offsets_v3.json';
  const v3Chunks = matching(/^sound\/voice_bgm_v3\/chunks\/v\d+_raw\.wav$/i);
  const hasV3 = files.has(v3Master) || v3Chunks.length > 0;
  const plan = json('timeline-plan.json');

  for (const rel of matching(/^input\//)) add(rel, 'input', 'input', '工程原始输入');
  for (const rel of matching(/^assets\/ip\/[^/]+\.(?:png|jpe?g|webp)$/i)) add(rel, 'input', 'cutout', '账号 IP 头像');
  for (const rel of ['brief.md', 'timeline-plan.json', 'assets/assets-manifest.md', v3Bible, v3Offsets,
    'audio/chunk-plan.json', ...matching(/^assets\/cutouts\/[^/]+-meta\.json$/i)]) {
    add(rel, 'brief', 'planning', '制作规划');
  }

  if (hasV3 && setup.subtitles !== 'audio/subtitles_zh.srt') {
    archive('audio/subtitles_zh.srt', 'srt', 'subtitle', '旧版字幕');
  }
  const activeSrt = setup.subtitles ?? first('audio/subtitles_zh_v3.srt', 'audio/subtitles_zh.srt');
  add(activeSrt, 'srt', 'subtitle', '当前字幕', { name: '当前字幕', isCurrent: true },
    { alias: itemMap.has(activeSrt) });
  for (const rel of matching(/^(?:audio|sound\/voice_bgm_v3)\/asr\/[^/]+\.(?:srt|json)$/i)) {
    if (rel === activeSrt) continue;
    const report = /(?:diff|report|summary|audit)/i.test(path.posix.basename(rel)) && files.get(rel).size <= 1024 * 1024;
    add(rel, 'srt', 'subtitle', report ? '识别与对齐报告' : '识别原始数据', {}, { inStage: report });
  }

  for (const rel of matching(/^qa\/(?:pilot-golden-[^/]+\.png|pilot\/.*\.png)$/i)) {
    add(rel, 'cover', 'keyframe', '先导黄金帧', { badge: '先导黄金帧' });
  }
  for (const rel of matching(/^assets\/(?:[^/]*sheet[^/]*|cutouts\/[^/]*qa-sheet[^/]*)\.png$/i)) {
    add(rel, 'cover', 'keyframe', '资产总览图', { badge: '总览图' });
  }
  const visuals = [
    [/^assets\/gen\/[^/]+\.(?:png|jpe?g|webp)$/i, 'visual', '主视觉生图'],
    [/^assets\/tiers\/[^/]+\.(?:png|webp)$/i, 'cutout', '分层透明组件'],
    [/^assets\/cutouts\/[^/]+\.(?:png|webp)$/i, 'cutout', '透明抠像素材'],
    [/^assets\/laohu-presenter\/(?:rig|pixel)\/[^/]+\.png$/i, 'presenter', '虚拟主讲人序列帧'],
  ];
  for (const [pattern, category, group] of visuals) {
    for (const rel of matching(pattern)) {
      if (!itemMap.has(rel)) add(rel, 'cover', category, group, {
        ...(category !== 'visual' && { hasAlphaHint: true }), ...(category === 'cutout' && { badge: '透明底' }),
      });
    }
  }

  const oldVoice = 'audio/voice_master_48k.wav';
  const voiceMaster = first(v3Master, setup.voicePath, oldVoice);
  const v1Offsets = 'audio/chunk_offsets.json';
  add(voiceMaster, 'voice', 'voice', '配音主干', { name: hasV3 && voiceMaster === v3Master ? 'v3 人声＋音乐主干' : '配音主干', isCurrent: true });
  const legacyChunks = matching(/^audio\/chunks(?:_mp3)?\//);
  const takes = matching(/^sound\/voice_bgm_v3\/chunks\/[^/]+_take[^/]*_raw\.wav$/i);
  const offsets = json(hasV3 ? v3Offsets : v1Offsets);
  const chunkMeta = new Map(array(Array.isArray(offsets) ? offsets : offsets?.chunks).map(row => [row?.id, row]));
  if (hasV3) {
    for (const rel of [oldVoice, v1Offsets, ...legacyChunks]) {
      if (rel !== voiceMaster) archive(rel, 'voice', 'voice', '旧版配音');
    }
  } else add(v1Offsets, 'brief', 'planning', '制作规划');
  for (const rel of takes) archive(rel, 'voice', 'voice', '备选录音');

  const chunkPaths = hasV3 ? v3Chunks :
    matching(/^audio\/(?:chunks_mp3\/v\d+\.mp3|chunks\/v\d+\.wav)$/i);
  const chunkById = new Map();
  for (const rel of chunkPaths) {
    const id = /^(v\d+)/i.exec(path.posix.basename(rel))[1].toLowerCase();
    if (!chunkById.has(id) || /\.mp3$/i.test(rel)) chunkById.set(id, rel);
  }
  const voiceChunks = [];
  for (const id of [...chunkById.keys()].sort(compare)) {
    const v3Chunk = voiceDir + '/chunks/' + id;
    const rel = chunkById.get(id);
    const prompt = hasV3 ? v3Chunk + '.txt' : 'audio/prompts/' + id + '.txt';
    const metadata = hasV3 ? v3Chunk + '.meta.json' : 'audio/chunks/' + id + '.meta.json';
    const otherAudio = hasV3 ? v3Chunk + '_preview.mp3' : 'audio/chunks/' + id + '.wav';
    if (!hasV3 && otherAudio !== rel) archive(otherAudio, 'voice', 'voice', '配音原始录音');
    const data = chunkMeta.get(id) ?? {};
    const t0 = number(data.start_sec, data.t0, data.start);
    const duration = number(data.dur_sec, data.duration_sec, data.duration);
    const t1 = number(data.end_sec, data.t1, data.end, duration === undefined ? undefined : t0 + duration);
    const lufs = number(data.lufs_after, data.lufs_raw, data.lufs);
    const numberInOrder = Number(id.slice(1));
    const title = data.title || id;
    const meta = [data.act, duration === undefined ? null : duration.toFixed(2) + ' 秒',
      lufs === undefined ? null : lufs + ' LUFS'].filter(Boolean).join(' · ');
    const row = add(rel, 'voice', 'voice', '分段配音', {
      name: title, number: numberInOrder, t0, t1, act: data.act, ...(meta && { meta }),
      companionUrls: companions([[prompt, '本段提示词'], [metadata, '本段元数据'],
        ...(hasV3 ? [[otherAudio, '本段压缩预览']] : [])]),
    });
    for (const source of [prompt, metadata, ...(hasV3 ? [otherAudio] : [])]) {
      add(source, 'voice', 'voice', '分段配音附件', {}, { inStage: false });
    }
    if (row && t0 >= 0 && t1 > t0) voiceChunks.push({ id, number: numberInOrder, title, t0, t1, url: row.url, rel });
  }

  const sheets = matching(/^qa\/sheets\/[^/]+\.png$/i).map(rel => files.get(rel)).sort(newest);
  const planned = new Map(array(plan?.scenes).map(shot => [shot?.id, shot]));
  const timed = new Map(array(clock.shots).map(shot => [shot.id, shot]));
  const sceneSources = matching(/^scenes\/s\d+\.js$/i);
  const scenes = [];
  for (const rel of sceneSources) {
    const id = path.posix.basename(rel, path.extname(rel));
    const shot = timed.get(id), info = planned.get(id) || {};
    const numberInOrder = number(info.index, shot?.index) ?? Number(id.slice(1));
    const title = setup.labels?.[id] || shot?.title || info.title || id;
    const act = shot?.act ?? info.act, climate = shot?.climate ?? info.climate;
    const t0 = shot?.t0, t1 = shot?.t1;
    const sceneName = new RegExp('(?:^|_)' + id + '(?=_|\\.)', 'i');
    const faceSheets = sheets.filter(row => sceneName.test(path.posix.basename(row.rel)));
    const sheet = faceSheets.find(row => /^qa\/sheets\/sheet_/i.test(row.rel));
    const hero = array(info.hero_assets).filter(rel => typeof rel === 'string' && img.test(rel) && files.has(rel));
    const thumbnail = sheet ? projectUrl(sheet.rel) : hero[0] ? projectUrl(hero[0]) : undefined;
    add(rel, 'motion', 'scene', '场景脚本', {
      id, name: title, number: numberInOrder, act, climate, t0, t1, thumbnail,
      companionUrls: companions([[rel, '场景代码'], ...faceSheets.map(row => [row.rel, '质检 · ' + path.posix.basename(row.rel)]),
        ...hero.map(asset => [asset, '主视觉 · ' + path.posix.basename(asset)])]),
    });
    if (t0 >= 0 && t1 > t0) scenes.push({
      id, number: numberInOrder, title, act, climate, t0, t1, thumbnail, sheetUrl: sheet && projectUrl(sheet.rel), rel,
    });
  }
  scenes.sort((a, b) => a.t0 - b.t0 || a.number - b.number);

  add(v3Master, 'music', 'music', '联合音乐主干', {
    id: v3Master + '#music', name: 'v3 人声＋纯器乐联合主干', badge: '方案 B1 · 一体生成',
    isCurrent: true, companionUrls: companions([[v3Bible, '联合生成总纲']]),
  }, { alias: true });
  for (const rel of matching(/^sound\/bgm[^/]*\/.*\.(?:wav|mp3|m4a)$/i)) {
    if (hasV3) archive(rel, 'music', 'music', '旧版配乐');
    else add(rel, 'music', 'music', '独立配乐');
  }

  const cueV3 = 'sound/cue-events-v3.json', cueV1 = 'sound/cue-events.json';
  const cueFile = first(cueV3, cueV1);
  if (cueFile === cueV3) archive(cueV1, 'sfx', 'sfx', '旧版音效落点');
  const cues = array(json(cueFile)?.cues).filter(c => c && !c.muted);
  const usage = new Map(), markers = [];
  for (const cue of cues) {
    const t = number(cue.t_v3 ?? cue.t);
    if (typeof cue.id !== 'string') continue;
    const stats = usage.get(cue.id) ?? { usageCount: 0, sampleTimes: [] };
    stats.usageCount++;
    if (t >= 0) {
      stats.sampleTimes.push(t);
      if (t <= clock.duration) markers.push({ t, id: cue.id, scene: cue.scene, note: cue.note });
    }
    usage.set(cue.id, stats);
  }
  const sfxFiles = matching(/^sound\/sfx\/[^/]+\.(?:wav|mp3|ogg)$/i);
  add(cueFile, 'sfx', 'sfx', '音效落点', { name: '动作音效落点表 · ' + cues.length + ' 条' });
  for (const rel of sfxFiles) {
    const { usageCount, sampleTimes } = usage.get(path.posix.basename(rel, path.extname(rel))) ?? { usageCount: 0, sampleTimes: [] };
    add(rel, 'sfx', 'sfx', '独立音效', { usageCount, sampleTimes: sampleTimes.sort((a, b) => a - b).slice(0, 8), meta: '调用 ' + usageCount + ' 次' });
  }
  markers.sort((a, b) => a.t - b.t);
  const sfxMarkers = markers.length <= 1000 ? markers :
    Array.from({ length: 1000 }, (_, i) => markers[Math.round(i * (markers.length - 1) / 999)]);

  const recentMix = ['sound/mix_v3', 'sound/mix'].find(dir => paths.some(rel => rel.startsWith(dir + '/')));
  const mixDir = /^sound\/mix(?:_v3)?\/mix-master\.wav$/.test(setup.mix ?? '') && files.has(setup.mix)
    ? path.posix.dirname(setup.mix) : recentMix;
  const mix = first(setup.mix, mixDir && mixDir + '/mix-master.wav');
  const receipt = first(setup.mixReceipt, mixDir && mixDir + '/mix-report.json');
  const levels = mixMetrics(json(receipt));
  const mixFiles = {
    'voice_bgm.wav': '主干分轨', 'voice.wav': '主干分轨',
    'bgm.wav': '配乐分轨', 'sfx.wav': '独立音效分轨', 'mix-report.json': '终混质检报告',
  };
  add(mix, 'mix', 'mix', '终混与分轨', { name: '当前终混母带', isCurrent: true });
  if (mixDir) for (const [name, title] of Object.entries(mixFiles)) {
    const rel = mixDir + '/' + name;
    if (rel !== mix) add(rel, 'mix', 'mix', '终混与分轨', { name: title });
  }
  if (receipt && !itemMap.has(receipt)) add(receipt, 'mix', 'mix', '终混与分轨', { name: '终混质检报告' });
  for (const rel of matching(/^sound\/mix(?:_v3|_v2_bgm)?\//)) {
    if (!rel.startsWith(mixDir + '/') && !itemMap.has(rel)) archive(rel, 'mix', 'mix', '旧版混音');
  }

  const exportOrder = ['out/final.mp4', 'out/final-1080p.mp4', 'out/final-nosub-1080p.mp4', 'out/silent-no-sub-1080p.mp4'];
  const exportPaths = matching(/^out\/[^/]+\.mp4$/i);
  const ordered = [...exportOrder.filter(rel => files.has(rel)), ...exportPaths.filter(rel => !exportOrder.includes(rel))];
  const newestSource = paths.reduce((time, rel) => rel === 'timeline.js' || rel === setup.subtitles ||
    rel === setup.mix || /^(?:scenes|shared)\/.*\.(?:m?js|css)$/i.test(rel) ? Math.max(time, files.get(rel).mtimeMs) : time, 0);
  const exports = ordered.map(rel => add(rel, 'export', 'export', '导出成品', {
    isCurrent: rel === exportFile ? Boolean(exportCurrent) : files.get(rel).mtimeMs >= newestSource,
  }));
  const abReview = 'out/ab-test-review.html';
  archive(abReview, 'export', 'html', '备选对比', { badge: 'A/B 对比' });
  for (const rel of matching(/^out\/ab_test\/.*\.(?:mp4|m4a)$/i)) archive(rel, 'export', 'export', '备选对比');
  const htmlReviews = matching(/^out\/[^/]+\.html$/i).map(rel => history.get(rel) ??
    add(rel, 'export', 'html', '交互审听页')).sort((a, b) => Number(Boolean(a.isHistory)) - Number(Boolean(b.isHistory)) || newest(a, b));
  for (const { rel } of sheets) add(rel, 'export', 'qa', '质检联系表', {}, { inStage: /^qa\/sheets\/recheck_/i.test(rel) });

  for (const rel of paths) {
    if (itemMap.has(rel) || history.has(rel)) continue;
    if (rel.startsWith('qa/')) add(rel, 'export', 'qa', '工程质检', {}, { inStage: false });
    else if (rel.startsWith('out/')) add(rel, 'export', 'export', '其他导出文件', {}, { inStage: false });
    else if (rel.startsWith('sound/sfx/')) add(rel, 'sfx', 'sfx', '音效附件', {}, { inStage: false });
    else if (fileKind(rel) === 'srt') add(rel, 'srt', 'subtitle', '字幕附件', {}, { inStage: false });
    else if (/^(?:audio|sound\/voice_bgm_v3)\//.test(rel)) add(rel, 'voice', 'voice', '配音附件', {}, { inStage: false });
    else if (img.test(rel)) add(rel, 'cover', 'visual', '其他视觉素材', {}, { inStage: false });
    else add(rel, 'brief', 'planning', '工程文件', {}, { inStage: false });
  }
  const items = [...itemMap.values()];
  const countByCategory = new Map();
  for (const { category } of items) countByCategory.set(category, (countByCategory.get(category) ?? 0) + 1);
  const categories = Object.entries(categoriesInOrder).flatMap(([id, label]) => {
    const count = countByCategory.get(id);
    return count ? [{ id, label, count }] : [];
  });
  const metrics = {
    totalFiles: files.size, inputCount: stageAssets.input.length, planningCount: stageAssets.brief.length,
    visualCount: countByCategory.get('visual') ?? 0, keyframeCount: countByCategory.get('keyframe') ?? 0,
    sceneCount: sceneSources.length, voiceChunkCount: chunkById.size, sfxFileCount: sfxFiles.length,
    sfxCueCount: cues.length, captionCount: files.size ? captions.length : 0,
    qaSheetCount: sheets.length, exportCount: exports.length, htmlReviewCount: htmlReviews.length,
    historyCount: history.size, ...levels, lastUpdatedMs: files.size ? Math.max(...[...files.values()].map(row => row.mtimeMs)) : null,
  };
  const stageCounts = Object.fromEntries(Object.entries(labels).map(([id, label]) => {
    const total = id === 'motion' && files.size ? array(clock.shots).length || null : null;
    return [id, { count: stageAssets[id].length, total, label }];
  }));
  const recentActivity = items.filter(row => row.kind !== 'other' && !/_preview\.mp3$/i.test(row.rel) &&
    !(row.group === '分段配音附件' && /\.(?:meta\.json|txt)$/i.test(row.rel)) &&
    !(row.group === '识别原始数据' && row.size > 1024 * 1024)).sort(newest).slice(0, 30).map(
    ({ rel, name, stageId, group, kind, url, rawUrl, size, mtimeMs, badge }) =>
      ({ rel, name, stageId, group, kind, url, rawUrl, size, mtimeMs, ...(badge && { badge }) }));
  const tracks = clock.duration > 0 && (scenes.length || voiceChunks.length || mix || sfxMarkers.length) ? {
    readOnly: true, duration: clock.duration, scenes, voiceChunks, sfxMarkers,
    hasMix: Boolean(mix), mixUrl: mix ? projectUrl(mix) : null, mixLabel: mix ? '当前终混母带' : null,
  } : null;
  return {
    hasArtifacts: files.size > 0, generatedAtMs: Date.now(), metrics, stageCounts, categories, items,
    history: [...history.values()].sort(newest), exports, htmlReviews, stageAssets, recentActivity, tracks,
  };
}
