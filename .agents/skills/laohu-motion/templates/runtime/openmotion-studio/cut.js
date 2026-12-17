import { asFile, documentKinds, productionReview, readDocument, renderScene, reviewPage, waitForScene } from './progress-review.js';
import { copyText, createOverlayViewer, formatBytes, formatRelativeTime } from './rich-viewers.js';
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const action = (text, fn) => {
  const b = el('button', text);
  b.type = 'button';
  b.onclick = fn;
  return b;
};
const studioOrigin = window.parent !== window && document.referrer ? new URL(document.referrer).origin : null;
const resume = new URLSearchParams(location.hash.slice(1));
let reportedSecond;
if (studioOrigin) window.parent.postMessage({type: 'motion-mounted'}, studioOrigin);
function reportPosition() {
  if (!studioOrigin || !model?.renderRevision) return;
  window.parent.postMessage({type:'motion-position', revision:model.renderRevision, time, title:document.title}, studioOrigin);
  reportedSecond = Math.floor(time);
}
const types = { animation: '动画', video: '视频', voice: '人声', music: '音乐', sfx: '音效' };
const tone = { animation: '#add5a2', video: '#a9c5da', voice: '#e2c69a', music: '#bdaedb', sfx: '#91c9c5' };
const audioKind = (c) => ['voice', 'music', 'sfx'].includes(c.kind);
const label = (c) => types[c.kind] + ' ' + String(c.number).padStart(2, '0');
const stamp = (t) => {
  const cs = Math.round(t * 100);
  return (
    [Math.floor(cs / 6000), Math.floor(cs / 100) % 60].map((n) => String(n).padStart(2, '0')).join(':') +
    '.' +
    String(cs % 100).padStart(2, '0')
  );
};
const sceneUrl = (file) => '/__scene/' + file.split('/').map(encodeURIComponent).join('/');
let cut,
  model,
  selected,
  time = 0,
  playing = false,
  starting = false,
  picking = false,
  playbackGeneration = 0,
  loop = null,
  framePending = false,
  paintVersion = 0,
  ready = false,
  busy = false,
  panel = '',
  viewMode = null,
  noticeTimer;
let cutRevision = '',
  clockStart = 0;
let sceneLoad, mountedSceneKey, chosenExport, localVideo, videoSeek, videoFrame, selectedSceneId;
let scenePending = false;
const overlay = createOverlayViewer();
const video = $('video-stage');
const workspaceExports = () => model?.workspace?.exports || [];
const readonlyTracks = () => cut?.clips.length ? null : model?.workspace?.tracks;
const selectedScene = () => readonlyTracks()?.scenes.find(s => s.id === selectedSceneId);
const sceneList = () => model?.workspace?.tracks?.scenes?.length ? model.workspace.tracks.scenes : model?.shots || [];
const sceneAt = () => sceneList().find(s => s.t0 <= time && time < s.t1);
const sceneName = s => (s.number == null ? s.id.toUpperCase() : 'S' + String(s.number).padStart(2, '0')) + ' · ' + (s.title || s.id);
const safeThumbnail = file => asFile({ url: file.thumbnail }).url;
const collapsed = new Set();
const edit = (c) => cut.edits[c.id] || {};
const start = (c) => c.t0 + (edit(c).offset || 0),
  end = (c) => c.t1 + (edit(c).offset || 0);
const selectedClip = () => cut?.clips.find((c) => c.id === selected);
const getScene = () => $('scene').contentWindow;
async function json(url, opts) {
  const r = await fetch(url, { cache: 'no-store', ...opts });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || '请求失败');
  return data;
}
function report(message, keep = false) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  $('notice').hidden = false;
  if (!keep) noticeTimer = setTimeout(() => ($('notice').hidden = true), 3500);
}
function fit() {
  if (!model || viewMode !== 'live') return;
  const [w, h] = model.size.split('x').map(Number),
    m = $('monitor'),
    scale = Math.min(m.clientWidth / w, m.clientHeight / h);
  $('scene').style.cssText =
    'width:' + w + 'px;height:' + h + 'px;transform:translate(-50%,-50%) scale(' + scale + ')';
}
function selectionOutline() {
  const c = selectedClip(),
    outline = $('outline');
  outline.hidden =
    viewMode !== 'live' ||
    !ready ||
    playing ||
    !c ||
    audioKind(c) ||
    edit(c).deleted ||
    edit(c).hidden ||
    time < start(c) ||
    time >= end(c);
  if (outline.hidden) return;
  const b = getScene().workbenchBounds?.(c.id, time) || c.bounds || [0, 0, 1, 1];
  const rect = $('scene').getBoundingClientRect(),
    host = $('monitor').getBoundingClientRect();
  Object.assign(outline.style, {
    left: rect.left - host.left + b[0] * rect.width + 'px',
    top: rect.top - host.top + b[1] * rect.height + 'px',
    width: b[2] * rect.width + 'px',
    height: b[3] * rect.height + 'px',
  });
  outline.firstElementChild.textContent = label(c) + ' · ' + c.title;
}
async function draw() {
  paintVersion++;
  if (viewMode !== 'live' || !ready || framePending) return;
  const loading = sceneLoad;
  framePending = true;
  try {
    let last;
    do {
      last = paintVersion;
      await renderScene(getScene(), time, model.fps);
    } while (!loading.signal.aborted && last !== paintVersion);
  } catch (e) {
    if (!loading.signal.aborted) {
      stop();
      report('工程预览：' + e.message, true);
    }
  } finally {
    if (!loading.signal.aborted) {
      framePending = false;
      selectionOutline();
    }
  }
}
function clock(follow = false) {
  $('clock').textContent = stamp(time);
  const scene = sceneAt();
  const sceneLabel = scene ? sceneName(scene) : '';
  const monitorLabel = $('active-scene-label');
  if (monitorLabel.textContent !== sceneLabel) {
    monitorLabel.textContent = sceneLabel;
    monitorLabel.title = sceneLabel;
  }
  syncCaptionHighlight();
  review.syncTime(time);
  if (Math.floor(time) !== reportedSecond) reportPosition();
  const head = $('head'),
    body = $('tracks'),
    gutter = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--label'));
  if (head) {
    const px = gutter + ((body.offsetWidth - gutter) * time) / model.duration;
    head.style.left = px + 'px';
    const sc = $('scroll');
    if (follow && (px < sc.scrollLeft + gutter || px > sc.scrollLeft + sc.clientWidth - 5))
      sc.scrollLeft = Math.max(0, px - gutter - 50);
  }
}
function seek(t, follow = true) {
  if (!model || !Number.isFinite(t)) return;
  const lastFrame = Math.max(0, model.duration - 1 / model.fps);
  const mediaEnd = video.readyState ? video.duration : Infinity;
  const upper = viewMode === 'video' ? Math.min(model.duration || Infinity, mediaEnd || Infinity) : lastFrame;
  time = Math.min(Math.max(0, t), upper);
  if (viewMode === 'video') setVideoTime(time);
  else {
    $('mix').currentTime = time;
    clockStart = performance.now() - time * 1000;
    void draw();
  }
  reportPosition();
  clock(follow);
}
function seekMain(t) {
  stop();
  loop = null;
  seek(t);
}
function stop() {
  if (playing || !video.paused) reportPosition();
  playbackGeneration++;
  playing = false;
  starting = false;
  if (!video.paused) video.pause();
  cancelAnimationFrame(videoFrame);
  selectionOutline();
  $('mix').pause();
  $('play').classList.remove('is-playing');
  $('play').setAttribute('aria-label', '播放');
}
function pauseForReview() {
  stop();
  silenceLibrary();
}
function tick(generation) {
  if (!playing || generation !== playbackGeneration) return;
  time = $('mix').currentSrc ? $('mix').currentTime : (performance.now() - clockStart) / 1000;
  if (loop && (time >= loop[1] || $('mix').ended)) {
    const [from, until] = loop;
    loop = null;
    stop();
    seek(Math.max(from, until - 1 / model.fps));
    return;
  }
  if (time >= model.duration || $('mix').ended) {
    stop();
    seek(Math.max(0, model.duration - 1 / model.fps));
    return;
  }
  clock(true);
  void draw();
  requestAnimationFrame(() => tick(generation));
}
async function play() {
  if (viewMode === 'video') {
    if (!video.paused) { stop(); return; }
    try { await video.play(); }
    catch (error) { if (error.name !== 'AbortError') report('成片未能播放：' + error.message); }
    return;
  }
  if (!ready) {
    report('工程画面正在加载');
    return;
  }
  if (playing || starting) {
    stop();
    return;
  }
  if (!$('review').hidden) review.pauseMedia();
  const generation = ++playbackGeneration;
  starting = true;
  setPicking(false);
  silenceLibrary();
  if ($('mix').ended || time >= model.duration - 1 / model.fps) seek(loop?.[0] || 0);
  if ($('mix').getAttribute('src')) {
    try {
      await $('mix').play();
    } catch (e) {
      if (generation === playbackGeneration) { stop(); report('混音未能播放：' + e.message); }
      return;
    }
  }
  if (generation !== playbackGeneration) return;
  clockStart = performance.now() - time * 1000;
  playing = true;
  starting = false;
  $('play').classList.add('is-playing');
  $('play').setAttribute('aria-label', '暂停');
  tick(generation);
}
function replay(a, b) {
  stop();
  loop = [a, b];
  seek(a);
  void play();
}
function choose(c, { jump = true } = {}) {
  if (!c) return;
  setPicking(false);
  loop = null;
  selected = c.id;
  if (jump) {
    stop();
    seek(start(c));
  }
  $('hitmenu').hidden = true;
  for (const n of document.querySelectorAll('.clip')) n.classList.toggle('active', n.dataset.id === c.id);
  controls();
  selectionOutline();
  remember(c);
}
async function remember(c) {
  try {
    await json('/__workbench/selection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision: cut.revision, id: c.id, time }),
    });
  } catch (e) {
    report('选中位置未能同步：' + e.message);
  }
}
function controls() {
  const c = selectedClip(), scene = selectedScene(),
    gone = c && edit(c).deleted;
  $('selected').textContent = c ? label(c) + ' · ' + c.title : scene ? sceneName(scene) : readonlyTracks() ? '选择场景' : '选择片段';
  $('readonly-hint').hidden = !readonlyTracks();
  $('inspect-scene').hidden = !scene;
  $('selected').title = $('selected').textContent;
  $('hide').disabled = busy || !c || gone;
  $('remove').disabled = busy || !c;
  $('audition').disabled = c ? Boolean(gone) : !scene;
  $('undo').disabled = busy || !cut?.canUndo;
  $('redo').disabled = busy || !cut?.canRedo;
  $('hide').textContent = c && edit(c).hidden ? '启用' : c && audioKind(c) ? '静音' : '隐藏';
  $('remove').textContent = gone ? '放回原位' : '移除';
}
function peaks(c) {
  if (!c.peaks?.length) return null;
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg'),
    p = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 ' + c.peaks.length + ' 20');
  svg.setAttribute('preserveAspectRatio', 'none');
  const max = Math.max(...c.peaks, 0.001);
  p.setAttribute(
    'd',
    c.peaks.map((n, i) => 'M' + (i + 0.5) + ' ' + (10 - (9 * n) / max) + 'v' + (18 * n) / max).join(' '),
  );
  p.setAttribute('stroke', 'currentColor');
  svg.append(p);
  return svg;
}
function pack(rows) {
  const lanes = [];
  for (const c of rows.toSorted((a, b) => start(a) - start(b) || a.number - b.number)) {
    let lane = lanes.find((l) => end(l.at(-1)) <= start(c) + 1e-8);
    if (!lane) {
      lane = [];
      lanes.push(lane);
    }
    lane.push(c);
  }
  return lanes;
}
function timeline() {
  if (!cut || !model) return;
  const host = $('tracks');
  host.classList.toggle('is-readonly-tracks', Boolean(readonlyTracks()));
  if (!model.duration) {
    host.replaceChildren(el('p', '尚无时间轴轨道 — 完成配音、字幕或分场后，这里会自动实时同步。', 'empty-tracks'));
    host.style.width = '';
    return;
  }
  const
    sc = $('scroll'),
    gutter = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--label'));
  const zoom = Number($('zoom').value) || model.duration,
    span = Math.min(zoom, model.duration);
  host.replaceChildren();
  host.style.width = gutter + (Math.max(0, sc.clientWidth - gutter) * model.duration) / span + 'px';
  let tickSize = span <= 12 ? 1 : span <= 35 ? 5 : span <= 100 ? 10 : 60;
  host.style.setProperty('--grid', (100 * tickSize) / model.duration + '%');
  function row(name, count, group, cls) {
    const r = el('div', undefined, 'row ' + (cls || '')),
      l = group
        ? action((collapsed.has(group) ? '▸ ' : '▾ ') + name, () => {
            collapsed.has(group) ? collapsed.delete(group) : collapsed.add(group);
            timeline();
          })
        : el('span', name);
    l.className = 'track-label';
    if (group) l.setAttribute('aria-expanded', String(!collapsed.has(group)));
    if (count !== null) l.append(el('small', String(count)));
    const lane = el('div', undefined, 'lane');
    r.append(l, lane);
    host.append(r);
    lane.onclick = (e) => {
      loop = null;
      stop();
      const rect = lane.getBoundingClientRect();
      seek(((e.clientX - rect.left) / rect.width) * model.duration, false);
    };
    return lane;
  }
  const ruler = row('时间', null, null, 'ruler');
  let scrub = false;
  const scrubAt = (e) => {
    const rect = ruler.getBoundingClientRect();
    loop = null;
    stop();
    seek(((e.clientX - rect.left) / rect.width) * model.duration, false);
  };
  ruler.onpointerdown = (e) => {
    scrub = true;
    ruler.setPointerCapture(e.pointerId);
    scrubAt(e);
  };
  ruler.onpointermove = (e) => {
    if (scrub) scrubAt(e);
  };
  ruler.onpointerup = ruler.onpointercancel = () => {
    scrub = false;
  };
  for (let t = 0; t < model.duration; t += tickSize) {
    const n = el('span', stamp(t).slice(0, 5));
    n.style.left = (100 * t) / model.duration + '%';
    ruler.append(n);
  }
  function placement(n, c) {
    n.style.left = (100 * start(c)) / model.duration + '%';
    n.style.width = (100 * (end(c) - start(c))) / model.duration + '%';
    n.style.setProperty('--tone', tone[c.kind]);
  }
  function summaries(l, cs) {
    for (const c of cs) {
      const n = el('i', undefined, 'summary');
      placement(n, c);
      l.append(n);
    }
  }
  function group(kind, name) {
    const cs = cut.clips.filter((c) => c.kind === kind && !edit(c).deleted),
      l = row(name, cs.length, kind);
    if (collapsed.has(kind)) {
      summaries(l, cs);
      return;
    }
    const lanes = pack(cs);
    lanes.forEach((items, i) => {
      const ln = i === 0 ? l : row(name + ' · 子轨 ' + (i + 1), null, null);
      for (const c of items) {
        const n = action('', (e) => {
          e.stopPropagation();
          choose(c);
        });
        n.className = 'clip';
        n.dataset.id = c.id;
        n.classList.toggle('off', !!edit(c).hidden);
        n.classList.toggle('active', selected === c.id);
        const text = label(c) + ' · ' + c.title;
        n.setAttribute('aria-label', text + (edit(c).hidden ? ' · 已关闭' : ''));
        n.title = text + '　' + stamp(start(c)) + ' – ' + stamp(end(c));
        placement(n, c);
        n.append(el('b', String(c.number).padStart(2, '0'), 'clip-num'));
        if (c.thumbnail) {
          const pic = el('img');
          pic.src = sceneUrl(c.thumbnail);
          pic.alt = '';
          pic.loading = 'lazy';
          n.append(pic);
        }
        if (((end(c) - start(c)) / span) * (sc.clientWidth - gutter) < 35) n.classList.add('tiny');
        const wave = peaks(c);
        if (wave) n.append(wave);
        n.append(el('span', c.title));
        ln.append(n);
      }
    });
  }
  function renderReadOnly(tracks) {
    function timed(lane, item, title, number, color) {
      const button = action('', e => {
        e.stopPropagation();
        if (lane.dataset.sceneLane) {
          selectedSceneId = item.id;
          for (const node of lane.children) node.classList.toggle('active', node.dataset.id === item.id);
          controls();
        }
        seekMain(item.t0);
      });
      button.className = 'clip readonly-clip';
      button.dataset.id = item.id;
      button.classList.toggle('active', Boolean(lane.dataset.sceneLane && selectedSceneId === item.id));
      button.title = [item.act, title, stamp(item.t0) + ' – ' + stamp(item.t1)].filter(Boolean).join(' · ');
      button.setAttribute('aria-label', button.title);
      button.style.left = (100 * item.t0) / model.duration + '%';
      button.style.width = (100 * (item.t1 - item.t0)) / model.duration + '%';
      button.style.setProperty('--tone', color);
      if (number) button.append(el('b', number, 'clip-num'));
      button.append(el('span', title));
      if (((item.t1 - item.t0) / span) * (sc.clientWidth - gutter) < 50 && number) button.classList.add('tiny');
      lane.append(button);
    }
    if (tracks.scenes.length) {
      const lane = row('场景', tracks.scenes.length);
      lane.dataset.sceneLane = 'true';
      for (const [i, scene] of tracks.scenes.entries()) {
        const climate = ['paper', 'darkroom', 'kinetic', 'simulator'].includes(scene.climate) ? scene.climate : 'simulator';
        timed(lane, scene, scene.title, String(scene.number ?? i + 1).padStart(2, '0'), 'var(--climate-' + climate + ')');
      }
    }
    if (tracks.voiceChunks.length) {
      const lane = row('配音', tracks.voiceChunks.length, 'live-voice');
      if (!collapsed.has('live-voice')) {
        for (const [i, voice] of tracks.voiceChunks.entries())
          timed(lane, voice, voice.title, 'v' + String(voice.number ?? i + 1).padStart(2, '0'), '#d9be92');
      }
    }
    if (tracks.sfxMarkers.length) {
      const lane = row('音效', tracks.sfxMarkers.length, 'live-sfx');
      if (!collapsed.has('live-sfx')) {
        for (const marker of tracks.sfxMarkers) {
          const pip = action('', e => { e.stopPropagation(); seekMain(marker.t); });
          pip.className = 'sfx-pip';
          pip.style.left = (100 * marker.t) / model.duration + '%';
          pip.title = [stamp(marker.t), marker.id, marker.note].filter(Boolean).join(' · ');
          pip.setAttribute('aria-label', pip.title);
          lane.append(pip);
        }
      }
    }
    if (tracks.hasMix) {
      const lane = row('混音', null);
      timed(lane, { id: 'mix', t0: 0, t1: model.duration }, tracks.mixLabel || '终混音轨', null, '#b5b4c4');
    }
  }
  if (cut.clips.length) {
    group('animation', '动画');
    group('video', '原生视频');
    const sounds = cut.clips.filter((c) => audioKind(c) && !edit(c).deleted),
      al = row('音频', sounds.length, 'audio');
    summaries(al, sounds);
    if (!collapsed.has('audio')) {
      group('voice', '人声');
      group('music', '音乐');
      group('sfx', '音效');
    }
  } else if (readonlyTracks()) renderReadOnly(readonlyTracks());
  const head = el('div', undefined, 'playhead');
  head.id = 'head';
  host.append(head);
  clock();
}
let libraryTab, importing = false;
let librarySignature, libraryCategory = 'all', libraryViewMode, libraryQuery = '', historyQuery = '';
let inlineFile, libraryRequest, librarySrtSync;
const imageCategories = new Set(['visual', 'cutout', 'presenter', 'keyframe', 'qa']);
const kindNames = { image: '图片', audio: '音频', video: '视频', markdown: '文档', srt: '字幕',
  json: '数据', text: '文本', code: '代码', html: '审听页' };
const metaLine = file => [file.group, Number.isFinite(file.size) && formatBytes(file.size), formatRelativeTime(file.mtimeMs),
  file.badge, file.meta].filter(Boolean).join(' · ');
const fileSearch = file => [file.name, file.rel, file.group, file.badge, file.meta].filter(Boolean).join(' ').toLocaleLowerCase();
function silenceLibrary(except) {
  $('solo').pause();
  for (const media of $('library-body').querySelectorAll('audio,video')) if (media !== except) media.pause();
  for (const frame of $('library-body').querySelectorAll('.review-html-frame'))
    for (const media of frame.contentDocument?.querySelectorAll('audio,video') || []) if (media !== except) media.pause();
}
function closeInline() {
  libraryRequest?.abort();
  libraryRequest = undefined;
  librarySrtSync = undefined;
  if (!inlineFile) return;
  for (const media of inlineFile.host.querySelectorAll('video,audio')) {
    media.pause();
    media.removeAttribute('src');
    media.load();
  }
  inlineFile.host.remove();
  if (inlineFile.trigger?.hasAttribute('aria-expanded')) inlineFile.trigger.setAttribute('aria-expanded', 'false');
  inlineFile = undefined;
}
function lightbox(file, files, triggerEl) {
  const images = files.filter(row => row.kind === 'image' && row.url);
  const index = images.findIndex(row => row.url === file.url);
  overlay.openLightbox(index < 0 ? [file] : images, Math.max(0, index), { triggerEl });
}
function expandFile(file, files, triggerEl) {
  if (file.kind === 'image') lightbox(file, files, triggerEl);
  else if (file.kind === 'html') {
    const url = reviewPage(file.url, model.chapters);
    if (url) overlay.openHtml({ ...file, url, title: file.name, onPlayPauseMain: pauseForReview, triggerEl });
  } else if (documentKinds.has(file.kind)) {
    void overlay.openDocument({ ...file, title: file.name, onJumpTime: seekMain, triggerEl });
  }
}
function toggleInline(row, file, trigger) {
  if (inlineFile?.row === row) { closeInline(); return; }
  closeInline();
  const host = el('div', undefined, 'library-inline');
  row.append(host);
  inlineFile = { row, host, trigger };
  trigger.setAttribute('aria-expanded', 'true');
  if (file.kind === 'video' || file.kind === 'audio') {
    const media = el(file.kind);
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.onplay = () => {
      stop();
      review.pauseMedia();
      silenceLibrary(media);
    };
    media.src = file.rawUrl || file.url;
    host.append(media);
    return;
  }
  const expand = action('展开', () => expandFile(file, [], expand));
  const tools = el('div', undefined, 'library-inline-tools');
  tools.append(expand);
  const pending = el('p', '正在读取…', 'rv-loading');
  host.append(tools, pending);
  const controller = new AbortController();
  libraryRequest = controller;
  void readDocument(file, { signal: controller.signal, onJumpTime: seekMain, getCurrentTime: () => time })
    .then(result => {
      if (controller.signal.aborted) return;
      pending.replaceWith(result.element);
      librarySrtSync = result.syncActive;
    }).catch(() => {
      if (!controller.signal.aborted) pending.textContent = '文件暂时无法读取。';
    });
}
function libraryPreview(item, row, actions = item, { files = [], inlineDocument = false, grid = false, original = false } = {}) {
  const file = asFile(row);
  if (!file.url) return;
  if (file.kind === 'html' && !reviewPage(file.url, model.chapters)) return;
  const media = file.kind === 'audio' || file.kind === 'video';
  const inline = media || inlineDocument && documentKinds.has(file.kind);
  const name = original ? (documentKinds.has(file.kind) ? '阅读' : '预览') :
    file.kind === 'audio' ? (grid ? '播放' : '试听') : file.kind === 'video' ? '播放' : file.kind === 'html' ? '展开' : '查看';
  const show = action(name, () => {
    if (inline) toggleInline(item, file, show);
    else expandFile(file, files, show);
  });
  if (inline) show.setAttribute('aria-expanded', 'false');
  actions.append(show);
}
function copyPath(actions, path, name = '复制路径') {
  if (!path) return;
  const copy = action(name, () => copyText(path, copy, name));
  copy.title = '复制路径';
  actions.append(copy);
}
function libraryThumbnail(file, grid = false, open) {
  const thumb = open ? action('', () => open(thumb)) : el('div');
  thumb.className = grid ? 'lib-tile' : 'file-type';
  thumb.classList.toggle('is-checker', Boolean(file.hasAlphaHint));
  const url = safeThumbnail(file) || (file.kind === 'image' && file.url);
  if (open) thumb.setAttribute('aria-label', '查看图片 · ' + file.name);
  if (url) {
    const image = el('img');
    image.src = url;
    image.loading = 'lazy';
    image.alt = '';
    thumb.append(image);
  } else {
    thumb.dataset.kind = file.kind;
    thumb.textContent = file.extension.toUpperCase() || kindNames[file.kind] || '文件';
  }
  return thumb;
}

let captionButtons = [], currentCaption, captionsKey;
function syncCaptionHighlight() {
  if (panel === 'captions') {
    const active = captionButtons.find(({ cue }) => cue.t0 <= time && time < cue.t1)?.button;
    if (active !== currentCaption) {
      currentCaption?.classList.remove('is-current');
      currentCaption?.removeAttribute('aria-current');
      active?.classList.add('is-current');
      active?.setAttribute('aria-current', 'true');
      currentCaption = active;
    }
  }
  librarySrtSync?.(time);
}
function renderCaptions() {
  $('drawer').hidden = panel !== 'captions';
  $('captions').setAttribute('aria-expanded', String(panel === 'captions'));
  if (panel !== 'captions') return;
  const box = $('drawer-body'), previous = box.scrollTop;
  const cues = model.captions || [];
  const query = $('caption-search').value.trim().toLocaleLowerCase();
  const key = JSON.stringify([query, cues]);
  if (captionsKey === key) { syncCaptionHighlight(); return; }
  captionsKey = key;
  captionButtons = cues.filter(cue => [cue.text, stamp(cue.t0), stamp(cue.t1)].join(' ').toLocaleLowerCase().includes(query))
    .map(cue => {
      const button = action('', () => seekMain(cue.t0));
      button.className = 'caption-row';
      button.append(el('time', stamp(cue.t0), 'stamp'), el('span', cue.text));
      return { cue, button };
    });
  $('caption-count').textContent = captionButtons.length + ' / ' + cues.length;
  box.replaceChildren(...captionButtons.map(entry => entry.button));
  if (!captionButtons.length) box.append(el('p', cues.length ? '没有匹配的字幕' : '暂无字幕记录', 'drawer-empty'));
  box.scrollTop = previous;
  syncCaptionHighlight();
}
function jumpToReview(file, stageId = file.stageId) {
  if (!model.stages.some(stage => stage.id === stageId)) return;
  const candidate = model.workspace?.stageAssets?.[stageId]?.find(row => row.rel === file.rel || row.url === file.url);
  selectSidebar($('progress'));
  review.open(stageId, candidate?.id ?? file.id ?? file.rel, candidate || file);
}
function renderActivity() {
  const open = panel === 'activity';
  $('activity-drawer').hidden = !open;
  $('activity-btn').setAttribute('aria-expanded', String(open));
  if (!open) return;
  const box = $('activity-body');
  const tasks = model.tasks || [];
  const updates = (model.workspace?.recentActivity || []).slice(0, 30);
  const key = JSON.stringify([tasks, updates, model.stages.map(s => s.name), Math.floor(Date.now() / 60000)]);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  const top = box.scrollTop;
  const previousKey = box.contains(document.activeElement) && document.activeElement.dataset.rel;
  box.replaceChildren();
  if (tasks.length) {
    const taskList = el('section', undefined, 'activity-tasks');
    taskList.append(el('h3', '进行中 / 最近任务'));
    for (const task of tasks) {
      const state = task.status === 'running' ? 'running' : ['finish', 'ready', 'done'].includes(task.status) ? 'ready' :
        ['stop', 'stopped', 'failed', 'error'].includes(task.status) ? 'stopped' : 'waiting';
      const line = el('div', undefined, 'activity-task');
      line.dataset.workState = state;
      const icon = el('span', undefined, 'work-indicator');
      icon.setAttribute('role', 'img');
      icon.setAttribute('aria-label', { running: '进行中', ready: '已完成', stopped: '待重试', waiting: '等待中' }[state]);
      const stage = model.stages.find(row => row.id === task.stage);
      line.append(icon, el('span', task.title || task.item || stage?.name || '制作任务'));
      taskList.append(line);
    }
    box.append(taskList);
  }
  for (const entry of updates) {
    const file = asFile(entry);
    const button = action('', () => {
      if (file.kind === 'video' || file.kind === 'audio') {
        setPanel('');
        jumpToReview(file);
      } else expandFile(file, updates.map(asFile), button);
    });
    button.className = 'activity-row';
    button.dataset.rel = file.rel;
    button.disabled = !file.url || (file.kind === 'html' && !reviewPage(file.url, model.chapters));
    const kind = el('span', kindNames[file.kind] || '文件', 'kind-badge');
    kind.dataset.kind = file.kind;
    const content = el('span', undefined, 'activity-copy');
    const name = el('strong', file.name);
    name.title = file.rel || file.name;
    const stageName = model.stages.find(stage => stage.id === file.stageId)?.name;
    content.append(name, el('small', [stageName, metaLine(file)].filter(Boolean).join(' · ')));
    button.append(kind, content);
    box.append(button);
  }
  if (!updates.length) box.append(el('p', '暂无最近文件变动 — 制作开始后这里会每 3.5 秒自动同步最新产出。', 'drawer-empty'));
  if (previousKey) Array.from(box.querySelectorAll('[data-rel]')).find(node => node.dataset.rel === previousKey)?.focus({ preventScroll: true });
  box.scrollTop = top;
}
function setPanel(next) {
  panel = next;
  renderCaptions();
  renderActivity();
}
async function importFiles(files) {
  if (!files.length || importing) return;
  importing = true;
  renderLibrary();
  let count = 0;
  try {
    for (const file of files) {
      await json('/__workbench/input', {method:'POST', headers:{'X-Input-Name':encodeURIComponent(file.name)}, body:file});
      count++;
    }
    report('已导入 '+count+' 个素材');
  } catch (error) { report('已完成 '+count+' 个。'+error.message,true); }
  finally { await finishMaterialChange(); }
}

async function finishMaterialChange() {
  try { await refresh(); }
  catch (error) { report('素材列表读取失败：'+error.message,true); }
  finally { importing = false; renderLibrary(); }
}

async function deleteInput(row) {
  const uses = row.uses.length ? '当前有 '+row.uses.length+' 个片段使用它。' : '';
  if (importing || !confirm('删除「'+row.name+'」？'+uses+'将删除工程中的原始文件，并清理仅供本片使用的入库文件。')) return;
  importing = true;
  renderLibrary();
  try {
    const result = await json('/__workbench/input',{method:'DELETE',headers:{
      'X-Input-File':encodeURIComponent(row.file), 'X-Input-Stamp':row.stamp}});
    report(result.shared_retained ? '已删除工程原文件，共用的素材库文件已保留' : '已删除原始素材');
  } catch (error) { report(error.message,true); }
  finally { await finishMaterialChange(); }
}

const library = $('library');
const acceptsDrop = event => libraryTab === 'original' && Array.from(event.dataTransfer.types).some(type=>['Files','text/plain'].includes(type));
library.addEventListener('dragover', event => {
  if (!acceptsDrop(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = importing ? 'none' : 'copy';
  library.classList.toggle('drag-over', !importing);
});
library.addEventListener('dragleave', event => {
  if (!library.contains(event.relatedTarget)) library.classList.remove('drag-over');
});
library.addEventListener('drop', event => {
  library.classList.remove('drag-over');
  if (!acceptsDrop(event)) return;
  event.preventDefault();
  const files = Array.from(event.dataTransfer.files);
  const text = event.dataTransfer.getData('text/plain');
  if (!files.length && text.trim()) files.push(new File([text], '拖入文本.txt', {type:'text/plain'}));
  void importFiles(files);
});

function fileCard(file, files, { grid = false, original, history = false } = {}) {
  const card = el('article', undefined, grid ? 'lib-card' : 'item source-item');
  card.dataset.file = file.rel || file.name;
  const openImage = file.kind === 'image' && file.url ? trigger => lightbox(file, files, trigger) : undefined;
  const thumb = libraryThumbnail(file, grid, openImage);
  const info = el('div', undefined, 'file-info');
  const title = el('strong', file.name);
  title.title = file.rel || file.name;
  const status = original && (original.uses.length ? '本版已调用 ' + original.uses.length + ' 次' :
    original.source === 'project-dir' ? '工程原稿 · 只读' : '已入库 · 本版未调用');
  const meta = [status, metaLine(file)].filter(Boolean).join(' · ');
  info.append(title);
  if (meta) {
    const description = el('p', meta);
    description.title = meta;
    info.append(description);
  }
  const actions = el('div', undefined, 'file-actions');
  libraryPreview(card, file, actions, { files, grid, inlineDocument: Boolean(original), original: Boolean(original) });
  if (Number.isFinite(file.t0) && !original && !history) actions.append(action('定位', () => seekMain(file.t0)));
  copyPath(actions, file.rel, grid ? '复制' : '复制路径');
  if (original) {
    const remove = action('删除', () => void deleteInput(original));
    remove.disabled = importing || !original.stamp;
    remove.setAttribute('aria-label', '删除 ' + original.name);
    actions.append(remove);
  }
  card.append(thumb, info, actions);
  return card;
}
function originalLibrary(box) {
  const input = el('input');
  input.type = 'file';
  input.multiple = true;
  input.hidden = true;
  input.accept = '.png,.jpg,.jpeg,.gif,.webp,.avif,.mp4,.mov,.m4v,.webm,.mp3,.wav,.flac,.ogg,.m4a,.aac,.txt,.srt,.md,.vtt';
  const add = action(importing ? '正在导入…' : '导入原始素材', () => input.click());
  add.disabled = importing;
  input.onchange = () => void importFiles(Array.from(input.files));
  const dropZone = el('div', undefined, 'material-drop');
  dropZone.append(add, input, el('p', '或拖入图片、音频、视频和文本', 'drop-hint'));
  box.append(dropZone);
  const inputs = model.materials.inputs;
  const metadata = new Map((model.workspace?.items || []).map(file => [file.rel, file]));
  const files = inputs.map(a => asFile({ ...metadata.get(a.file), ...a, url: a.href, rel: a.file }));
  if (!files.length) box.append(el('p', '暂无原始素材', 'library-empty'));
  inputs.forEach((original, i) => box.append(fileCard(files[i], files, { original })));
}
function renderEditableAssets(box) {
  const assets = Map.groupBy(cut.clips.filter(c=>!edit(c).deleted), (c) => c.assetId || c.file || c.id);
  for (const a of cut.assets || [])
    if (!assets.has(a.id)) {
      const item = el('div', undefined, 'item');
      item.append(el('strong', a.title), el('p', '尚未放入剪辑'));
      if (a.file) {
        libraryPreview(item,{name:a.title,href:sceneUrl(a.file)});
      }
      box.append(item);
    }
  if (!assets.size && !cut.assets?.length) box.append(el('p','暂无处理后素材'));
  for (const uses of assets.values()) {
    const c = uses[0],
      item = el('div', undefined, 'item');
    if (c.thumbnail) {
      const img = el('img');
      img.src = sceneUrl(c.thumbnail);
      img.alt = '';
      img.loading = 'lazy';
      item.append(img);
    }
    item.append(el('strong', c.title), el('p', types[c.kind] + ' · ' + (c.t1 - c.t0).toFixed(2) + ' 秒'));
    for (const u of uses) {
      item.append(
        action(label(u) + (edit(u).hidden ? ' · 已关闭' : ' · ' + stamp(start(u))), () => choose(u)),
      );
    }
    if (!audioKind(c) && !edit(c).deleted)
      item.append(
        action('回放片段', () => {
          choose(c);
          replay(start(c), end(c));
        }),
      );
    if (audioKind(c) && c.file)
      item.append(
        action('试听素材', async () => {
          stop();
          $('solo').src = sceneUrl(c.file);
          try {
            await $('solo').play();
          } catch (e) {
            report(e.message);
          }
        }),
      );
    box.append(item);
  }
}
function processedLibrary(box) {
  const files = (model.workspace?.items || []).map(asFile);
  const hasEditable = cut.clips.length || cut.assets?.length;
  if (hasEditable) {
    if (files.length || cut.clips.length && cut.assets?.length) box.append(el('h3', '当前剪辑片段', 'library-section-title'));
    renderEditableAssets(box);
  }
  if (!files.length) {
    if (!hasEditable) box.append(el('p', '暂无处理后素材', 'library-empty'));
    return;
  }
  const toolbar = el('div', undefined, 'lib-toolbar');
  const tools = el('div', undefined, 'lib-tools');
  const search = el('input');
  search.type = 'search';
  search.placeholder = '搜索素材名称、路径或分组…';
  search.setAttribute('aria-label', '搜索素材名称、路径或分组');
  search.value = libraryQuery;
  const switches = el('div', undefined, 'lib-switch');
  const gridButton = action('网格', () => changeMode('grid'));
  const listButton = action('列表', () => changeMode('list'));
  switches.append(gridButton, listButton);
  const count = el('span', undefined, 'lib-count');
  const cats = el('div', undefined, 'lib-cats');
  const results = el('div');
  const categories = model.workspace.categories || [];
  if (libraryCategory !== 'all' && !categories.some(c => c.id === libraryCategory)) libraryCategory = 'all';
  for (const c of [{ id: 'all', label: '全部', count: files.length }, ...categories]) {
    const button = action(c.label, () => {
      if (libraryCategory !== c.id) {
        libraryCategory = c.id;
        showResults();
      }
    });
    button.dataset.category = c.id;
    button.title = c.count + ' 项';
    cats.append(button);
  }
  function changeMode(mode) {
    libraryViewMode = mode;
    showResults();
  }
  function showResults() {
    closeInline();
    const mode = libraryViewMode || (imageCategories.has(libraryCategory) ? 'grid' : 'list');
    const query = libraryQuery.trim().toLocaleLowerCase();
    const filtered = files.filter(file => (libraryCategory === 'all' || file.category === libraryCategory) && fileSearch(file).includes(query));
    results.className = 'lib-' + mode;
    gridButton.setAttribute('aria-pressed', String(mode === 'grid'));
    listButton.setAttribute('aria-pressed', String(mode === 'list'));
    for (const button of cats.children) button.setAttribute('aria-pressed', String(button.dataset.category === libraryCategory));
    count.textContent = '显示 ' + filtered.length + ' / ' + files.length + ' 项';
    results.replaceChildren(...filtered.map(file => fileCard(file, filtered, { grid: mode === 'grid' })));
    if (!filtered.length) results.append(el('p', '没有匹配的素材', 'library-empty'));
  }
  search.oninput = () => { libraryQuery = search.value; showResults(); };
  tools.append(search, switches, count);
  toolbar.append(tools, cats);
  box.append(toolbar, results);
  showResults();
}
function historyLibrary(box) {
  const history = new Map();
  for (const a of model.materials.history) {
    const file = asFile({ ...a, group: [a.kind, a.date?.slice(0, 10)].filter(Boolean).join(' · ') });
    history.set(file.rel || file.name, file);
  }
  for (const file of (model.workspace?.history || []).map(asFile)) history.set(file.rel || file.name, file);
  const files = [...history.values()];
  const deleted = cut.clips.filter(c => edit(c).deleted);
  if (!files.length && !deleted.length) {
    box.append(el('p', '暂无历史记录', 'library-empty'));
    return;
  }
  const results = el('div', undefined, 'lib-list');
  function showHistory() {
    closeInline();
    const query = historyQuery.trim().toLocaleLowerCase();
    const filtered = files.filter(file => fileSearch(file).includes(query));
    results.replaceChildren(...filtered.map(file => fileCard(file, filtered, { history: true })));
    for (const c of deleted) {
      const title = label(c) + ' · ' + c.title;
      if (!title.toLocaleLowerCase().includes(query)) continue;
      const item = el('div', undefined, 'item');
      item.append(el('strong', title), el('p', '已从时间轴移除'), action('放回原位', () => change('restore', c)));
      if (c.file || c.thumbnail) libraryPreview(item, { name: c.title, href: sceneUrl(c.file || c.thumbnail) });
      results.append(item);
    }
    if (!results.childElementCount) results.append(el('p', '没有匹配的历史记录', 'library-empty'));
  }
  if (files.length + deleted.length > 6) {
    const search = el('input');
    search.type = 'search';
    search.placeholder = '搜索历史记录…';
    search.setAttribute('aria-label', '搜索历史记录');
    search.value = historyQuery;
    search.oninput = () => { historyQuery = search.value; showHistory(); };
    box.append(search);
  } else historyQuery = '';
  box.append(results);
  showHistory();
}
function renderLibrary() {
  if (!model || library.hidden) return;
  const box = $('library-body');
  const { materials, workspace } = model;
  const signature = JSON.stringify(libraryTab === 'original' ? [libraryTab, importing, materials.inputs,
    workspace?.items.filter(file => file.stageId === 'input')] : libraryTab === 'history' ?
    [libraryTab, cut.revision, materials.history, workspace?.history] :
    [libraryTab, cut.revision, workspace?.items, workspace?.categories]);
  if (librarySignature === signature) return;
  librarySignature = signature;
  const top = box.scrollTop;
  const focusedSearch = box.contains(document.activeElement) && document.activeElement.type === 'search' &&
    document.activeElement.getAttribute('aria-label');
  const openFile = box.dataset.tab === libraryTab ? inlineFile?.row.dataset.file : null;
  box.dataset.tab = libraryTab;
  silenceLibrary();
  closeInline();
  box.replaceChildren();
  for (const button of document.querySelectorAll('.library-tabs button'))
    button.setAttribute('aria-pressed', String(libraryTab === button.dataset.tab));
  if (libraryTab === 'original') originalLibrary(box);
  else if (libraryTab === 'processed') processedLibrary(box);
  else historyLibrary(box);
  if (openFile) {
    const restored = [...box.querySelectorAll('[data-file]')].find(card => card.dataset.file === openFile);
    restored?.querySelector('.file-actions [aria-expanded]')?.click();
  }
  if (focusedSearch) {
    [...box.querySelectorAll('input[type="search"]')].find(input => input.getAttribute('aria-label') === focusedSearch)
      ?.focus({ preventScroll: true });
  }
  box.scrollTop = top;
}
async function change(op, c, value) {
  if (busy) return;
  busy = true;
  controls();
  stop();
  report('正在应用剪辑…', true);
  try {
    await json('/__workbench/cut', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision: cut.revision, id: c?.id, action: op, value }),
    });
    await refresh();
    if (selectedClip()) remember(selectedClip());
    report(
      {
        hide: '已关闭',
        show: '已启用',
        remove: '已从轨道移除',
        restore: '已放回原位',
        undo: '已撤销',
        redo: '已重做',
        shift: '已移动',
        gain: '已调整音量',
      }[op] + (c ? ' · ' + label(c) : ''),
    );
  } catch (e) {
    report(e.message, true);
    await refresh();
  } finally {
    busy = false;
    controls();
  }
}
function number(s) {
  if (/^\d+$/.test(s)) return +s;
  const d = '零一二三四五六七八九',
    n = s.replace('两', '二').split('十');
  return n.length === 1
    ? d.indexOf(s.replace('两', '二'))
    : (n[0] ? d.indexOf(n[0]) : 1) * 10 + (n[1] ? d.indexOf(n[1]) : 0);
}
function command(raw) {
  let text = raw
    .trim()
    .replace(/[，。、！？,!\s]/g, '')
    .replace(/\.$/, '')
    .replace(
      /[動畫號樂聲頻關閉隱顯刪銷復個遲啟靜調]/g,
      (ch) =>
        ({
          動: '动',
          畫: '画',
          號: '号',
          樂: '乐',
          聲: '声',
          頻: '频',
          關: '关',
          閉: '闭',
          隱: '隐',
          顯: '显',
          刪: '删',
          銷: '销',
          復: '复',
          個: '个',
          遲: '迟',
          啟: '启',
          靜: '静',
          調: '调',
        })[ch],
    );
  text = text
    .replace(/(动画|音乐|音效|视频|人声)(?:分类|轨道)(?:里面的|里的|中的|的)?/g, '$1')
    .replace(/第([零一二两三四五六七八九十0-9]+)(?:个|段|首)(动画|音乐|音效|视频|人声)/g, '$2$1号')
    .replace(/(动画|音乐|音效|视频|人声)片段(?:编号)?/g, '$1');
  if (/^(撤销|撤回|撤消)(上一步)?$/.test(text)) {
    void change('undo');
    return;
  }
  if (/^(重做|恢复上一步|撤销撤销)$/.test(text)) {
    void change('redo');
    return;
  }
  const ref =
    /(动画|原生视频|视频|人声|音乐|音效)(?:片段)?(?:第|编号)?(\d+|[一二两三四五六七八九十零]+)(?:号|段)?/;
  const m = text.match(ref);
  const c = m
    ? cut.clips.find((c) => types[c.kind] === m[1].replace('原生', '') && c.number === number(m[2]))
    : selectedClip();
  if (!c) {
    report('请点选片段或说出类别和编号');
    return;
  }
  if (m && c.id !== selected) choose(c);
  const verb = text
    .replace(m?.[0] || '', '')
    .replace(/^(请|把|将)+/, '')
    .replace(/(这个|这段|片段|一下|给我)/g, '');
  if (/^(隐藏|关闭|关掉|静音)$/.test(verb)) void change('hide', c);
  else if (/^(启用|显示|打开|取消隐藏|取消静音)$/.test(verb)) void change('show', c);
  else if (/^(移除|删除|删掉)$/.test(verb)) void change('remove', c);
  else if (/^(恢复|放回原位)$/.test(verb)) void change(edit(c).deleted ? 'restore' : 'show', c);
  else if (/^(播放|回放|看看|试听)$/.test(verb)) {
    choose(c);
    replay(start(c), end(c));
  } else if (/^(轻一点|小声一点|音量小一点|调低一点)$/.test(verb) && audioKind(c))
    void change('gain', c, Math.max(-60, (edit(c).db || 0) - 3));
  else if (!verb) choose(c);
  else {
    const shift = verb.match(/^(提前|推迟|延后|晚|早)(半|\d+(?:\.\d+)?|[一二两三四五六七八九十]+)秒(?:进|开始)?$/);
    const gain = verb.match(/^(?:音量|设为|音量设为)(-?\d+(?:\.\d+)?)(?:db|分贝)$/i);
    if (shift) {
      const n = shift[2] === '半' ? 0.5 : /^\d/.test(shift[2]) ? Number(shift[2]) : number(shift[2]);
      void change('shift', c, (/^(提前|早)$/.test(shift[1]) ? -1 : 1) * n);
    } else if (gain) void change('gain', c, Number(gain[1]));
    else {
      choose(c, { jump: false });
      report('片段已定位。复杂修改可在当前对话中描述，此指令尚未执行。', true);
    }
  }
}
let refreshTask;
function refresh() {
  if (refreshTask) return refreshTask;
  refreshTask = load().finally(() => (refreshTask = null));
  return refreshTask;
}
function loadScene(m, previousError) {
  sceneLoad?.abort();
  const loading = new AbortController();
  sceneLoad = loading;
  ready = framePending = false;
  $('play').disabled = true;
  $('pick').hidden = true;
  const scene = $('scene');
  scene.onload = null;
  scenePending = Boolean(m.page && !m.sceneInputError);
  if (!scenePending) {
    $('scene-loading').hidden = true;
    scene.removeAttribute('src');
    if (m.sceneInputError) report('无法打开工程预览：' + m.sceneInputError, true);
    return;
  }
  $('scene-loading').hidden = false;
  scene.onload = async () => {
    try {
      const win = getScene();
      await waitForScene(win, loading.signal);
      if (loading.signal.aborted) return;
      win.applyWorkbenchEdits?.(cut.edits);
      ready = true;
      scenePending = false;
      $('play').disabled = false;
      $('pick').hidden = viewMode !== 'live' || !cut.clips.some(c => !audioKind(c));
      $('scene-loading').hidden = true;
      if (previousError && $('notice').textContent === '无法打开工程预览：' + previousError)
        $('notice').hidden = true;
      fit();
      void draw();
    } catch (e) {
      if (!loading.signal.aborted) {
        scenePending = false;
        $('scene-loading').hidden = true;
        report('无法打开工程预览：' + e.message, true);
      }
    }
  };
  scene.src = asFile({ url: m.page }).url?.replace(/^\/project\//, '/__scene/') || 'about:blank';
}
function syncLiveScene(changed = false, previousError) {
  if (viewMode !== 'live') return;
  const key = JSON.stringify([model.page, model.sceneInputError, model.sceneTextRevision, model.renderRevision]);
  if (key !== mountedSceneKey) {
    mountedSceneKey = key;
    stop();
    loadScene(model, previousError);
  } else if (ready && changed) {
    getScene().applyWorkbenchEdits?.(cut.edits);
    $('pick').hidden = !cut.clips.some(c => !audioKind(c));
    void draw();
  }
}
function setVideoTime(value) {
  if (!video.readyState) { videoSeek = value; return; }
  videoSeek = undefined;
  video.currentTime = Math.min(value, Number.isFinite(video.duration) ? video.duration : value);
}
function syncVideoClock() {
  if (viewMode !== 'video' || videoSeek !== undefined || !video.readyState) return;
  time = video.currentTime;
  clock(!video.paused);
  if (loop && (time >= loop[1] || video.ended)) {
    const end = loop[1];
    loop = null;
    stop();
    seek(Math.max(0, end - 1 / model.fps));
  }
}
video.onloadedmetadata = () => {
  if (viewMode !== 'video') return;
  if (videoSeek !== undefined) setVideoTime(videoSeek);
  syncVideoClock();
};
video.ontimeupdate = syncVideoClock;
video.onended = syncVideoClock;
video.onplay = () => {
  if (viewMode !== 'video') { video.pause(); return; }
  review.pauseMedia();
  silenceLibrary();
  cancelAnimationFrame(videoFrame);
  function tickVideo() {
    if (viewMode !== 'video' || video.paused) return;
    syncVideoClock();
    if (!video.paused) videoFrame = requestAnimationFrame(tickVideo);
  }
  tickVideo();
};
video.onpause = () => cancelAnimationFrame(videoFrame);
video.onerror = () => {
  if (viewMode === 'video' && video.getAttribute('src')) report('成片视频暂时无法载入。');
};
function exportOption(file) {
  const name = file.rel?.split('/').at(-1) || file.name;
  const note = /^silent/i.test(name) ? '无声' : /(?:no-?sub)/i.test(name) ? '无字幕' :
    /^final(?:-1080p)?\.mp4$/i.test(name) && model.captions?.length ? '带字幕' : '';
  return name + (note ? ' · ' + note : '');
}
function updateMonitor() {
  const exports = workspaceExports(), select = $('export-select');
  const files = localVideo && !exports.some(file => file.rawUrl === localVideo.rawUrl) ? [...exports, localVideo] : exports;
  const active = files.find(file => (file.rawUrl || file.url) === chosenExport) || files[0];
  const options = JSON.stringify(files.map(file => [file.rel, file.name, file.rawUrl || file.url]));
  if (select.dataset.key !== options) {
    select.dataset.key = options;
    select.replaceChildren(...files.map(file => {
      const option = el('option', exportOption(file));
      option.value = file.rawUrl || file.url;
      return option;
    }));
  }
  $('monitor-bar').hidden = !files.length && !sceneList().length;
  select.hidden = viewMode !== 'video' || !files.length;
  if (active) {
    chosenExport = active.rawUrl || active.url;
    select.value = chosenExport;
    if (viewMode === 'video') {
      const path = asFile(active).rawUrl;
      if (path && video.getAttribute('src') !== path) {
        videoSeek = time;
        video.src = path;
      }
    }
  }
  $('export-stale').hidden = viewMode !== 'video' || active?.isCurrent !== false;
  $('mode-video').disabled = !files.length;
  $('mode-video').setAttribute('aria-pressed', String(viewMode === 'video'));
  $('mode-live').setAttribute('aria-pressed', String(viewMode === 'live'));
  video.hidden = viewMode !== 'video';
  $('scene').hidden = viewMode !== 'live';
  $('play').hidden = viewMode !== 'live';
  $('pick').hidden = viewMode !== 'live' || !ready || !cut.clips.some(c => !audioKind(c));
  $('scene-loading').hidden = viewMode !== 'live' || !scenePending;
}
function switchMode(mode) {
  if (!model) return;
  if (mode !== viewMode) {
    if (viewMode === 'video' && video.readyState && videoSeek === undefined) time = video.currentTime;
    stop();
    loop = null;
    setPicking(false);
    viewMode = mode;
  }
  updateMonitor();
  if (mode === 'live') syncLiveScene();
  if (mode === 'live' || video.readyState) seek(time, false);
  fit();
}
function playExport(url) {
  const file = asFile({ url });
  if (!file.rawUrl || file.kind !== 'video') return;
  if (!workspaceExports().some(row => (row.rawUrl || row.url) === file.rawUrl)) localVideo = file;
  chosenExport = file.rawUrl;
  switchMode('video');
  if (video.paused) void play();
}
function updateHeader() {
  const readyCount = model.stages.filter(stage => stage.state === 'ready').length;
  const total = model.stages.length;
  $('completion-label').textContent = readyCount + ' / ' + total + ' 就绪';
  $('completion-bar').max = total || 1;
  $('completion-bar').value = readyCount;
  const lufs = model.workspace?.metrics?.lufs;
  $('project-spec').textContent = [model.size.replace('x', '×'), model.fps + 'fps',
    stamp(model.duration).slice(0, -1), Number.isFinite(lufs) && lufs.toFixed(1) + ' LUFS'].filter(Boolean).join(' · ');
  const running = (model.tasks || []).filter(task => task.status === 'running').length;
  const files = model.workspace?.recentActivity?.length || 0;
  $('header-summary').hidden = !readyCount && !model.duration && !running && !model.workspace?.hasArtifacts;
  $('live-status').classList.toggle('is-running', Boolean(running));
  const now = new Date();
  $('live-status').textContent = running ? '制作中 ' + running + ' 项' :
    '实时同步 · ' + now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  const count = running || files;
  $('activity-count').hidden = !count;
  $('activity-count').textContent = count || '';
}
async function load() {
  let [next, m] = await Promise.all([json('/__workbench/cut'), json('/__workbench/model')]);
  const title = m.title?.trim();
  const directoryId = /^[0-9a-f]{8}[0-9a-f]{4}4[0-9a-f]{3}[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  m.title = title && !directoryId.test(title) ? title : '动画';
  if (!next) {
    const mix = m.nativeStudio !== false && m.mix?.url;
    next = { revision: 'planning', clips: [], edits: {}, canUndo: false,
      mix: mix ? asFile({ url: mix }).rel : null, mixHash: mix ? m.mix.version : null };
  }
  $('mic').hidden = !m.dictation || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined';
  const previous = model, first = !cut;
  const changed = first || next.revision !== cutRevision;
  const tracksChanged = first || changed || previous.duration !== m.duration ||
    JSON.stringify(previous.workspace?.tracks) !== JSON.stringify(m.workspace?.tracks);
  const mixChanged = first || cut.mixHash !== next.mixHash || cut.mix !== next.mix;
  cut = next;
  model = m;
  if (first && m.renderRevision && resume.get('rev') === m.renderRevision) {
    const saved = Number(resume.get('t'));
    if (Number.isFinite(saved)) time = Math.max(0, Math.min(saved, m.duration - 1 / m.fps));
  }
  cutRevision = cut.revision;
  if (!libraryTab) libraryTab = 'original';
  if (!viewMode) viewMode = workspaceExports().length ? 'video' : 'live';
  else if (viewMode === 'video' && !workspaceExports().length && !localVideo) switchMode('live');
  $('project').textContent = m.title;
  document.title = m.title === '动画' ? '动画工作台' : m.title + ' · 动画工作台';
  $('duration').textContent = '/ ' + stamp(m.duration);
  updateHeader();
  updateMonitor();
  syncLiveScene(changed, previous?.sceneInputError);
  if (mixChanged) {
    const wasPlaying = playing;
    if (viewMode === 'live') stop();
    if (cut.mix) {
      $('mix').src = sceneUrl(cut.mix) + '?rev=' + encodeURIComponent(cut.mixHash || 'original');
      $('mix').currentTime = time;
    } else {
      $('mix').removeAttribute('src');
      $('mix').load();
    }
    if (wasPlaying && viewMode === 'live' && ready) void play();
  }
  if (previous?.renderRevision !== m.renderRevision) reportPosition();
  if (tracksChanged) timeline();
  else clock();
  controls();
  renderLibrary();
  renderCaptions();
  renderActivity();
  if (first && ((m.workspace?.metrics?.totalFiles || 0) >= 3 || workspaceExports().length ||
      m.stages.filter(stage => stage.state === 'ready').length >= 2)) selectSidebar($('progress'));
  else if (!$('review').hidden) review.update();
  fit();
}
function setPicking(value) {
  picking = value;
  $('pick').setAttribute('aria-pressed',String(value));
  $('monitor').classList.toggle('is-picking',value);
  $('play').setAttribute('aria-label',value ? '点选画面中的片段' : playing ? '暂停' : '播放');
  if (!value) $('hitmenu').hidden = true;
}
$('pick').onclick = () => { stop(); setPicking(!picking); };
function pickAt(e) {
  if (!ready) return;
  stop();
  const rect = $('scene').getBoundingClientRect(),
    x = (e.clientX - rect.left) / rect.width,
    y = (e.clientY - rect.top) / rect.height;
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  const hits = getScene().workbenchHitTest?.(time, x, y);
  const rows = cut.clips.filter(
    (c) =>
      !audioKind(c) &&
      !edit(c).hidden &&
      !edit(c).deleted &&
      start(c) <= time &&
      time < end(c) &&
      (Array.isArray(hits)
        ? hits.includes(c.id)
        : !c.bounds ||
          (x >= c.bounds[0] &&
            y >= c.bounds[1] &&
            x < c.bounds[0] + c.bounds[2] &&
            y < c.bounds[1] + c.bounds[3])),
  );
  if (rows.length === 1) {
    setPicking(false);
    choose(rows[0], { jump: false });
    report('已选 ' + label(rows[0]) + ' · ' + rows[0].title);
  } else if (rows.length) {
    const menu = $('hitmenu');
    menu.replaceChildren(...rows.map((c) => action(label(c) + ' ' + c.title, () => { setPicking(false); choose(c, { jump: false }); })));
    menu.hidden = false;
  } else report('当前位置没有可选画面片段');
}
$('form').onsubmit = (e) => {
  e.preventDefault();
  if (cut && !busy) command($('command').value);
};
$('hide').onclick = () => {
  const c = selectedClip();
  void change(edit(c).hidden ? 'show' : 'hide', c);
};
$('remove').onclick = () => {
  const c = selectedClip();
  void change(edit(c).deleted ? 'restore' : 'remove', c);
};
$('undo').onclick = () => change('undo');
$('redo').onclick = () => change('redo');
$('audition').onclick = () => {
  const c = selectedClip(), scene = selectedScene();
  if (c) replay(start(c), end(c));
  else if (scene) replay(scene.t0, scene.t1);
};
$('inspect-scene').onclick = () => {
  const scene = selectedScene();
  if (!scene) return;
  selectSidebar($('progress'));
  review.open('motion', scene.id);
};
$('play').onclick = e => {
  if (picking && e.detail) { pickAt(e); return; }
  setPicking(false);
  loop = null;
  void play();
};
for (const [id, d] of [
  ['back', -1],
  ['next', 1],
])
  $(id).onclick = () => {
    if (model) seekMain(time + d / model.fps);
  };
for (const tab of document.querySelectorAll('.library-tabs button')) tab.onclick = () => {
  if (!model || tab.dataset.tab === libraryTab) return;
  silenceLibrary();
  libraryTab = tab.dataset.tab;
  renderLibrary();
  $('library-body').scrollTop = 0;
};
$('captions').onclick = () => {
  if (!model) return;
  const open = panel !== 'captions';
  setPanel(open ? 'captions' : '');
  if (open) $('caption-search').focus({ preventScroll: true });
};
$('caption-search').oninput = renderCaptions;
$('close').onclick = () => {
  setPanel('');
  $('captions').focus({ preventScroll: true });
};
$('activity-btn').onclick = () => {
  if (!model) return;
  setPanel(panel === 'activity' ? '' : 'activity');
};
$('activity-close').onclick = () => {
  setPanel('');
  $('activity-btn').focus({ preventScroll: true });
};
$('refresh-btn').onclick = async () => {
  const button = $('refresh-btn');
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = '刷新中…';
  try {
    await refresh();
    button.textContent = '已刷新';
  } catch (error) {
    report('刷新失败：' + error.message);
    button.textContent = '刷新';
  } finally {
    setTimeout(() => { button.textContent = '刷新'; button.disabled = false; }, 650);
  }
};
$('mode-live').onclick = () => switchMode('live');
$('mode-video').onclick = () => switchMode('video');
$('export-select').onchange = () => {
  stop();
  loop = null;
  chosenExport = $('export-select').value;
  updateMonitor();
};
$('zoom').onchange = () => {
  timeline();
  clock(true);
};
const review = productionReview({
  $, el, action, stamp, sceneUrl, getModel: () => model, getCut: () => cut, getTime: () => time,
  pauseMain: pauseForReview, seekMain, playExport, overlay,
});
function selectSidebar(tab) {
  if (!model || tab.getAttribute('aria-selected') === 'true') return;
  const showProgress = tab === $('progress');
  for (const button of $('sidebar-tabs').children) {
    button.setAttribute('aria-selected', String(tab === button));
    button.tabIndex = tab === button ? 0 : -1;
  }
  $('library').hidden = showProgress;
  $('review').hidden = !showProgress;
  if (showProgress) {
    silenceLibrary();
    if (libraryRequest) closeInline();
    review.open();
  } else {
    review.suspend();
    renderLibrary();
  }
}
for (const tab of $('sidebar-tabs').children) tab.onclick = () => selectSidebar(tab);
$('sidebar-tabs').onkeydown = event => {
  const tabs = Array.from($('sidebar-tabs').children);
  let next;
  if (event.key === 'Home') next = tabs[0];
  else if (event.key === 'End') next = tabs.at(-1);
  else if (['ArrowLeft','ArrowRight'].includes(event.key)) next = tabs.find(tab => tab !== event.target);
  if (next) { event.preventDefault(); selectSidebar(next); next.focus(); }
};
const isMac = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform);
const shortcuts = {
  hide: 'Y', remove: isMac ? 'Delete / ⌫' : 'Delete', audition: 'Shift + Space', play: 'Space',
  undo: isMac ? '⌥ Z / ⌘ Z' : 'Ctrl + Z', redo: isMac ? '⌥ ⇧ Z / ⌘ ⇧ Z' : 'Ctrl + Shift + Z',
};
const keyNames = {
  hide: 'Y', remove: isMac ? 'Delete Backspace' : 'Delete', audition: 'Shift+Space', play: 'Space',
  undo: isMac ? 'Alt+Z Meta+Z' : 'Control+Z', redo: isMac ? 'Alt+Shift+Z Meta+Shift+Z' : 'Control+Shift+Z',
};
for (const [id, keys] of Object.entries(shortcuts)) {
  $(id).title = keys;
  $(id).setAttribute('aria-keyshortcuts', keyNames[id]);
  $(id).dataset.shortcut = keys.split(' / ')[0];
}
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || overlay.isOpen()) return;
  if (e.key === 'Escape') {
    if (panel) $(panel === 'activity' ? 'activity-close' : 'close').click();
    else if (picking) setPicking(false);
    else { silenceLibrary(); review.pauseMedia(); }
    return;
  }
  if (e.target.closest?.('#review,#sidebar-tabs,#sidebar-resizer')) return;
  if (e.code === 'Space' && !e.shiftKey && e.target.closest?.('button:not(#play),audio,video,a')) return;
  if (!cut || panel || e.target.isContentEditable || e.target.closest?.('input,textarea,select,[role="textbox"]')) return;
  const mod = e.ctrlKey || e.metaKey || e.altKey;
  let id;
  if ((e.code === 'KeyZ' || e.key.toLowerCase() === 'z') &&
      (e.ctrlKey && !e.altKey && !e.metaKey || isMac && !e.ctrlKey && e.altKey !== e.metaKey))
    id = e.shiftKey ? 'redo' : 'undo';
  else if (!mod && !e.shiftKey && (e.code === 'KeyY' || e.key.toLowerCase() === 'y')) id = 'hide';
  else if (!mod && !e.shiftKey && (e.key === 'Delete' || isMac && e.key === 'Backspace')) {
    if (selectedClip() && !edit(selectedClip()).deleted) id = 'remove';
    else return;
  } else if (!mod && e.code === 'Space') id = e.shiftKey ? 'audition' : 'play';
  if (!id) return;
  e.preventDefault();
  if (!e.repeat && !busy) {
    if (id === 'play' && viewMode === 'video') { loop = null; void play(); }
    else if (!$(id).disabled) $(id).click();
  }
});
let recorder, recordingTimer;
$('mic').onclick = async () => {
  if (recorder?.state === 'recording') {
    recorder.stop();
    return;
  }
  try {
    stop();
    $('solo').pause();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    try {
      recorder = new MediaRecorder(stream);
    } catch (e) {
      stream.getTracks().forEach((t) => t.stop());
      throw e;
    }
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = async () => {
      clearTimeout(recordingTimer);
      stream.getTracks().forEach((t) => t.stop());
      $('mic').textContent = '听写中';
      $('mic').disabled = true;
      $('mic').setAttribute('aria-pressed', 'false');
      try {
        const type = recorder.mimeType;
        const result = await json('/__workbench/dictate', {
          method: 'POST',
          headers: { 'Content-Type': type },
          body: new Blob(chunks, { type }),
        });
        if (!result.text) throw Error('没有识别到指令');
        $('command').value = result.text;
        command(result.text);
      } catch (e) {
        report(e.message, true);
      } finally {
        $('mic').textContent = '口述';
        $('mic').disabled = false;
      }
    };
    recorder.start();
    $('mic').textContent = '说完执行';
    $('mic').setAttribute('aria-pressed', 'true');
    recordingTimer = setTimeout(() => {
      if (recorder?.state === 'recording') recorder.stop();
    }, 30000);
  } catch (e) {
    report('麦克风未能启用，可使用输入框或系统听写。');
  }
};
window.addEventListener('pagehide', () => {
  if (recorder?.state === 'recording') {
    recorder.onstop = null;
    recorder.stream.getTracks().forEach((t) => t.stop());
  }
});
new ResizeObserver(() => {
  fit();
  timeline();
}).observe($('monitor'));
async function poll() {
  try {
    await refresh();
  } catch (e) {
    report('工作台：' + e.message, true);
  } finally {
    setTimeout(poll, 3500);
  }
}
void poll();

const resizer = $('sidebar-resizer'), main = document.querySelector('main');
const sidebarKey = 'motion-sidebar-width';
let preferredWidth, dragPointer;
try { preferredWidth = Number(sessionStorage.getItem(sidebarKey)) || null; } catch {}
function setSidebarWidth(width, persist = false) {
  const vw = document.documentElement.clientWidth;
  const min = Math.round(Math.min(480, Math.max(290, vw * 0.28)));
  const max = Math.max(min, Math.round(vw * 0.66));
  const pixels = Math.round(Math.min(max, Math.max(min, width ?? vw * 0.4)));
  main.style.setProperty('--sidebar-width', width == null ? '' : pixels + 'px');
  resizer.setAttribute('aria-valuemin', String(min));
  resizer.setAttribute('aria-valuemax', String(max));
  resizer.setAttribute('aria-valuenow', String(width == null ? Math.max(300, Math.round(vw * 0.4)) : pixels));
  preferredWidth = width == null ? null : pixels;
  if (persist) {
    try {
      if (preferredWidth == null) sessionStorage.removeItem(sidebarKey);
      else sessionStorage.setItem(sidebarKey, String(preferredWidth));
    } catch {}
  }
}
resizer.onpointerdown = event => {
  if (event.button !== 0) return;
  dragPointer = event.pointerId;
  resizer.setPointerCapture(dragPointer);
  resizer.classList.add('is-active');
  resizer.focus({ preventScroll: true });
};
resizer.onpointermove = event => {
  if (event.pointerId === dragPointer)
    setSidebarWidth(event.clientX - main.getBoundingClientRect().left + 3);
};
resizer.onlostpointercapture = () => {
  dragPointer = undefined;
  resizer.classList.remove('is-active');
  setSidebarWidth(preferredWidth, true);
};
resizer.ondblclick = () => setSidebarWidth(null, true);
resizer.onkeydown = event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const current = $('workspace-sidebar').getBoundingClientRect().width;
  setSidebarWidth(current + (event.key === 'ArrowLeft' ? -28 : 28), true);
};
setSidebarWidth(preferredWidth);
window.addEventListener('resize', () => setSidebarWidth(preferredWidth));
