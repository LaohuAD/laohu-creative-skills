import {
  copyText, formatRelativeTime, renderCodeDocument, renderJsonDocument,
  renderMarkdownDocument, renderPlainTextDocument, renderSrtDocument,
} from './rich-viewers.js';

export const documentKinds = new Set(['markdown', 'srt', 'json', 'text', 'code']);

function projectPath(value) {
  if (typeof value !== 'string' || !/^\/(?:project|__scene)\//.test(value)) return null;
  try {
    const url = new URL(value, location.origin);
    const pathname = decodeURIComponent(url.pathname);
    if (url.origin === location.origin && /^\/(?:project|__scene)\//.test(pathname) &&
        !pathname.includes('\\') && !pathname.split('/').slice(2).some(part => !part || part.startsWith('.'))) return value;
  } catch {}
  return null;
}

export function asFile(row) {
  const url = projectPath(row.url || row.href || row.rawUrl);
  const rawUrl = projectPath(row.rawUrl) || url;
  const rel = row.rel || (rawUrl && decodeURIComponent(rawUrl.split(/[?#]/, 1)[0].split('/').slice(2).join('/')));
  const extension = rel?.split('.').pop()?.toLowerCase() || '';
  let kind = row.kind;
  if (!['image', 'audio', 'video', 'html', ...documentKinds].includes(kind)) {
    if (/^(png|jpe?g|webp|gif|avif|svg)$/.test(extension)) kind = 'image';
    else if (/^(mp4|m4v|mov|webm)$/.test(extension)) kind = 'video';
    else if (/^(mp3|wav|flac|m4a|aac|ogg|opus)$/.test(extension)) kind = 'audio';
    else if (/^html?$/.test(extension)) kind = 'html';
    else if (/^(srt|vtt)$/.test(extension)) kind = 'srt';
    else if (/^(md|markdown|mdown)$/.test(extension)) kind = 'markdown';
    else if (extension === 'json') kind = 'json';
    else if (/^(js|mjs|cjs|css|ts|tsx|jsx|py|sh)$/.test(extension)) kind = 'code';
    else kind = 'text';
  }
  return { ...row, url, rawUrl, rel, kind, extension, name: row.name || row.title || rel || '文件' };
}

export function reviewPage(url, chapters) {
  if (!projectPath(url)) return null;
  if (url.startsWith('/__scene/out/')) return url;
  if (url === chapters) return url.replace(/^\/project\//, '/__scene/');
  return null;
}

export async function readDocument(item, { signal, onJumpTime, getCurrentTime }) {
  const response = await fetch(item.rawUrl || item.url, { signal, cache: 'no-store' });
  if (!response.ok) throw Error('文件暂时无法读取');
  const raw = await response.text();
  signal.throwIfAborted();
  const options = { rel: item.rel, title: item.name, baseUrl: item.url, onJumpTime, getCurrentTime };
  switch (item.kind) {
    case 'markdown': return renderMarkdownDocument(raw, { ...options, compact: true, showTocByDefault: false });
    case 'srt': return renderSrtDocument(raw, options);
    case 'json': return renderJsonDocument(raw, options);
    case 'code': return renderCodeDocument(raw, options);
    default: return renderPlainTextDocument(raw, options);
  }
}

export async function waitForScene(win, signal) {
  // A module can still be waiting on project fonts after the iframe fires load.
  const deadline = performance.now() + 180_000;
  let legacy;
  while (!signal.aborted) {
    const ready = win.ready;
    if (typeof ready?.then === 'function' && ready !== legacy?.promise) {
      const state = {promise: ready, settled: false};
      legacy = state;
      Promise.resolve(ready).then(() => { state.settled = true; }, error => {
        state.error = error || Error('工程初始化失败');
      });
    }
    if (legacy?.error) throw legacy.error;
    if ((!legacy || legacy.settled) && typeof win.render === 'function' &&
        (win.READY === true || win.READY === undefined) && win.document.fonts?.status !== 'loading') return;
    if (performance.now() >= deadline) throw Error('等待工程画面准备超时');
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  signal.throwIfAborted();
}

export function renderScene(win, time, fps) {
  return win.RENDER_CONTEXT === true ? win.render(time, {frameTime: time, fps}) : win.render(time);
}

// Stage navigation and all evidence share this panel. Its preview owns a
// separate clock so inspecting a shot never moves the editing playhead.
export function productionReview({ $, el, action, stamp, sceneUrl, getModel, getCut, getTime, pauseMain, seekMain, playExport, overlay }) {
  const panel = $('review'), stages = $('review-stages'), detail = $('review-detail');
  const names = { motion: '分段动画制作' };
  const labels = {
    waiting: '待制作', running: '制作中', ready: '已就绪', stopped: '待重试',
    partial: '部分完成', review: '待评审', checking: '核验中', rework: '待返工',
  };
  function directory(menu, label) {
    const box = el('section', undefined, 'review-directory');
    const heading = el('h3', label);
    const search = el('input');
    search.type = 'search'; search.placeholder = '搜索'+label;
    search.setAttribute('aria-label', search.placeholder);
    const empty = el('p', '没有匹配项');
    empty.hidden = true;
    menu.before(box);
    box.append(heading, search, menu, empty);
    function filter() {
      const query = search.value.trim().toLocaleLowerCase();
      let count = 0;
      for (const button of menu.children) {
        const text = [button.textContent, button.dataset.search].join(' ').toLocaleLowerCase();
        button.hidden = !text.includes(query);
        if (!button.hidden) count++;
      }
      empty.hidden = count > 0;
    }
    search.oninput = filter;
    return {box, heading, search, filter};
  }
  const stageDirectory = directory(stages,'制作步骤');
  const completion = el('span', '', 'step-count');
  stageDirectory.heading.append(completion);
  const menu = $('review-items');
  const list = directory(menu,'条目');
  list.box.hidden = true;
  function indicator() {
    const icon = el('span', undefined, 'work-indicator');
    icon.setAttribute('role','img');
    return icon;
  }
  function paint(node, state) {
    node.dataset.workState = state;
    const icon = node.querySelector('.work-indicator');
    if (icon) { icon.setAttribute('aria-label',labels[state]); icon.title = labels[state]; }
    const label = node.querySelector('.work-label');
    if (label) label.textContent = labels[state];
  }
  function progressView(m, cut) {
    const active = c => !cut.edits[c.id]?.hidden && !cut.edits[c.id]?.deleted;
    const visuals = cut.clips.filter(c => c.kind === 'animation' || c.kind === 'video');
    const unitClips = u => visuals.filter(c => u.clipIds?.includes(c.id) || c.scene === u.id || c.id === u.clipId);
    const assets = m.workspace?.stageAssets ?? {};
    const motion = new Map((assets.motion || []).map(row => [row.id, row]));
    const sourceUnits = cut.units?.length ? cut.units : m.units?.length ? m.units : m.shots || [];
    const units = sourceUnits.filter(u => {
      const clips = unitClips(u);
      return !clips.length || clips.some(active);
    }).map(u => {
      const file = motion.get(u.id);
      if (!file) return u;
      const combined = { ...file, ...u };
      for (const field of ['thumbnail', 'act', 'climate', 'companionUrls', 'rel', 'meta']) {
        if (file[field] != null) combined[field] = file[field];
      }
      return combined;
    });
    const frames = [...m.materials.designFrames];
    for (const f of m.framePlan) {
      if (!frames.some(x => x.id === f.id)) frames.push(f);
    }
    const rows = { ...m.materials.sound, motion: units, cover: frames, chapters: m.chapterAxis, srt: m.captions,
      input: m.materials.inputs.filter(a => a.uses.length).map(a => ({ ...a, id: a.file })) };
    const tasks = [...(m.tasks || [])];
    if (m.editing) {
      const edit = m.editing;
      const matching = edit.stage === 'motion' && units.find(u => unitClips(u).some(c => c.id === edit.clip));
      tasks.push({ ...edit, item: matching?.id || edit.item, status: 'running' });
      if (edit.mix) tasks.push({ stage: 'mix', item: '', status: 'running' });
    }
    const work = new Map(), parents = new Map();
    const failed = value => ['stop', 'stopped', 'failed', 'error'].includes(value);
    for (const stage of m.stages) {
      const id = stage.id;
      const records = new Map(tasks.filter(t => t.stage === id).map(t => [String(t.item ?? ''), t.status]));
      const legacy = rows[id] || [];
      const entries = [...(legacy.length || (id === 'motion' && sourceUnits.length) ? legacy : assets[id] || [])];
      const extra = linkedItems.get(id);
      if (extra && !entries.some(row => row.id === extra.id || row.url === extra.url)) entries.push(extra);
      for (const t of tasks.filter(t => t.stage === id && t.item && (t.status === 'running' || failed(t.status)))) {
        if (!entries.some(r => String(r.id) === String(t.item))) entries.push({ id: t.item, title: t.title || t.item, upcoming: true });
      }
      rows[id] = entries;
      const phases = new Map();
      for (const row of entries) {
        const itemId = String(row.id ?? row.time);
        let generated = !row.upcoming;
        if (id === 'motion' && !row.url) generated = generated && (m.publishedShots?.includes(itemId) ||
          Boolean(m.page && !m.draft && (!row.timeState || row.timeState === 'bound') && !row.issues?.length &&
            (unitClips(row).some(active) || (m.shots || []).some(s => s.id === itemId && s.t1 > s.t0))));
        if (id === 'cover' && frames.length) generated = Boolean(row.file && (m.projectPhase === 'explore' ||
          m.implementationFrames.some(f => f.id === row.id && f.time === row.time)));
        const task = records.get(itemId);
        phases.set(itemId, task === 'running' || !task && row.state === 'running' ? 'running' :
          failed(task) ? 'stopped' : generated ? 'ready' : 'waiting');
      }
      work.set(id, phases);
      const states = [...phases.values()], top = records.get('');
      const native = m.executionStages?.[id];
      let state = labels[stage.state] ? stage.state : 'waiting';
      if (native === 'running' || top === 'running' || states.includes('running')) state = 'running';
      else if (failed(top) || failed(native) || states.includes('stopped')) state = 'stopped';
      parents.set(id, state);
    }
    return { rows, work, parents, unitClips, active };
  }
  const range = (a, b) => Number.isFinite(a) && Number.isFinite(b) ? stamp(a) + ' – ' + stamp(b) : '时码待对齐';
  const chosen = new Map(), linkedItems = new Map();
  let stageId, resourceKey, dispose = () => {}, disposeComparison = () => {};
  let pauseSegment;
  let comparisonMode, wipePosition = 50;
  function clearMedia() {
    dispose();
    dispose = () => {};
    pauseSegment = undefined;
    syncDocument = undefined;
  }
  function scenePlayer(host, item, m, cut) {
    if (m.sceneInputError) {
      host.append(el('p', m.sceneInputError, 'review-note'));
      return;
    }
    const monitor = el('div', undefined, 'review-monitor'), frame = el('iframe');
    frame.title = '当前区间工程画面';
    frame.tabIndex = -1;
    if (item.onCanvas) frame.setAttribute('scrolling','no');
    monitor.append(frame);
    const sound = el('audio'), clock = el('output', stamp(item.from));
    const loading = new AbortController();
    let active = true, running = false, requesting = false, version = 0, current = item.from, origin = 0, raf;
    const paintClock = () => { clock.textContent = item.still ? stamp(current) : stamp(current) + ' / ' + stamp(item.to); };
    const play = action('', async () => {
      if (running || requesting) { pause(); return; }
      pauseMain();
      requesting = true;
      const token = ++version;
      try {
        if (current >= item.to - 1 / m.fps) current = item.from;
        if (sound.hasAttribute('src')) { sound.currentTime = current; await sound.play(); }
        if (!active || token !== version) return;
        origin = performance.now() - current * 1000;
        running = true;
        requesting = false;
        updateButton();
        await tick(token);
      } catch {
        if (active && token === version) { pause(); clock.textContent = '本段播放失败'; }
      }
    });
    pauseSegment = pause;
    function updateButton() {
      const label = running ? '暂停' : '播放本段';
      play.setAttribute('aria-label', label);
      play.title = label;
      if (item.onCanvas) play.classList.toggle('is-playing', running);
      else play.textContent = label;
    }
    function pause() {
      running = requesting = false;
      version++;
      cancelAnimationFrame(raf);
      sound.pause();
      updateButton();
    }
    async function tick(token) {
      if (!active || !running || token !== version) return;
      current = sound.hasAttribute('src') ? sound.currentTime : (performance.now() - origin) / 1000;
      const ended = current >= item.to || sound.ended;
      if (ended) { sound.pause(); current = Math.max(item.from, item.to - 1 / m.fps); }
      try { await renderScene(frame.contentWindow, current, m.fps); }
      catch { if (active && token === version) { pause(); clock.textContent = '工程暂时无法显示这一帧'; } return; }
      if (!active || token !== version) return;
      paintClock();
      if (ended) pause();
      else raf = requestAnimationFrame(() => tick(token));
    }
    const [w, h] = m.size.split('x').map(Number);
    monitor.style.setProperty('--frame-aspect', w + ' / ' + h);
    frame.width = w; frame.height = h;
    const resize = new ResizeObserver(() => {
      frame.style.transform = 'translate(-50%, -50%) scale(' + Math.min(monitor.clientWidth / w, monitor.clientHeight / h) + ')';
    });
    resize.observe(monitor);
    const controls = el('div', undefined, 'review-player-controls');
    play.disabled = true; play.hidden = Boolean(item.still);
    updateButton();
    if (item.onCanvas) {
      host.classList.add('segment-player');
      host.style.setProperty('--segment-aspect', w + ' / ' + h);
      play.className = 'segment-surface';
      const icon = el('span', undefined, 'segment-icon');
      icon.setAttribute('aria-hidden','true');
      play.append(icon);
      clock.className = 'segment-clock';
      monitor.append(play,clock);
      host.append(monitor);
      clock.textContent = '正在加载片段…';
    } else {
      controls.append(play, clock); host.append(monitor, controls);
    }
    if (item.comparison) {
      controls.classList.add('frame-load-status');
      clock.textContent = '正在渲染工程画面…';
    }
    if (!item.still && cut.mix) sound.src = sceneUrl(cut.mix) + '?rev=' + encodeURIComponent(cut.mixHash || 'original');
    frame.onload = async () => {
      try {
        const win = frame.contentWindow;
        await waitForScene(win, loading.signal);
        if (loading.signal.aborted) return;
        win.applyWorkbenchEdits?.(cut.edits);
        await renderScene(win, current, m.fps);
        if (active) { play.disabled = false; paintClock(); if (item.comparison) controls.hidden = true; }
      } catch (error) { if (active) clock.textContent = error.message || '当前工程画面尚未就绪'; }
    };
    frame.src = '/__scene/' + m.page.slice('/project/'.length);
    dispose = () => { active = false; loading.abort(); pause(); resize.disconnect(); frame.onload = null; sound.removeAttribute('src'); sound.load(); };
  }
  function compareFrames(host, design, implementation, model, cut) {
    const compare = el('section', undefined, 'frame-comparison');
    const tools = el('div', undefined, 'compare-tools');
    const images = el('div', undefined, 'compare-images');
    const slider = el('input');
    slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = String(wipePosition);
    slider.setAttribute('aria-label', '拖动分界线比较设计与实现');
    const line = el('div', undefined, 'compare-divider');
    const mode = () => comparisonMode || 'pair';
    const pair = action('并排', () => { comparisonMode = 'pair'; layout(); });
    const wipe = action('叠图', () => { comparisonMode = 'wipe'; layout(); });
    const enlarge = action('', () => { panel.classList.toggle('comparison-large'); layout(); });
    function layout() {
      const overlay = Boolean(implementation) && mode() === 'wipe';
      compare.classList.toggle('is-wipe', overlay);
      pair.setAttribute('aria-pressed', String(!overlay));
      wipe.setAttribute('aria-pressed', String(overlay));
      slider.hidden = line.hidden = !overlay;
      enlarge.textContent = panel.classList.contains('comparison-large') ? '收回对照' : '放大对照';
    }
    slider.oninput = () => {
      wipePosition = Number(slider.value);
      images.style.setProperty('--split', wipePosition + '%');
      slider.setAttribute('aria-valuetext', '设计图显示至画面宽度的 ' + wipePosition + '%');
    };
    slider.oninput();
    tools.append(pair, wipe, enlarge);
    const target = el('figure', undefined, 'compare-design'), actual = el('figure', undefined, 'compare-implementation');
    const [w,h] = model.size.split('x').map(Number);
    images.style.setProperty('--frame-aspect', w + ' / ' + h);
    compare.style.setProperty('--frame-aspect-number', String(w/h));
    const targetScreen = el('div', undefined, 'compare-screen'), actualScreen = el('div', undefined, 'compare-screen');
    const photo = el('img'); photo.src = design.file; photo.alt = '设计帧 · ' + design.title;
    photo.onerror = () => { targetScreen.replaceChildren(el('span','设计图暂时无法读取')); };
    targetScreen.append(photo);
    target.append(el('figcaption','设计帧'),targetScreen);
    actual.append(el('figcaption','实现帧'),actualScreen);
    images.append(target,actual,line);
    const viewport = el('div', undefined, 'compare-viewport');
    viewport.append(images,slider);
    compare.append(tools,viewport);
    function drag(event) {
      const box = images.getBoundingClientRect();
      slider.value = String(Math.round(100*(event.clientX-box.left)/box.width));
      slider.oninput();
    }
    images.onpointerdown = event => {
      if (slider.hidden || event.button !== 0) return;
      images.setPointerCapture(event.pointerId);
      drag(event);
    };
    images.onpointermove = event => { if (images.hasPointerCapture(event.pointerId)) drag(event); };
    host.append(compare);
    if (implementation) {
      const at = Math.min(Math.round(implementation.time * model.fps) / model.fps, Math.max(0, model.duration - 1/model.fps));
      scenePlayer(actualScreen,{from:at, to:at+1/model.fps,still:true,comparison:true},model,cut);
    } else {
      actualScreen.append(el('span', '此时点的实现帧待就绪'));
      wipe.disabled = true;
    }
    layout();
  }
  function openImage(resource, files, triggerEl) {
    const images = files.filter(file => file.kind === 'image');
    const index = images.findIndex(img => img.url === resource.url);
    overlay.openLightbox(index < 0 ? [resource] : images, Math.max(index, 0), { triggerEl });
  }

  function showFile(host, item, textReady) {
    const path = item.rawUrl || item.url;
    if (item.kind === 'image') {
      const zoom = action('', () => openImage(item, galleryImages, zoom));
      zoom.className = 'review-image-wrap';
      zoom.classList.toggle('is-checker', Boolean(item.hasAlphaHint));
      zoom.setAttribute('aria-label', '放大灯箱 · ' + item.name);
      const image = el('img');
      image.alt = item.name;
      image.src = path;
      image.onerror = () => { zoom.replaceChildren(el('span', '当前图片无法载入', 'rv-notice')); };
      zoom.append(image);
      host.append(zoom);
    } else if (item.kind === 'audio' || item.kind === 'video') {
      const node = el(item.kind);
      node.onplay = pauseMain;
      node.controls = true;
      node.playsInline = true;
      node.preload = 'metadata';
      if (Number.isFinite(item.db)) node.volume = Math.min(1, 10 ** (item.db / 20));
      node.src = path;
      host.append(node);
      if (item.sampleTimes?.length) {
        const jumps = el('div', undefined, 'sfx-jump-row');
        jumps.append(el('span', '落点跳转'));
        for (const t of item.sampleTimes) jumps.append(action(stamp(t), () => seekMain(t)));
        host.append(jumps);
      }
      dispose = () => {
        node.pause();
        node.removeAttribute('src');
        node.load();
      };
    } else if (item.kind === 'html') {
      const url = reviewPage(item.url, getModel().chapters);
      if (!url) {
        host.append(el('p', '此页面不支持工作台内嵌预览。', 'rv-notice'));
        return;
      }
      const frame = el('iframe', undefined, 'review-html-frame');
      frame.title = item.name;
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      frame.onload = () => frame.contentDocument?.addEventListener('play', pauseMain, true);
      frame.src = url;
      host.append(frame);
      dispose = () => { frame.onload = null; frame.remove(); };
    } else {
      const pending = el('p', '正在读取…', 'rv-loading');
      const controller = new AbortController();
      host.append(pending);
      dispose = () => controller.abort();
      void readDocument(item, { signal: controller.signal, onJumpTime: seekMain, getCurrentTime: getTime })
        .then(rendered => {
          if (controller.signal.aborted) return;
          host.replaceChildren(rendered.element);
          syncDocument = rendered.syncActive;
          textReady();
        }).catch(() => {
          if (!controller.signal.aborted) pending.textContent = '成果暂时无法读取。';
        });
    }
  }

  function stageReport(report) {
    if (!report) return null;
    const { message, completed, next, waitingFor, done, total, updatedAt } = report;
    const groups = [['已完成', completed, 'ready'], ['接下来', next, 'partial'], ['待确认', waitingFor, 'running']];
    const progress = [done, total].some(Number.isFinite) ? [done ?? 0, total].filter(Number.isFinite).join(' / ') : '';
    if (!message && !progress && !updatedAt && !groups.some(([, items]) => items?.length)) return null;
    const card = el('details', undefined, 'stage-report-card');
    card.open = groups.reduce((count, [, items]) => count + (items?.length || 0), 0) <= 3 && (message?.length || 0) < 150;
    const summary = el('summary', '阶段报告');
    const meta = [progress, updatedAt && formatRelativeTime(Date.parse(updatedAt))].filter(Boolean).join(' · ');
    if (meta) summary.append(el('span', meta));
    card.append(summary);
    if (message) card.append(el('p', message));
    for (const [label, items, state] of groups) {
      if (!items?.length) continue;
      const section = el('div', undefined, 'stage-report-group');
      section.dataset.workState = state;
      const entries = el('ul');
      for (const value of items) entries.append(el('li', value));
      section.append(el('strong', label), entries);
      card.append(section);
    }
    return card;
  }

  let stageMenuKey, itemMenuKey, detailKey, reportKey;
  let syncDocument, restoreDetailScroll, reportOpen, galleryImages = [], suspended = false;
  const groups = el('div', undefined, 'group-pills');
  groups.setAttribute('aria-label', '画面分组');
  list.search.after(groups);
  groups.hidden = true;
  let coverGroup = '';
  const coverGroups = new Map([
    ['先导黄金帧', '先导黄金帧'], ['资产总览图', '总览图'], ['主视觉生图', '主视觉图'],
    ['分层透明组件', '分层与抠像'], ['透明抠像素材', '分层与抠像'], ['虚拟主讲人序列帧', '角色序列帧'],
  ]);

  function replaceMenu(nav, buttons) {
    const scroll = nav.scrollTop;
    const focused = nav.contains(document.activeElement) && document.activeElement;
    const key = focused?.dataset?.stage ?? focused?.dataset?.item;
    nav.replaceChildren(...buttons);
    if (key) [...nav.children].find(b => (b.dataset.stage ?? b.dataset.item) === key)?.focus({ preventScroll: true });
    nav.scrollTop = scroll;
  }

  function update() {
    const m = getModel(), cut = getCut(), view = progressView(m, cut);
    const stage = m.stages.find(s => s.id === stageId) || m.stages[0];
    if (!stage) return;
    stageId = stage.id;
    if (stageId !== 'cover') panel.classList.remove('comparison-large');
    const workspaceFiles = m.workspace?.stageAssets?.[stageId] || [];
    const isComparison = stageId === 'cover' && (m.materials.designFrames.length || m.framePlan.length);
    const isCues = stageId === 'srt' && m.captions.length;
    const namesForGroups = [...new Set(workspaceFiles.filter(row => row.kind === 'image').map(row => coverGroups.get(row.group) || row.group).filter(Boolean))];
    groups.hidden = stageId !== 'cover' || isComparison || namesForGroups.length < 2;
    if (!groups.hidden) {
      if (coverGroup && !namesForGroups.includes(coverGroup)) coverGroup = '';
      const key = JSON.stringify([coverGroup, namesForGroups]);
      if (groups.dataset.key !== key) {
        groups.dataset.key = key;
        groups.replaceChildren(...['', ...namesForGroups].map(group => {
          const button = action(coverGroups.get(group) || group || '全部', () => {
            coverGroup = group;
            update();
            [...groups.children].find(node => node.getAttribute('aria-pressed') === 'true')?.focus({ preventScroll: true });
          });
          button.setAttribute('aria-pressed', String(group === coverGroup));
          return button;
        }));
      }
    }
    const entries = view.rows[stageId].map(row => {
      const id = String(row.id ?? row.time);
      const uses = stageId === 'motion' ? view.unitClips(row).filter(view.active) : [];
      const primary = uses.find(c => c.id === row.clipId) || uses.find(c => c.scene === row.id) || uses[0];
      const name = isCues && row.text ? row.text.split('\n')[0] : row.title || row.name || id;
      const start = row.t0 ?? row.time;
      const timeText = Number.isFinite(row.t1) ? range(start, row.t1) : Number.isFinite(start) ? stamp(start) : '';
      const info = [timeText, row.group, row.uses?.length ? '调用 ' + row.uses.length + ' 次' : row.badge,
        row.timeState === 'planned' ? '计划' : row.timeState === 'waiting' ? '待对齐' : null].filter(Boolean).join(' · ');
      const thumbnail = row.thumbnail || (primary?.thumbnail && sceneUrl(primary.thumbnail)) ||
        (isComparison ? row.file : row.kind === 'image' ? row.url : null);
      return { id, row, name, start, info, thumbnail, number: primary?.number ?? row.number ?? (isCues ? Number(id) : undefined) };
    }).sort((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity) || (a.number ?? 0) - (b.number ?? 0));
    const filtered = groups.hidden || !coverGroup ? entries : entries.filter(entry => (coverGroups.get(entry.row.group) || entry.row.group) === coverGroup);
    const selected = filtered.find(entry => entry.id === chosen.get(stageId)) || filtered[0];
    if (selected) chosen.set(stageId, selected.id);
    const stageRows = m.stages.map((s, index) => ({
      id: s.id, title: names[s.id] || s.name, number: index + 1, count: view.rows[s.id].length,
    }));
    const stageSignature = JSON.stringify([stageId, stageRows]);
    if (stageMenuKey !== stageSignature) {
      stageMenuKey = stageSignature;
      replaceMenu(stages, stageRows.map(s => {
        const button = action('', () => {
          if (stageId === s.id) return;
          stageId = s.id;
          update();
          stages.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
        });
        button.dataset.stage = s.id;
        button.setAttribute('aria-current', String(s.id === stageId));
        const title = el('span', s.title, 'step-title');
        title.title = s.title;
        button.append(el('span', String(s.number).padStart(2, '0'), 'step-marker'), title);
        if (s.count) button.append(el('span', String(s.count), 'step-badge'));
        button.append(indicator());
        return button;
      }));
    }
    stageDirectory.filter();
    const sameStage = menu.dataset.stageId === stageId;
    if (!sameStage) {
      menu.dataset.stageId = stageId;
      list.search.value = '';
      menu.scrollTop = 0;
    }
    list.box.hidden = !entries.length;
    const itemsTitle = (names[stageId] || stage.name) + '条目';
    list.heading.textContent = itemsTitle + ' · ' + entries.length;
    list.search.placeholder = '搜索' + itemsTitle;
    list.search.setAttribute('aria-label', list.search.placeholder);
    menu.setAttribute('aria-label', itemsTitle);
    const itemSignature = JSON.stringify([stageId, selected?.id, filtered.map(({ id, name, info, number, thumbnail, row }) =>
      [id, name, info, number, thumbnail, row.rel, row.text, row.hasAlphaHint])]);
    if (itemMenuKey !== itemSignature) {
      itemMenuKey = itemSignature;
      replaceMenu(menu, filtered.map(entry => {
        const button = action('', () => {
          if (chosen.get(stageId) === entry.id) return;
          chosen.set(stageId, entry.id);
          update();
          menu.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
        });
        button.dataset.item = entry.id;
        button.dataset.search = [entry.id, entry.row.text, entry.row.rel, entry.row.group].filter(Boolean).join(' ');
        button.setAttribute('aria-current', String(entry === selected));
        const title = el('span', entry.name, 'review-item-name');
        title.title = entry.name;
        if (Number.isInteger(entry.number)) title.prepend(el('b', String(entry.number).padStart(2, '0'), 'review-item-number'));
        const body = el('span', undefined, 'review-item-copy');
        body.append(title);
        if (entry.info) body.append(el('small', entry.info));
        if (entry.thumbnail) {
          const image = el('img');
          image.alt = '';
          image.loading = 'lazy';
          image.src = entry.thumbnail;
          image.classList.toggle('is-checker', Boolean(entry.row.hasAlphaHint));
          button.append(image);
        }
        button.append(body, indicator());
        return button;
      }));
    }
    list.filter();

    const row = selected?.row;
    const stageMessage = m.stageReports?.[stageId]?.message;
    const stageNote = stageMessage && stage.note?.endsWith(stageMessage)
      ? stage.note.slice(0, -stageMessage.length).replace(/ · $/, '') : stage.note;
    const resources = [];
    function file(name, spec, note) {
      const r = asFile(typeof spec === 'string' ? { url: spec } : spec || {});
      if (!r.url || resources.some(resource => resource.url === r.url)) return;
      resources.push({ ...r, name: name || r.name, note: note || r.meta, key: r.url });
    }
    function live(name, from, to) {
      if (m.page && !m.draft && Number.isFinite(from) && to > from)
        resources.push({ name, from, to, onCanvas: stageId === 'motion', key: 'live-' + from + '-' + to });
    }
    let heading = selected?.name || names[stageId] || stage.name;
    let note = row?.meta || stageNote, prose, comparison;
    if (!row?.upcoming) {
      if (stageId === 'motion' && row) {
        const proofFrames = m.materials.designFrames.filter(f => row.directorText
          ? f.unitId === row.id || f.id === row.reuseFrameId : f.time >= row.t0 && f.time < row.t1);
        const segment = m.segments.find(s => row.directorText ? s.id === row.id : s.t0 === row.t0 && s.t1 === row.t1);
        note = [row.act, row.climate, range(row.t0, row.t1), segment?.state === 'checked' ? '整段已核验' : row.meta,
          row.timeState === 'planned' ? '计划时码' : row.timeState === 'waiting' ? '时码待对齐' : ''].filter(Boolean).join(' · ');
        if (!row.timeState || row.timeState === 'bound') live('本段回放', row.t0, row.t1);
        for (const f of proofFrames) file('关键设计帧 · ' + f.title, f.file);
        file('整段核验记录', segment?.proof);
        prose = [...new Set([row.description, row.directorText, ...(row.issues || []),
          !proofFrames.some(f => f.file || f.artifacts?.length) && row.frameReason].filter(Boolean))].join('\n\n');
        for (const f of proofFrames) if (!f.file && !f.artifacts?.length)
          prose += '\n计划帧　' + f.title + '　' + stamp(f.time);
      } else if (isComparison && row) {
        comparison = { design: row, implementation: m.implementationFrames.find(f => f.id === row.id && f.time === row.time) };
        note = [Number.isFinite(row.time) && stamp(row.time), m.projectPhase === 'explore' &&
          (m.directionConfirmationRecorded ? '方向确认已记录' : '方向探索 · 等候用户确认')].filter(Boolean).join(' · ');
        for (const sample of m.directionSamples ?? []) file('播放方向样片 · ' + range(sample.t0, sample.t1), sample.href, sample.title);
      } else if (isCues && row?.text) {
        heading = '字幕 ' + row.id;
        note = range(row.t0, row.t1);
        const srt = asFile({ url: m.subtitles || stage.href });
        const full = srt.url ? workspaceFiles.find(f => f.url === srt.url) || srt :
          workspaceFiles.find(f => f.kind === 'srt' && f.isCurrent) || workspaceFiles.find(f => f.kind === 'srt');
        file('完整 SRT', full);
        for (const json of workspaceFiles.filter(f => f.kind === 'json')) file(json.name, json);
        live('回放这句字幕', row.t0, row.t1);
      } else if (stageId === 'chapters' && row) {
        note = range(row.t0, row.t1) + (row.bound ? ' · 成片时钟' : ' · SRT 规划');
        if (row.bound) live('章节回放', row.t0, row.t1);
        file('章节播放器', m.chapters);
      } else if (row?.uses?.length) {
        note = '用于 ' + row.uses.map(id => cut.clips.find(c => c.id === id)?.title || id).join('、');
      }
      if (row && !(isCues && row.text) && !isComparison) file(row.kind === 'code' && stageId === 'motion' ? '场景代码' : row.name || row.title, row);
      for (const companion of row?.companionUrls ?? []) file(companion.label, companion);
      if (!row || stageId === 'brief' || stageId === 'srt' || stageId === 'export') {
        if (stageId === 'brief' && m.brief && !resources.length) file('Brief', m.brief);
        file('查看成果', stage.href);
      }
      if (stageId === 'mix' && cut.mixEdited) note = '已按片段修改重新混音，本版响度待复核。';
      if (stageId === 'export') file('预听本版最终混音', m.finalReviewAudio);
    }

    galleryImages = [...new Map([...resources, ...entries.map(entry => entry.row)]
      .filter(r => r.kind === 'image' && r.url).map(r => [r.url, r])).values()];
    const nextKey = JSON.stringify([stageId, selected?.id, row, heading, note, prose, comparison, resources,
      (comparison?.implementation || resources.some(r => !r.url)) ? [m.page, m.sceneInputError, m.renderRevision,
        m.sceneTextRevision, cut.revision] : null]);
    if (nextKey !== detailKey) {
      const previous = detail.querySelector('.review-item-detail');
      const sameItem = previous?.dataset.stage === stageId && previous?.dataset.item === selected?.id;
      const oldTop = sameItem ? previous.scrollTop : 0;
      const oldSearch = sameItem && previous.querySelector('.rv-search input, input.rv-search, .rv-cue-filter input, input.rv-cue-filter')?.value;
      const requestedKey = sameItem ? resourceKey : null;
      reportOpen = sameItem ? previous.querySelector('.stage-report-card')?.open : undefined;
      let pendingTop;
      clearMedia();
      disposeComparison();
      disposeComparison = () => {};
      detailKey = nextKey;
      reportKey = undefined;
      suspended = false;
      const header = el('div', undefined, 'review-heading');
      const title = el('h3', heading);
      title.title = heading;
      const actions = el('div', undefined, 'review-heading-actions');
      const workLabel = el('span', '', 'work-label');
      const resourceActions = el('div', undefined, 'review-resource-actions');
      actions.append(workLabel);
      if (Number.isFinite(selected?.start)) actions.append(action('跳至时码', () => seekMain(selected.start)));
      actions.append(resourceActions);
      header.append(title, actions);
      const preview = el('article', undefined, 'review-item-detail');
      preview.dataset.stage = stageId;
      if (selected) preview.dataset.item = selected.id;
      preview.setAttribute('aria-label', '所选内容');
      preview.classList.toggle('segment-detail', stageId === 'motion');
      if (row?.upcoming) {
        const pending = el('p', '', 'review-note');
        pending.dataset.awaitingResult = selected.id;
        preview.append(pending);
      } else {
        if (isCues && row?.text) preview.append(el('blockquote', row.text, 'review-cue'));
        if (note) preview.append(el('p', note, 'review-note'));
        if (comparison) {
          if (comparison.design.file) {
            compareFrames(preview, comparison.design, comparison.implementation, m, cut);
            disposeComparison = dispose;
            dispose = () => {};
          } else preview.append(el('p', '等待设计帧生成', 'review-note'));
        }
        if (row?.climate) {
          const climate = el('span', row.climate, 'climate-pill');
          climate.dataset.climate = row.climate;
          preview.append(climate);
        }
      }
      const content = el('div', undefined, 'review-content');
      content.append(preview);
      detail.replaceChildren(header, content);
      if (resources.length) {
        const tabs = el('div', undefined, 'resource-tabs');
        const media = el('div', undefined, 'review-media');
        const caption = el('p', undefined, 'review-note');
        function show(r, restore = false) {
          clearMedia();
          resourceKey = r.key;
          for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.key === r.key));
          media.classList.remove('segment-player');
          media.replaceChildren();
          resourceActions.replaceChildren();
          caption.textContent = r.note || '';
          caption.hidden = !r.note || r.note === note;
          if (documentKinds.has(r.kind)) {
            const btn = action('展开阅读', () => overlay.openDocument({ ...r, title: r.name, onJumpTime: seekMain, triggerEl: btn }));
            resourceActions.append(btn);
          } else if (r.kind === 'image') {
            const btn = action('放大灯箱', () => openImage(r, galleryImages, btn));
            resourceActions.append(btn);
          } else if (r.kind === 'html' && reviewPage(r.url, m.chapters)) {
            const btn = action('展开页面', () => overlay.openHtml({ ...r, title: r.name, url: reviewPage(r.url, m.chapters),
              onPlayPauseMain: pauseMain, triggerEl: btn }));
            resourceActions.append(btn);
          } else if (r.kind === 'video') {
            resourceActions.append(action('主屏播放', () => playExport(r.rawUrl || r.url)));
          }
          if (r.rel) {
            const btn = action('复制路径', () => copyText(r.rel, btn, '复制路径'));
            resourceActions.append(btn);
          }
          if (r.url) showFile(media, r, () => {
            if (restore && oldSearch) {
              const search = media.querySelector('input[type="search"]');
              if (search) { search.value = oldSearch; search.dispatchEvent(new Event('input')); }
            }
            if (restore && oldTop && preview.scrollTop === pendingTop && preview.isConnected) preview.scrollTop = oldTop;
          });
          else scenePlayer(media, r, m, cut);
        }
        for (const r of resources) {
          const button = action(r.name, () => { if (resourceKey !== r.key) show(r); });
          button.dataset.key = r.key;
          tabs.append(button);
        }
        tabs.hidden = resources.length === 1;
        preview.append(tabs, media, caption);
        show(resources.find(r => r.key === requestedKey) || resources[0], true);
      } else resourceKey = null;
      if (prose) preview.append(el('p', prose.trim(), 'review-prose'));
      restoreDetailScroll = () => {
        preview.scrollTop = oldTop;
        pendingTop = preview.scrollTop;
      };
    }
    const preview = detail.querySelector('.review-item-detail');
    const report = m.stageReports?.[stageId];
    const nextReportKey = JSON.stringify(report ?? null);
    if (reportKey !== nextReportKey) {
      reportKey = nextReportKey;
      const existing = preview.querySelector('.stage-report-card');
      const open = existing?.open ?? reportOpen;
      const top = preview.scrollTop;
      existing?.remove();
      const card = stageReport(report);
      if (card) {
        if (open !== undefined) card.open = open;
        preview.prepend(card);
      }
      preview.scrollTop = top;
    }
    restoreDetailScroll?.();
    restoreDetailScroll = undefined;
    reportOpen = undefined;
    const done = [...view.parents.values()].filter(s => s === 'ready').length;
    completion.textContent = done + ' / ' + m.stages.length + ' 就绪';
    for (const b of stages.children) paint(b, view.parents.get(b.dataset.stage));
    const states = view.work.get(stageId);
    paint(detail.querySelector('.review-heading'), states.get(selected?.id) ?? view.parents.get(stageId));
    for (const b of menu.children) paint(b, states.get(b.dataset.item));
    const awaiting = detail.querySelector('[data-awaiting-result]');
    if (awaiting) awaiting.textContent = states.get(awaiting.dataset.awaitingResult) === 'stopped'
      ? '本次制作已停止，等待重试。' : '制作中，结果生成后可在这里查看。';
    syncDocument?.(getTime());
  }

  menu.onkeydown = e => {
    if (!e.target.closest('button') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const visible = [...menu.children].filter(button => !button.hidden);
    const from = visible.indexOf(e.target.closest('button'));
    const destinations = { ArrowDown: from + 1, ArrowUp: from - 1, Home: 0, End: visible.length - 1 };
    if (!Object.hasOwn(destinations, e.key)) return;
    e.preventDefault();
    visible[destinations[e.key]]?.focus();
  };

  function pauseMedia() {
    pauseSegment?.();
    for (const media of detail.querySelectorAll('audio,video')) media.pause();
    for (const frame of detail.querySelectorAll('.review-html-frame'))
      for (const media of frame.contentDocument?.querySelectorAll('audio,video') || []) media.pause();
  }
  return {
    update,
    pauseMedia,
    syncTime(time) { syncDocument?.(time); },
    suspend() {
      pauseMedia();
      if (!detail.querySelector('.rv-loading, .review-media > audio, .review-media > video, .review-html-frame')) return;
      clearMedia();
      suspended = true;
    },
    open(targetStage, itemId, file) {
      const m = getModel();
      if (targetStage && m.stages.some(stage => stage.id === targetStage)) {
        stageId = targetStage;
        const previousStage = menu.dataset.stageId;
        if (file) linkedItems.set(stageId, { ...file, id: itemId });
        if (itemId != null) {
          chosen.set(stageId, String(itemId));
          if (previousStage === stageId) list.search.value = '';
          stageDirectory.search.value = '';
        }
        if (stageId === 'cover') coverGroup = '';
      }
      if (!stageId) stageId = m.stages.some(stage => stage.id === m.activeStage) ? m.activeStage :
        m.workspace?.hasArtifacts && m.brief ? 'brief' : undefined;
      if (!chosen.has('motion')) {
        const units = progressView(m, getCut()).rows.motion ?? [];
        const here = units.find(u => u.t0 <= getTime() && getTime() < u.t1);
        if (here) chosen.set('motion', String(here.id));
      }
      if (suspended) detailKey = undefined;
      update();
    },
  };
}
