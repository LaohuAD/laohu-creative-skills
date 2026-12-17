#!/usr/bin/env node
import {execFile, spawn} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs, promisify} from 'node:util';

const exec = promisify(execFile);
const bufferLimit = {maxBuffer: 32 * 1024 * 1024};
const round = n => Number(n.toFixed(6));

function metadataRows(log, key) {
  const rows = [];
  let time = NaN;
  for (const line of log.split(/\r?\n/)) {
    const timestamp = /\bpts_time:\s*([-+.\deE]+)/.exec(line);
    if (timestamp) time = Number(timestamp[1]);
    const pos = line.indexOf(key + '=');
    if (pos < 0 || !Number.isFinite(time)) continue;
    const value = Number(line.slice(pos + key.length + 1).trim());
    if (Number.isFinite(value)) rows.push({time, value});
  }
  return rows;
}

export function parseSceneScores(stderr) {
  return metadataRows(stderr, 'lavfi.scene_score').map(({time, value}) => ({time, score: value}));
}

export function findDriftSpans(scores, durationSec, {minSpanSec = 8, beatThreshold = 0.08, freezeFloor = 0.0005} = {}) {
  const spans = [];
  let start = 0, sum = 0, count = 0;
  function close(end) {
    if (count && end - start >= minSpanSec - 1e-9) {
      const mean = sum / count;
      spans.push({startSec: start, endSec: end, durationSec: round(end - start),
        meanScore: round(mean), kind: mean <= freezeFloor ? 'near-zero' : 'micro-drift'});
    }
  }
  for (const {time, score} of scores) {
    if (time >= durationSec) break;
    if (score > beatThreshold) {
      close(time);
      start = time;
      count = sum = 0;
    } else {
      sum += score;
      count++;
    }
  }
  close(durationSec);
  return spans;
}

export function parseEbur128(stderr) {
  const summary = stderr.slice(stderr.lastIndexOf('Summary:') + 1);
  const field = name => {
    const match = new RegExp('^\\s*' + name + ':\\s*(-?inf|[-+.\\d]+)\\s', 'im').exec(summary);
    return match && !/inf/i.test(match[1]) ? Number(match[1]) : null;
  };
  return {lufs: field('I'), lra: field('LRA'), truePeakDbtp: field('Peak')};
}

// A single PCM decode supplies both RMS statistics and the sub-bass estimate.
// The second stereo channel carries the same mono signal after a fourth-order
// Butterworth low-pass (two biquads). Percentages are ratios of summed energy.
async function pcmMetrics(file) {
  const graph = 'aformat=sample_rates=16000:sample_fmts=fltp:channel_layouts=mono,asplit[dry][in];' +
    '[in]lowpass=f=120:t=q:w=0.5411961,lowpass=f=120:t=q:w=1.306563[low];' +
    '[dry][low]join=inputs=2:channel_layout=stereo:map=0.0-FL|1.0-FR[out]';
  const child = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-filter_complex',
    '[0:a:0]' + graph, '-map', '[out]', '-f', 'f32le', 'pipe:1'], {stdio: ['ignore','pipe','pipe']});
  let err = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { err = (err + chunk).slice(-4000); });
  const closed = new Promise(resolve => {
    child.once('error', error => resolve(error.message));
    child.once('close', code => resolve(code === 0 ? null : err || 'PCM decoder failed'));
  });
  const levels = [];
  let tail = Buffer.alloc(0), total = 0, bass = 0, samples = 0, silent = 0, window = 0, n = 0;
  function finishWindow() {
    const db = 10 * Math.log10(Math.max(1e-12, window / n));
    levels.push(db);
    if (db < -35) silent += n;
    window = n = 0;
  }
  for await (let chunk of child.stdout) {
    if (tail.length) chunk = Buffer.concat([tail, chunk]);
    const end = chunk.length - chunk.length % 8;
    for (let i = 0; i < end; i += 8) {
      const power = chunk.readFloatLE(i) ** 2;
      window += power;
      total += power;
      bass += chunk.readFloatLE(i + 4) ** 2;
      samples++;
      if (++n === 1600) finishWindow();
    }
    tail = chunk.subarray(end);
  }
  const error = await closed;
  if (error) throw new Error(error);
  if (!samples || tail.length) throw new Error('Missing or incomplete audio samples');
  if (n) finishWindow();
  levels.sort((a, b) => a - b);
  const percentile = p => levels[Math.floor((levels.length - 1) * p)];
  return {sub120HzPct: total ? round(100 * bass / total) : 0,
    p95MinusP20Db: round(percentile(0.95) - percentile(0.20)), silencePct: round(100 * silent / samples)};
}

export function parseFreezeDetect(stderr, durationSec = null) {
  const freezes = [];
  let currentStart = null;
  for (const line of String(stderr ?? '').split(/\r?\n/u)) {
    const startMatch = /lavfi\.freezedetect\.freeze_start:\s*([0-9.+-eE]+)/u.exec(line);
    if (startMatch) {
      currentStart = Number(startMatch[1]);
      continue;
    }
    const durMatch = /lavfi\.freezedetect\.freeze_duration:\s*([0-9.+-eE]+)/u.exec(line);
    if (durMatch && currentStart !== null) {
      const dur = Number(durMatch[1]);
      freezes.push({
        startSec: Number(currentStart.toFixed(3)),
        endSec: Number((currentStart + dur).toFixed(3)),
        durationSec: Number(dur.toFixed(3)),
      });
      currentStart = null;
      continue;
    }
    const endMatch = /lavfi\.freezedetect\.freeze_end:\s*([0-9.+-eE]+)/u.exec(line);
    if (endMatch && currentStart !== null) {
      const end = Number(endMatch[1]);
      freezes.push({
        startSec: Number(currentStart.toFixed(3)),
        endSec: Number(end.toFixed(3)),
        durationSec: Number(Math.max(0, end - currentStart).toFixed(3)),
      });
      currentStart = null;
    }
  }
  if (currentStart !== null && Number.isFinite(durationSec) && durationSec > currentStart) {
    freezes.push({
      startSec: Number(currentStart.toFixed(3)),
      endSec: Number(durationSec.toFixed(3)),
      durationSec: Number((durationSec - currentStart).toFixed(3)),
    });
  }
  return freezes;
}

export async function analyzeVideoEnergy(videoPath, opts = {}) {
  const file = path.resolve(videoPath);
  const {openingSec = 45, driftMinSec = 8, darkMaxSec = 120, noAudio = false} = opts;
  if (![openingSec, driftMinSec, darkMaxSec].every(Number.isFinite) || openingSec <= 0 || driftMinSec <= 0 || darkMaxSec < 0)
    throw new Error('Invalid opening, drift or darkness duration');
  const probe = JSON.parse((await exec('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file])).stdout);
  const video = probe.streams.find(s => s.codec_type === 'video');
  if (!video) throw new Error('No video stream');
  const ratio = str => { const [a,b] = str.split('/').map(Number); return a / b; };
  const fps = ratio(video.avg_frame_rate) || ratio(video.r_frame_rate);
  const durationSec = Number(video.duration) || Number(probe.format.duration);
  if (!(durationSec > 0 && fps > 0)) throw new Error('Missing video duration or frame rate');
  const hasAudio = probe.streams.some(s => s.codec_type === 'audio');
  const ff = args => exec('ffmpeg', ['-nostdin','-hide_banner','-nostats','-i',file,...args], bufferLimit);
  const vf = (filter, extra = []) => ff(['-map','0:v:0',...extra,'-vf',filter,'-fps_mode','vfr','-f','null','-']);
  const sampledDurationSec = Math.min(durationSec, 300);
  const sampleFps = Math.min(fps, 10);
  const {stdout: sceneLog} = await vf(`trim=duration=${sampledDurationSec},setpts=PTS-STARTPTS,fps=${sampleFps}:eof_action=pass,select='gte(scene,0)',metadata=print:file=-`);
  const scores = parseSceneScores(sceneLog);
  if (!scores.length) throw new Error('FFmpeg returned no scene scores');
  const rate = seconds => {
    const rows = scores.filter(s => s.time < seconds);
    const cuts = rows.filter(s => s.score > 0.28).length;
    const beats = rows.filter(s => s.score > 0.08).length;
    return {durationSec: seconds, cuts, beats, cutsPerMin: 60 * cuts / seconds, beatsPerMin: 60 * beats / seconds};
  };
  const freezes = opts.freezes ?? parseFreezeDetect((await vf('setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop=1,freezedetect=n=0.004:d=3.5')).stderr, durationSec);
  const alerts = freezes.filter(f => f.durationSec >= 3.5).map(f => `Freeze ${f.startSec}–${f.endSec}s`);
  const advisories = [];
  const driftSpans = findDriftSpans(scores, sampledDurationSec, {minSpanSec: driftMinSec});
  for (const s of driftSpans) advisories.push(`${s.kind} ${s.startSec}–${s.endSec}s; review intended hold`);
  const {stdout: signalLog} = await vf('setpts=PTS-STARTPTS,fps=1:start_time=0:eof_action=pass,format=yuv420p,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-');
  const luma = metadataRows(signalLog, 'lavfi.signalstats.YAVG');
  if (!luma.length) throw new Error('FFmpeg returned no luminance samples');
  let streak = 0, darkStreakMaxSec = 0, weightedLuma = 0, covered = 0;
  for (const {time, value} of luma) {
    const dt = Math.min(1, Math.max(0, durationSec - time));
    weightedLuma += value * dt;
    covered += dt;
    streak = value < 58 ? streak + dt : 0;
    darkStreakMaxSec = Math.max(darkStreakMaxSec, streak);
  }
  if (darkStreakMaxSec > darkMaxSec) advisories.push(`Dark streak ${darkStreakMaxSec}s`);
  let audio = null;
  if (hasAudio && !noAudio) {
    const loudness = parseEbur128((await ff(['-map','0:a:0','-af','ebur128=peak=true:framelog=verbose','-f','null','-'])).stderr);
    if (loudness.lra === null) throw new Error('Missing EBU R128 summary');
    audio = {...loudness, ...await pcmMetrics(file)};
    if (audio.truePeakDbtp !== null && audio.truePeakDbtp > -1) alerts.push(`True peak ${audio.truePeakDbtp} dBTP`);
    if (audio.sub120HzPct > 40) advisories.push('Sub-120 Hz energy above 40%');
    if (audio.p95MinusP20Db < 3) advisories.push('RMS spread below 3 dB');
    if (audio.silencePct > 25) advisories.push('More than 25% of audio below −35 dBFS');
  }
  const full = rate(sampledDurationSec);
  return {source: path.basename(file), width: video.width, height: video.height, fps, durationSec, hasAudio,
    sampledDurationSec, sampleFps, cutsPerMin: full.cutsPerMin, beatsPerMin: full.beatsPerMin, full,
    opening: rate(Math.min(openingSec, sampledDurationSec)), freezes, driftSpans,
    meanLumaPct: round(100 * weightedLuma / covered / 255), darkStreakMaxSec, audio, alerts, advisories};
}

export function energySummary(q) {
  const a = q.audio;
  return `energy (${q.sampledDurationSec}/${q.durationSec}s): ${q.cutsPerMin.toFixed(2)} cuts/min, ${q.beatsPerMin.toFixed(2)} beats/min, ${q.driftSpans.length} drift spans\n` +
    `${a ? `audio: ${a.lufs} LUFS, TP ${a.truePeakDbtp ?? '−∞'} dBTP, sub-120 Hz ${a.sub120HzPct}% | ` : ''}${q.alerts.length} alerts, ${q.advisories.length} advisories`;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const {values, positionals} = parseArgs({allowPositionals: true, options: {
      json: {type:'boolean'}, strict: {type:'boolean'}, 'no-audio': {type:'boolean'},
      opening: {type:'string'}, 'drift-min': {type:'string'}, 'dark-max': {type:'string'},
    }});
    if (positionals.length !== 1) throw new Error('Expected one video path');
    const q = await analyzeVideoEnergy(positionals[0], {openingSec: Number(values.opening ?? 45),
      driftMinSec: Number(values['drift-min'] ?? 8), darkMaxSec: Number(values['dark-max'] ?? 120), noAudio: values['no-audio']});
    console.log(values.json ? JSON.stringify(q, null, 2) : [energySummary(q), ...q.alerts, ...q.advisories].join('\n'));
    if (values.strict && q.alerts.length) process.exitCode = 2;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
