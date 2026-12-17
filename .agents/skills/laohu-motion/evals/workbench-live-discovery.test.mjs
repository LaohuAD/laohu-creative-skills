import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readClock, readSetup, snapshot, visibleProjectFile, workbenchModel } from '../templates/runtime/production-workbench/model.mjs';
import { scanFingerprint } from '../templates/runtime/production-workbench/workspace-scan.mjs';

const cache = fileURLToPath(new URL('../../../../.cache/tmp/', import.meta.url));
const referenceRoot = process.env.LAOHU_WORKBENCH_LIVE_FIXTURE;

function fixture(t) {
  fs.mkdirSync(cache, { recursive: true });
  const container = fs.mkdtempSync(path.join(cache, 'live-discovery-'));
  t.after(() => fs.rmSync(container, { recursive: true, force: true }));
  const root = path.join(container, 'project');
  fs.mkdirSync(root);
  function put(rel, data = '', parent = root) {
    const file = path.join(parent, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
    return file;
  }
  return { root, container, put };
}

function model(root) {
  const setup = readSetup(root);
  return workbenchModel(root, setup, snapshot(root, setup), {});
}

test('empty workspaces keep all stages waiting and expose no synthetic artifacts', async t => {
  const { root } = fixture(t);
  const m = await model(root);
  assert.deepEqual(m.stageReports, {});
  assert.equal(m.workspace.hasArtifacts, false);
  assert.equal(m.workspace.tracks, null);
  for (const value of Object.values(m.workspace.metrics)) assert.ok(value === 0 || value === null);
  assert.equal(Object.keys(m.workspace.stageCounts).length, 10);
  for (const item of Object.values(m.workspace.stageCounts)) assert.equal(item.count, 0);
  for (const item of Object.values(m.workspace.stageAssets)) assert.deepEqual(item, []);
  for (const key of ['categories', 'items', 'history', 'exports', 'htmlReviews', 'recentActivity']) {
    assert.deepEqual(m.workspace[key], [], key);
  }
  assert.equal(m.stages.length, 10);
  assert.ok(m.stages.every(stage => stage.state === 'waiting'));
});

test('project visibility and scanning reject private paths and symlink escapes', async t => {
  const { root, container, put } = fixture(t);
  const allowed = ['shared/theme.js', 'scenes/s01.js', 'audio/subtitles_zh_v3.srt',
    'sound/mix_v3/mix-master.wav', 'input/script.txt'];
  const blocked = ['.env', '.env.local', '.cache/foo.js', 'shared/.hidden.js', 'sound/key.pem', 'audio/keys.P12',
    'shared/node_modules/test.js', 'sound/vendor/test.js'];
  for (const rel of [...allowed, ...blocked]) put(rel);
  const outside = put('project-elsewhere/secret.txt', 'external', container);
  put('secret.txt', 'external', container);
  fs.symlinkSync(outside, path.join(root, 'input/escape.txt'));
  fs.symlinkSync(path.dirname(outside), path.join(root, 'input/escape-dir'));
  fs.symlinkSync(path.join(root, '.cache/foo.js'), path.join(root, 'shared/alias.js'));
  fs.symlinkSync(path.join(root, 'shared/theme.js'), path.join(root, 'shared/local.js'));
  put('input/a/b/c/d.txt');
  const setup = readSetup(root);
  for (const rel of [...allowed, 'shared/local.js']) assert.equal(visibleProjectFile(root, setup, rel), path.join(root, rel));
  for (const rel of [...blocked, '../secret.txt', 'input/escape.txt', 'input/escape-dir/secret.txt', 'shared/alias.js']) {
    assert.equal(visibleProjectFile(root, setup, rel), null, rel);
  }
  const before = scanFingerprint(root);
  put('project-elsewhere/secret.txt', 'external update', container);
  put('.cache/foo.js', 'private update');
  put('input/a/b/c/d.txt', 'outside the discovery depth');
  assert.equal(scanFingerprint(root), before);
  const { workspace } = await model(root);
  const paths = new Set(workspace.items.map(item => item.rel));
  for (const rel of [...allowed, 'shared/local.js']) assert.ok(paths.has(rel), rel);
  for (const rel of [...blocked, 'input/escape.txt', 'input/escape-dir/secret.txt', 'shared/alias.js', 'input/a/b/c/d.txt']) {
    assert.ok(!paths.has(rel), rel);
  }
});

test('live discovery builds timed stages, evidence, and a fresh revision from real files', async t => {
  const { root, put } = fixture(t);
  const initial = [
    { id: 's01', index: 1, start: 0, end: 4, title: '第一幕', act: '开场', climate: 'paper', hero_assets: ['assets/gen/hero.png'] },
    { id: 's02', index: 2, start: 4, end: 10, title: '第二幕', act: '终章', climate: 'darkroom', hero_assets: ['assets/gen/hero.png'] },
  ];
  put('timeline-plan.json', { duration_exact_sec: 10, scenes: initial });
  put('timeline.js', 'export const DURATION=10, SCENES=' + JSON.stringify(initial) + ';');
  put('shared/time-warp-v3.js', 'export const DUR_V3=12; export const mapV1ToV3=t=>t<=4?t*1.25:5+(t-4)*7/6;');
  put('input/script.txt', 'project script');
  put('input/registered.txt', 'registered script');
  put('.showreel-progress/workbench.json', { userInputs: [{ file: 'input/registered.txt', name: '已登记原稿' }] });
  put('.showreel-progress/status.json', { stages: [
    { id: 'style', status: 'ready', message: '画面已复核', completed: ['主视觉'], done: 1, total: 1 },
    { id: 'scenes', status: 'ready', message: '场景样片已审阅' },
  ] });
  for (const rel of ['assets/gen/hero.png', 'assets/ip/avatar.png', 'assets/tiers/hero.png', 'assets/laohu-presenter/rig/01.png',
    'scenes/s01.js', 'scenes/s02.js', 'qa/pilot-golden-s01.png', 'qa/pilot/s02.png', 'qa/sheets/sheet_s01.png',
    'qa/sheets/sheet_s01_phone_v2.png', 'qa/sheets/recheck_s01_rack.png']) put(rel);
  fs.utimesSync(path.join(root, 'qa/sheets/sheet_s01.png'), 100, 100);
  fs.utimesSync(path.join(root, 'qa/sheets/sheet_s01_phone_v2.png'), 200, 200);
  const voice = 'sound/voice_bgm_v3/';
  for (const rel of ['voice_bgm_master_48k.wav', 'vbm-master-bible.md', 'chunks/v10_raw.wav',
    'chunks/v02_raw.wav', 'chunks/v02_take2_raw.wav', 'chunks/v02.txt', 'chunks/v02.meta.json']) put(voice + rel);
  put(voice + 'chunk_offsets_v3.json', { chunks: [
    { id: 'v02', title: '第二段', act: '开场', start_sec: 0.2, end_sec: 5, dur_sec: 4.8, lufs_after: -18.6 },
    { id: 'v10', title: '第十段', start_sec: 5, end_sec: 12 },
  ] });
  const activeSrt = 'audio/subtitles_zh_v3.srt';
  put(activeSrt, '1\n00:00:10,000 --> 00:00:11,900\n这一句位于 v3 的片尾。\n');
  put('audio/asr/verbatim-diff-report.json', { differences: 0 });
  put('audio/asr/words_aligned.json', ' '.repeat(1024 * 1024 + 1));
  for (const rel of ['audio/voice_master_48k.wav', 'audio/chunks_mp3/v02.mp3', 'audio/chunks/v02.wav',
    'audio/subtitles_zh.srt', 'sound/bgm/old.mp3', 'sound/sfx/hit.wav', 'sound/sfx/tick.ogg',
    'sound/mix_v3/mix-master.wav', 'sound/mix_v3/voice_bgm.wav', 'sound/mix_v3/sfx.wav', 'sound/mix/mix-master.wav',
    'out/ab_test/alternate.m4a']) put(rel);
  put('sound/cue-events.json', { cues: [{ id: 'hit', t: 1 }] });
  put('sound/cue-events-v3.json', { cues: [
    { id: 'hit', t: 1, t_v3: 2, scene: 's01', note: '落点' },
    { id: 'hit', t: 4, muted: true }, { id: 'tick', t: 3 }, { id: 'hit', t_v3: 8, scene: 's02' },
  ] });
  put('sound/mix_v3/mix-report.json', {
    audio_qa: { analysis: { integratedLufs: -13.8, truePeakDbfs: -1.4, loudnessRangeLu: 3.5 } },
    mastering: { pass1: { normalization_type: 'dynamic' }, pass2: { normalization_type: 'linear', output_i: '-13.77' } },
    outputs: { mix_master: { ebur128: { integrated_lufs: -13.77, true_peak_dbtp: -1.5 } } },
  });
  put('out/final-nosub-1080p.mp4');
  put('out/final-1080p.mp4');
  put('out/preview-audition.html');
  put('out/ab-test-review.html');

  const m = await model(root);
  const w = m.workspace;
  assert.equal(m.duration, 12);
  assert.equal(m.draft, false);
  assert.equal(m.shots[0].t1, 5);
  assert.equal(m.shots[1].title, '第二幕');
  assert.equal(m.captions.length, 1);
  assert.equal(w.hasArtifacts, true);
  assert.equal(w.tracks.readOnly, true);
  assert.deepEqual(w.tracks.scenes.map(row => [row.id, row.t0, row.t1]), [['s01', 0, 5], ['s02', 5, 12]]);
  assert.equal(w.tracks.scenes[0].thumbnail, '/project/qa/sheets/sheet_s01_phone_v2.png');
  assert.equal(w.tracks.scenes[1].thumbnail, '/project/assets/gen/hero.png');
  assert.deepEqual(w.stageAssets.motion[0].companionUrls.map(row => row.kind), ['code', 'image', 'image', 'image', 'image']);
  assert.deepEqual(w.tracks.voiceChunks.map(row => row.id), ['v02', 'v10']);
  assert.match(w.stageAssets.voice.find(row => row.number === 2).meta, /开场 · 4.80 秒 · -18.6 LUFS/);
  assert.equal(w.stageAssets.voice.find(row => row.number === 2).companionUrls.length, 2);
  assert.equal(w.stageAssets.music[0].id, voice + 'voice_bgm_master_48k.wav#music');
  assert.deepEqual(w.stageAssets.srt.map(row => row.rel), [activeSrt, 'audio/asr/verbatim-diff-report.json']);
  const hits = w.stageAssets.sfx.find(row => row.rel === 'sound/sfx/hit.wav');
  assert.equal(hits.usageCount, 2);
  assert.deepEqual(hits.sampleTimes, [2, 8]);
  assert.deepEqual(w.tracks.sfxMarkers.map(row => row.t), [2, 3, 8]);
  assert.equal(w.metrics.sfxCueCount, 3);
  assert.equal(w.metrics.lufs, -13.8);
  assert.equal(w.metrics.truePeak, -1.4);
  assert.equal(w.metrics.lra, 3.5);
  assert.equal(w.metrics.normalizationType, 'linear');
  assert.equal(w.tracks.mixUrl, '/project/sound/mix_v3/mix-master.wav');
  assert.match(m.stages.find(row => row.id === 'mix').note, /-13.8 LUFS · -1.4 dBTP/);
  assert.equal(m.exported, '/project/out/final-1080p.mp4');
  assert.equal(w.exports[0].isCurrent, true);
  assert.deepEqual(w.exports.map(row => row.rel), ['out/final-1080p.mp4', 'out/final-nosub-1080p.mp4']);
  assert.equal(w.htmlReviews[0].url, '/__scene/out/preview-audition.html');
  assert.equal(w.htmlReviews[0].rawUrl, '/project/out/preview-audition.html');
  assert.equal(w.htmlReviews[1].badge, 'A/B 对比');
  assert.equal(w.stageAssets.export.at(-1).rel, 'qa/sheets/recheck_s01_rack.png');
  assert.equal(w.stageAssets.cover[0].badge, '先导黄金帧');
  assert.equal(w.stageAssets.cover.at(-1).category, 'presenter');
  assert.equal(m.materials.inputs.find(row => row.file === 'input/script.txt').stamp, null);
  assert.equal(m.materials.inputs.find(row => row.file === 'input/script.txt').source, 'project-dir');
  assert.equal(m.materials.inputs.filter(row => row.file === 'input/registered.txt').length, 1);
  assert.ok(m.materials.inputs.find(row => row.file === 'input/registered.txt').stamp);
  assert.deepEqual(m.stageReports.cover, { status: 'ready', message: '画面已复核', completed: ['主视觉'], done: 1, total: 1 });
  for (const id of ['input', 'cover', 'motion', 'music', 'sfx', 'export']) {
    assert.equal(m.stages.find(row => row.id === id).state, 'ready', id);
  }
  assert.match(m.stages.find(row => row.id === 'cover').note, /画面已复核/);
  const history = new Set(w.history.map(row => row.rel));
  for (const rel of [voice + 'chunks/v02_take2_raw.wav', 'audio/chunks/v02.wav', 'audio/chunks_mp3/v02.mp3',
    'audio/subtitles_zh.srt', 'sound/bgm/old.mp3', 'sound/cue-events.json', 'sound/mix/mix-master.wav',
    'out/ab-test-review.html', 'out/ab_test/alternate.m4a']) assert.ok(history.has(rel), rel);
  assert.ok(w.items.every(row => !history.has(row.rel)));
  assert.equal(new Set(w.items.map(row => row.rel)).size, w.items.length);
  assert.ok(w.recentActivity.length > 0 && w.recentActivity.length <= 30);
  assert.ok(w.recentActivity.every((row, i, rows) => i === 0 || row.mtimeMs <= rows[i - 1].mtimeMs));
  assert.ok(w.recentActivity.some(row => row.rel === 'out/final-1080p.mp4'));
  assert.ok(w.recentActivity.every(row => !row.rel.endsWith('.meta.json')));
  assert.match(scanFingerprint(root), /^[a-f0-9]{16}$/);
  const fingerprint = scanFingerprint(root);
  put('qa/sheets/sheet_s02.png');
  assert.notEqual(scanFingerprint(root), fingerprint);
  assert.notEqual(snapshot(root, readSetup(root)).revision, m.revision);
  assert.equal(snapshot(root, readSetup(root)).renderRevision, m.renderRevision);
});

test('planned clocks stay draft and recorded failures override scanned readiness', async t => {
  const { root, put } = fixture(t);
  put('timeline-plan.json', { duration_sec: 6, fps: 24, scenes: [{ id: 's01', start: 0, end: 6, title: '待制作' }] });
  put('scenes/s01.js', 'export {};');
  put('audio/final.wav');
  put('audio/mix.json', { master: { integratedLUFS: '-14', truePeakDbTP: 0, loudnessRangeLU: 2 } });
  const m = await model(root);
  assert.equal(m.duration, 6);
  assert.equal(m.fps, 24);
  assert.equal(m.draft, true);
  assert.equal(m.stages.find(row => row.id === 'motion').state, 'partial');
  assert.equal(m.workspace.metrics.lufs, -14);
  assert.equal(m.workspace.metrics.truePeak, 0);
  put('.showreel-progress/status.json', { stages: [{ id: 'scenes', status: 'failed', message: '渲染失败' }] });
  put('timeline.js', 'export const DUR=0;');
  const failed = await model(root);
  assert.equal(failed.duration, 6);
  assert.equal(failed.stages.find(row => row.id === 'motion').state, 'rework');
  assert.match(failed.stages.find(row => row.id === 'motion').note, /渲染失败/);
  put('shared/time-warp-v3.js', 'throw new Error("legacy clock must not import the warp");');
  put('timeline.js', 'export const DUR=5, SHOTS=[{id:"native",t0:0,t1:5}], DURATION=10, SCENES=[];');
  assert.deepEqual((await readClock(root)).shots, [{ id: 'native', t0: 0, t1: 5 }]);
});

test('legacy chunks use reviewed MP3 files and keep raw duplicates in history', async t => {
  const { root, put } = fixture(t);
  put('timeline.js', 'export const DUR=8, SHOTS=[];');
  const activeVoice = 'audio/voice_master_48k.wav';
  const chunk = 'audio/chunks_mp3/v01.mp3', raw = 'audio/chunks/v01.wav';
  for (const rel of [activeVoice, chunk, raw, 'audio/prompts/v01.txt', 'sound/bgm/track.m4a',
    'sound/mix/mix-master.wav', 'sound/mix_v2_bgm/mix-master.wav']) put(rel);
  put('sound/voice_bgm_v3/vbm-master-bible.md', 'unrendered co-generation plan');
  put('audio/chunk_offsets.json', { chunks: [{ id: 'v01', title: '旧版旁白', start_sec: 0, end_sec: 8 }] });
  put('sound/mix/mix-report.json', { outputs: { mix_master: { ebur128: {
    integrated_lufs: -16, true_peak_dbtp: -2, lra_lu: 3,
  } } } });
  put('sound/cue-events.json', { cues: [{ t: 4, id: 'tap' }] });
  const m = await model(root);
  const w = m.workspace;
  assert.equal(m.voice.url, '/project/' + activeVoice);
  assert.equal(w.metrics.voiceChunkCount, 1);
  assert.equal(w.tracks.voiceChunks[0].rel, chunk);
  assert.equal(w.stageAssets.voice.find(row => row.rel === chunk).companionUrls[0].rel, 'audio/prompts/v01.txt');
  assert.equal(w.stageAssets.music[0].rel, 'sound/bgm/track.m4a');
  assert.equal(w.metrics.sfxCueCount, 1);
  assert.equal(w.tracks.mixUrl, '/project/sound/mix/mix-master.wav');
  assert.equal(w.metrics.lufs, -16);
  assert.equal(w.metrics.truePeak, -2);
  assert.ok(w.history.some(row => row.rel === raw));
  assert.ok(w.history.some(row => row.rel === 'sound/mix_v2_bgm/mix-master.wav'));
  assert.ok(!w.items.some(row => row.rel === raw));
});

test('reads the reference production in place', { skip: !referenceRoot || !fs.existsSync(referenceRoot) }, async t => {
  const m = await model(referenceRoot);
  const w = m.workspace;
  assert.ok(m.duration > 1057);
  assert.equal(m.captions.length, 345);
  assert.equal(w.metrics.sceneCount, 26);
  assert.equal(w.metrics.voiceChunkCount, 18);
  assert.equal(w.metrics.sfxFileCount, 12);
  assert.equal(w.metrics.sfxCueCount, 333);
  assert.ok(w.exports.length >= 3);
  assert.ok(w.htmlReviews.length >= 2);
  assert.equal(w.metrics.lufs, -13.8);
  t.diagnostic(JSON.stringify({
    duration: m.duration, captions: m.captions.length, scenes: w.metrics.sceneCount, voiceChunks: w.metrics.voiceChunkCount,
    sfxFiles: w.metrics.sfxFileCount, sfxCues: w.metrics.sfxCueCount, exports: w.exports.length, htmlReviews: w.htmlReviews.length,
    lufs: w.metrics.lufs, truePeak: w.metrics.truePeak, lra: w.metrics.lra, normalizationType: w.metrics.normalizationType,
  }));
});
