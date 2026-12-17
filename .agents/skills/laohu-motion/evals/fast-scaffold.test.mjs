import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {webcrypto} from 'node:crypto';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {contactSheet, makeScenes, parseSrt, parseWords, resolveRenderPlan} from '../scripts/fast-scaffold.mjs';
import {resolveNativeCaptionProfile} from '../templates/runtime/native-presentation/captions.mjs';

globalThis.crypto ??= webcrypto;

const cli = fileURLToPath(new URL('../scripts/fast-scaffold.mjs', import.meta.url));
const cache = fileURLToPath(new URL('../../../../.cache/tmp/', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], {encoding: 'utf8'});
const load = file => import(pathToFileURL(file).href);
const read = file => fs.readFile(file, 'utf8');

async function fixture(t) {
  await fs.mkdir(cache, {recursive: true});
  const root = await fs.mkdtemp(path.join(cache, 'fast-scaffold-'));
  t.after(() => fs.rm(root, {recursive: true, force: true}));
  return root;
}

const SRT = '\uFEFF1\r\n00:00:00,000 --> 00:00:00,350\r\n宏观定调，\r\nSet the scene.\r\n\r\n' +
  '2\r\n00:00:00,350 --> 00:00:00,800\r\n下一步：看这里！。';
const WORDS = [{text: '宏观', start: 0, end: 0.2}, {word: '定调。', start: 0.2, end: 0.35}];

test('parses SRT and ASR cue timing and preserves meaningful punctuation', () => {
  assert.deepEqual(parseSrt(SRT), [
    {start: 0, end: 0.35, zh: '宏观定调', en: 'Set the scene.'},
    {start: 0.35, end: 0.8, zh: '下一步：看这里！', en: ''},
  ]);
  assert.deepEqual(parseSrt('00:00:00.000 --> 00:00:01.500 X1:0\nHello, there!\n你好——、'), [
    {start: 0, end: 1.5, zh: '你好——', en: 'Hello, there!'},
  ]);
  assert.throws(() => parseSrt('00:00:01,000 --> 00:00:00,500\n无效'), /interval/u);
  const expected = [{word: '宏观', start: 0, end: 0.2}, WORDS[1]];
  assert.deepEqual(parseWords(JSON.stringify(WORDS)), expected);
  assert.deepEqual(parseWords(JSON.stringify({segments: [{words: [...WORDS].reverse()}]})), expected);
  assert.throws(() => parseWords(JSON.stringify([{word: 'bad', start: 1, end: 0}])), /Invalid ASR word/u);
});

test('starts and ends every scene on the project clock', () => {
  const scenes = makeScenes(undefined, 30);
  assert.deepEqual(scenes.map(({start, end}) => [start, end]), [[0, 7.5], [7.5, 15], [15, 23], [23, 30]]);
  assert.throws(() => makeScenes('a:0:7:开头,b:8:30:结束', 30), /contiguous/u);
  assert.throws(() => makeScenes('a:0:7:开头,A:7:30:结束', 30), /unique/u);
  assert.throws(() => makeScenes('a:0:7:开头', 30), /project duration/u);
});

test('init copies inputs and fonts, writes valid ES modules, and protects an existing scaffold', async t => {
  const root = await fixture(t);
  const project = path.join(root, '项目 with spaces');
  const captions = path.join(root, 'caption file.srt');
  const words = path.join(root, 'words from ASR.json');
  await Promise.all([fs.writeFile(captions, SRT), fs.writeFile(words, JSON.stringify(WORDS))]);
  const args = ['init', '--project', project, '--title', '</script> 标题', '--srt', captions, '--words', words,
    '--scenes', 's01:0:.35:开头,s02:.35:.8:结束'];
  const result = run(...args);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).scenes, ['s01', 's02']);
  const timelinePath = path.join(project, 'timeline.js');
  const clock = await load(timelinePath);
  assert.deepEqual([clock.FPS, clock.WIDTH, clock.HEIGHT, clock.DUR, clock.TITLE], [30, 1920, 1080, 0.8, '</script> 标题']);
  assert.deepEqual(clock.SUBTITLES, parseSrt(SRT));
  assert.deepEqual(clock.WORDS, parseWords(JSON.stringify(WORDS)));
  assert.equal(clock.activeScene(0.35).id, 's02');
  assert.equal(clock.activeScene(0.8).id, 's02');
  assert.equal(clock.activeSubtitle(0.35).en, '');
  assert.equal(clock.activeSubtitle(0.8), null);
  assert.equal(clock.clamp01(-1), 0);
  assert.equal(clock.easeOutCubic(1), 1);
  assert.equal(clock.easeInOutCubic(0.5), 0.5);
  assert.equal(clock.spring(0), 0);
  assert.equal(clock.segProgress(5, 0, 10), 0.5);

  assert.equal(await read(path.join(project, 'input/caption file.srt')), SRT);
  assert.equal(await read(path.join(project, 'input/words.json')), JSON.stringify(WORDS));
  const fontDir = path.join(project, 'fonts');
  const fonts = await fs.readdir(fontDir);
  assert.deepEqual(fonts, ['JetBrainsMono-VF.ttf', 'LXGWWenKai-Regular.ttf', 'MaShanZheng-Regular.ttf',
    'NotoSerifSC-VF.ttf', 'SourceHanSansCN-700.ttf', 'fonts.css'].sort());
  const fontCss = await read(path.join(fontDir, 'fonts.css'));
  assert.equal([...fontCss.matchAll(/font-display: block/gu)].length, 5);
  for (const font of fonts.filter(name => name.endsWith('.ttf'))) {
    assert.ok((await fs.stat(path.join(fontDir, font))).size > 0);
    assert.ok(fontCss.includes(font));
  }
  for (const entry of ['timeline.js', 'scenes/s01.js', 'scenes/s02.js', 'shared/theme.js', 'shared/subtitle-bar.js']) {
    const file = path.join(project, entry);
    const syntax = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8'});
    assert.equal(syntax.status, 0, syntax.stderr);
  }
  const scene = path.join(project, 'scenes/s01.js');
  assert.equal((await load(scene)).drawScene.length, 7);
  const html = await read(path.join(project, 'index.html'));
  const inline = /<script type="module">([^]*?)<\/script>/u.exec(html);
  assert.ok(inline);
  const syntax = spawnSync(process.execPath, ['--input-type=module', '--check'], {input: inline[1], encoding: 'utf8'});
  assert.equal(syntax.status, 0, syntax.stderr);
  assert.match(html, /await document\.fonts\.ready/u);
  assert.match(html, /shared\.ready/u);
  assert.match(html, /drawLockedSubtitle\(subCtx, subCanvas\.width, subCanvas\.height/u);
  assert.match(html, /id="overlay"/u);

  const original = await read(timelinePath);
  const duplicate = run(...args);
  assert.equal(duplicate.status, 1);
  assert.match(duplicate.stderr, /already exists/u);
  assert.equal(await read(timelinePath), original);
  const replace = run(...args, '--overwrite');
  assert.equal(replace.status, 0, replace.stderr);
  assert.equal(await read(timelinePath), original);
});

test('init auto-discovers words and derives captions and duration without SRT or audio', async t => {
  const root = await fixture(t);
  await fs.mkdir(path.join(root, 'input'));
  await fs.writeFile(path.join(root, 'input/words.json'), JSON.stringify(WORDS));
  const result = run('init', '--project', root);
  assert.equal(result.status, 0, result.stderr);
  const clock = await load(path.join(root, 'timeline.js'));
  assert.equal(clock.DUR, 0.35);
  assert.deepEqual(clock.SUBTITLES, [{start: 0, end: 0.35, zh: '宏观定调', en: ''}]);
});

test('generated subtitle bar follows the locked native values at 1080p and 720p', async t => {
  const project = await fixture(t);
  const result = run('init', '--project', project);
  assert.equal(result.status, 0, result.stderr);
  const {SUBTITLE_SPEC, drawLockedSubtitle} = await load(path.join(project, 'shared/subtitle-bar.js'));
  const native = await resolveNativeCaptionProfile('native-16x9-standard', {
    width: 1920, height: 1080, displayLanguages: ['zh', 'en'],
  });
  assert.ok(Object.isFrozen(SUBTITLE_SPEC));
  assert.deepEqual(SUBTITLE_SPEC, {...native.style, id: native.id, color: '#FFFFFF', shadowColor: 'rgba(0, 0, 0, 0.75)'});

  function draw(width, height, zh = '中文') {
    const samples = [];
    const ctx = {
      save() {}, restore() {},
      measureText(text) {
        const size = Number.parseFloat(this.font.split(' ')[1]);
        return {width: size * text.length, fontBoundingBoxAscent: size * 0.8, fontBoundingBoxDescent: size * 0.2};
      },
      strokeText(text, x, y) {
        const {font, lineWidth, strokeStyle, lineJoin, miterLimit, shadowColor, shadowOffsetX,
          shadowOffsetY, shadowBlur} = this;
        samples.push({text, x, y, font, lineWidth, strokeStyle, lineJoin, miterLimit,
          shadowColor, shadowOffsetX, shadowOffsetY, shadowBlur});
      },
      fillText(text) {
        assert.equal(this.fillStyle, '#FFFFFF');
        assert.equal(this.shadowColor, 'transparent');
        assert.equal(samples.at(-1).text, text);
      },
    };
    drawLockedSubtitle(ctx, width, height, {zh, en: 'English.'});
    return samples;
  }

  const [en, zh] = draw(1920, 1080);
  assert.equal(zh.font, '700 48px "Source Han Sans CN VF", "PingFang SC", sans-serif');
  assert.equal(en.font, '700 33.6px "Source Han Sans CN VF", sans-serif');
  assert.equal(zh.lineWidth, 6.5);
  assert.ok(Math.abs(en.lineWidth - 4.55) < 1e-10);
  assert.equal(zh.strokeStyle, '#000000');
  assert.equal(zh.lineJoin, 'round');
  assert.equal(zh.miterLimit, 2);
  assert.equal(zh.shadowBlur, 7);
  assert.ok(Math.abs(zh.shadowOffsetX - Math.cos(-Math.PI / 4) * 5) < 1e-10);
  assert.ok(Math.abs(zh.shadowOffsetY - -Math.sin(-Math.PI / 4) * 5) < 1e-10);
  assert.ok(Math.abs(en.shadowOffsetY - zh.shadowOffsetY * 0.7) < 1e-10);
  const [, preview] = draw(1280, 720);
  for (const field of ['x', 'y', 'lineWidth', 'shadowOffsetX', 'shadowOffsetY', 'shadowBlur']) {
    assert.ok(Math.abs(preview[field] - zh[field] * (2 / 3)) < 1e-10, field);
  }
  assert.ok(zh.y < en.y);
  const long = '字'.repeat(200);
  const [, fit] = draw(1920, 1080, long);
  assert.ok(Number.parseFloat(fit.font.split(' ')[1]) * long.length <= 0.88 * 1920);
});


test('smoke returns a failing JSON report when a project page is missing', async t => {
  const project = await fixture(t);
  const result = run('smoke', '--project', project);
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  assert.equal(report.ok, false);
  assert.deepEqual(report.pageErrors, ['Project index.html is missing']);
  assert.deepEqual(report.failedAssets, []);
  assert.deepEqual(report.frames, []);
});

test('contact sheet probes an MP4 and tiles adaptive 960x540 frames even when the clip is short', async t => {
  for (const binary of ['ffmpeg', 'ffprobe']) {
    if (spawnSync(binary, ['-version']).error?.code === 'ENOENT') {
      t.skip(binary + ' is not installed');
      return;
    }
  }
  const root = await fixture(t);
  for (const duration of [0.2, 0.8]) {
    const file = path.join(root, 'video-' + duration + '.mp4');
    const clip = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=navy:s=64x36:r=15',
      '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000', '-t', String(duration),
      '-c:v', 'libx264', '-c:a', 'aac', file], {encoding: 'utf8'});
    assert.equal(clip.status, 0, clip.stderr);
    const sheet = await contactSheet(file);
    assert.equal(sheet.durationSec, duration);
    assert.deepEqual([sheet.width, sheet.height], [64, 36]);
    assert.equal(sheet.audioStreams.length, 1);
    assert.equal(sheet.audioStreams[0].codec_name, 'aac');
    assert.equal(sheet.layout.tileWidth, 960);
    assert.equal(sheet.layout.tileHeight, 540);
    assert.equal(sheet.freezeDetect.hasWarnings, false);
    const png = await fs.readFile(sheet.path);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1932, 1092]);
  }
});

test('render plan supports --no-audio, --audio none, and --no-subtitles for silent clean master export', async t => {
  const root = await fixture(t);
  await fs.mkdir(path.join(root, 'input'));
  await fs.writeFile(path.join(root, 'input/draft.wav'), Buffer.from('placeholder'));
  const initRes = run('init', '--project', root, '--duration', '5');
  assert.equal(initRes.status, 0, initRes.stderr);
  const html = await read(path.join(root, 'index.html'));
  assert.match(html, /query\.get\('nosub'\) !== '1'/u);

  const silentClean = await resolveRenderPlan(root, {mode: 'final', 'no-audio': true, 'no-subtitles': true});
  assert.equal(silentClean.audio, null);
  assert.equal(silentClean.silent, true);
  assert.equal(silentClean.subtitles, false);
  assert.equal(silentClean.args.includes('--audio'), false);
  const qIndex = silentClean.args.indexOf('--q');
  assert.ok(qIndex >= 0 && silentClean.args[qIndex + 1] === 'nosub=1');

  const noneAudio = await resolveRenderPlan(root, {mode: 'preview', audio: 'none'});
  assert.equal(noneAudio.audio, null);
  assert.equal(noneAudio.silent, true);
  assert.equal(noneAudio.subtitles, true);

  await assert.rejects(
    resolveRenderPlan(root, {'no-audio': true, audio: 'input/draft.wav'}),
    /--no-audio cannot be combined with --audio/u,
  );
});

test('sync-subtitles atomically updates SUBTITLES and optional WORDS while preserving scenes and duration', async t => {
  const root = await fixture(t);
  const project = path.join(root, 'cake-project');
  const draftSrt = path.join(root, 'draft.srt');
  const finalSrt = path.join(root, 'final.srt');
  const finalWords = path.join(root, 'final-words.json');
  await fs.writeFile(draftSrt, SRT);
  await fs.writeFile(finalSrt, '1\n00:00:00,200 --> 00:00:00,750\n更新后的终版中文，\nUpdated final English.\n');
  await fs.writeFile(finalWords, JSON.stringify([{word: '更新', start: 0.2, end: 0.45}, {word: '终版', start: 0.45, end: 0.75}]));

  const initRes = run('init', '--project', project, '--srt', draftSrt, '--scenes', 's01:0:.4:开场,s02:.4:.8:收尾');
  assert.equal(initRes.status, 0, initRes.stderr);

  const syncRes = run('sync-subtitles', '--project', project, '--srt', finalSrt, '--words', finalWords);
  assert.equal(syncRes.status, 0, syncRes.stderr);
  const receipt = JSON.parse(syncRes.stdout);
  assert.deepEqual(receipt.updated, ['SUBTITLES', 'WORDS']);
  assert.equal(receipt.subtitleCount, 1);
  assert.equal(receipt.wordCount, 2);

  const clock = await import(pathToFileURL(path.join(project, 'timeline.js')).href + '?v=sync');
  assert.equal(clock.DUR, 0.8);
  assert.deepEqual(clock.SCENES.map(s => s.id), ['s01', 's02']);
  assert.deepEqual(clock.SUBTITLES, [{start: 0.2, end: 0.75, zh: '更新后的终版中文', en: 'Updated final English.'}]);
  assert.equal(clock.WORDS.length, 2);
  assert.equal(clock.activeSubtitle(0.5).zh, '更新后的终版中文');
});
