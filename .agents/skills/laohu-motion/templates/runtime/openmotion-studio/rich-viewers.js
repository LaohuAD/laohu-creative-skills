const clipboardFeedback = new WeakMap();
const pad2 = (number) => String(number).padStart(2, '0');
const linesOf = (text) => text.split(/\r\n?|\n/);
const charCount = (text) => Array.from(text.replace(/\s/g, '')).length;

function el(tag, className, label) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (label != null) element.textContent = label;
  return element;
}

function button(label, handler, className = 'rv-btn') {
  const element = el('button', className, label);
  element.type = 'button';
  element.addEventListener('click', handler);
  return element;
}

function scrollTo(element) {
  element.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const power = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log2(bytes) / 10)));
  return Number((bytes / 1024 ** power).toFixed(power > 2 ? 2 : power ? 1 : 0)) + ' ' + units[power];
}

export function formatRelativeTime(mtimeMs) {
  if (!Number.isFinite(mtimeMs) || mtimeMs < 0) return '';
  const date = new Date(mtimeMs);
  if (!Number.isFinite(date.getTime())) return '';
  const now = new Date();
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60000);
  if (minutes >= -1 && minutes < 1) return '刚刚';
  if (minutes >= 1 && minutes < 60) return minutes + ' 分钟前';
  if (minutes >= 60 && minutes < 360) return Math.floor(minutes / 60) + ' 小时前';
  const clock = pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  const day = pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  if (now.toDateString() === date.toDateString()) return '今天 ' + clock;
  return now.getFullYear() === date.getFullYear() ? day + ' ' + clock : date.getFullYear() + '-' + day;
}

function clockParts(seconds, forceFraction = false) {
  const whole = Math.floor(seconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const clock = (hours ? hours + ':' : '') + pad2(minutes) + ':' + pad2(whole % 60);
  const hundredths = Math.floor((seconds - whole) * 100 + 1e-7);
  return (!hours || forceFraction) && (hundredths || forceFraction)
    ? clock + '.' + pad2(Math.min(hundredths, 99))
    : clock;
}

export function formatDuration(seconds) {
  return Number.isFinite(seconds) && seconds >= 0 ? clockParts(seconds) : '00:00';
}

function clipboardFallback(text) {
  const focus = document.activeElement;
  const selection = document.getSelection();
  const ranges = Array.from({ length: selection?.rangeCount ?? 0 }, (_, index) => selection.getRangeAt(index));
  const field = el('textarea', 'rv-copy-buffer');
  field.value = text;
  field.readOnly = true;
  field.tabIndex = -1;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  field.style.pointerEvents = 'none';
  document.body.append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    return document.execCommand('copy');
  } finally {
    field.remove();
    if (focus?.isConnected) focus.focus({ preventScroll: true });
    selection?.removeAllRanges();
    for (const range of ranges) selection?.addRange(range);
  }
}

export async function copyText(text, buttonEl, idleLabel) {
  const previous = buttonEl && clipboardFeedback.get(buttonEl);
  const feedback = { label: idleLabel ?? previous?.label ?? buttonEl?.textContent, timer: undefined };
  if (buttonEl) {
    clearTimeout(previous?.timer);
    clipboardFeedback.set(buttonEl, feedback);
  }
  let copied = false;
  try {
    const value = String(text ?? '');
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      copied = clipboardFallback(value);
    }
  } catch {
    copied = false;
  }
  if (buttonEl && clipboardFeedback.get(buttonEl) === feedback) {
    buttonEl.textContent = copied ? '已复制' : '复制失败';
    buttonEl.setAttribute?.('aria-live', 'polite');
    feedback.timer = setTimeout(() => {
      buttonEl.textContent = feedback.label;
      clipboardFeedback.delete(buttonEl);
    }, 1800);
  }
  return copied;
}

function copyButton(label, text) {
  const control = button(label, () => copyText(text, control, label));
  return control;
}

function shell(style) {
  const element = el('section', 'rv-doc ' + style);
  const toolbar = el('div', 'rv-toolbar');
  const body = el('div', 'rv-body');
  element.append(toolbar, body);
  return { element, toolbar, body };
}

function searchInput(placeholder) {
  const field = el('input', 'rv-search');
  field.type = 'search';
  field.placeholder = placeholder;
  field.setAttribute('aria-label', placeholder);
  return field;
}

function hitCount(value) {
  const label = el('span', 'rv-search-count', value);
  label.setAttribute('aria-live', 'polite');
  return label;
}

function highlightSearch(toolbar, body, placeholder, withNavigation = true) {
  const input = searchInput(placeholder);
  const count = hitCount('0/0');
  let marks = [];
  let current = -1;
  let timer;
  let query = '';

  const previous = button('↑', () => navigate(-1));
  const next = button('↓', () => navigate(1));
  previous.setAttribute('aria-label', '上一个匹配');
  next.setAttribute('aria-label', '下一个匹配');
  toolbar.append(input, count);
  if (withNavigation) toolbar.append(previous, next);

  function select(index, reveal) {
    marks[current]?.classList.remove('rv-hit-current');
    current = index;
    const mark = marks[current];
    if (mark) {
      mark.classList.add('rv-hit-current');
      if (reveal) scrollTo(mark);
    }
    count.textContent = (current + 1) + '/' + marks.length;
    previous.disabled = next.disabled = !marks.length;
  }

  function refresh(reveal = false) {
    clearTimeout(timer);
    timer = undefined;
    const parents = new Set();
    for (const mark of marks) {
      parents.add(mark.parentNode);
      mark.replaceWith(document.createTextNode(mark.textContent));
    }
    for (const parent of parents) parent?.normalize();
    marks = [];
    current = -1;
    query = input.value.trim();
    if (query) {
      const pattern = new RegExp(query.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\\x24&'), 'giu');
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, {
        acceptNode: (node) => node.parentElement?.closest('.rv-code-head button, [data-rv-search-skip]')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        const value = node.data;
        const matches = value.matchAll(pattern);
        const fragment = document.createDocumentFragment();
        let offset = 0;
        for (const match of matches) {
          const end = match.index + match[0].length;
          const mark = el('mark', 'rv-hit', value.slice(match.index, end));
          fragment.append(value.slice(offset, match.index), mark);
          marks.push(mark);
          offset = end;
        }
        if (offset) {
          fragment.append(value.slice(offset));
          node.replaceWith(fragment);
        }
      }
    }
    select(marks.length ? 0 : -1, reveal);
  }

  function navigate(direction) {
    if (query !== input.value.trim()) {
      refresh(direction > 0);
      if (direction > 0) return;
    }
    if (marks.length) select((current + direction + marks.length) % marks.length, true);
  }

  input.addEventListener('input', () => {
    clearTimeout(timer);
    if (body.textContent.length > 100000) timer = setTimeout(() => refresh(true), 120);
    else refresh(true);
  });
  for (const event of ['search', 'change']) {
    input.addEventListener(event, () => {
      if (query !== input.value.trim()) refresh(true);
    });
  }
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    navigate(event.shiftKey ? -1 : 1);
  });
  previous.disabled = next.disabled = true;
  return { focus: () => input.focus(), refresh };
}

function safeHref(value) {
  if (typeof value !== 'string') return null;
  const href = value.trim();
  if (!href || /[\\\u0000-\u001f\u007f]/.test(href) || href.startsWith('//')) return null;
  if (href.startsWith('#')) return href;
  if (/^https?:\/\//i.test(href)) {
    try {
      const url = new URL(href);
      return url.hostname && !url.username && !url.password ? href : null;
    } catch {
      return null;
    }
  }
  return /^[^/?#]*:/.test(href) ? null : href;
}

function externalLink(label, href) {
  const link = el('a', 'rv-btn', label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function parseClock(label, dottedSeconds = false) {
  if (dottedSeconds && /^\d+(?:\.\d{1,3})?$/.test(label)) {
    const seconds = Number(label);
    return Number.isFinite(seconds) ? seconds : null;
  }
  if (!/^(?:\d+:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?$/.test(label)) return null;
  const parts = label.replace(',', '.').split(':').map(Number);
  const seconds = parts.pop();
  const minutes = parts.pop();
  if (seconds >= 60 || (parts.length && minutes >= 60)) return null;
  const time = (parts[0] ?? 0) * 3600 + minutes * 60 + seconds;
  return Number.isFinite(time) ? time : null;
}

function timeChip(label, time, callback) {
  return typeof callback === 'function' && Number.isFinite(time) && time >= 0
    ? button(label, () => callback(time), 'rv-time-chip')
    : el('span', 'rv-time-chip', label);
}

function inline(parent, text, opts, depth = 0, allowActions = true) {
  if (depth > 12) {
    parent.append(text);
    return;
  }
  // Each match consumes a complete token before its contents are considered.
  const tokens = /\\([\\\x60*_~[\]()!])|(\x60+)(?!\x60)([^\n]*?)\2(?!\x60)|!?\[([^\]\n]+)\]\(\s*(<[^>\n]+>|(?:\\.|[^()\s\\]|\([^()\n]*\))+)\s*\)|(\*\*\*|\*\*|__|~~|\*)(?=\S)(.+?)\6(?!\*)|(?:https?:\/\/|www\.)[^\s<>]+|\b\d{1,2}:\d{2}(?:\.\d{1,2})?\b/gi;
  let offset = 0;
  for (const match of text.matchAll(tokens)) {
    parent.append(text.slice(offset, match.index));
    offset = match.index + match[0].length;
    const [literal, escape, delimiter, code, linkText, destination, emphasis, content] = match;
    if (escape) {
      parent.append(escape);
    } else if (delimiter) {
      const codeText = /^ .+ $/.test(code) && /\S/.test(code) ? code.slice(1, -1) : code;
      parent.append(el('code', '', codeText));
    } else if (linkText) {
      const href = allowActions && literal[0] !== '!' ? safeHref(destination.replace(/^<|>$/g, '')) : null;
      if (!href) {
        parent.append(literal);
        continue;
      }
      const link = el('a');
      if (/^https?:\/\//i.test(href)) {
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      } else {
        const local = !href.startsWith('#') && opts.baseUrl
          ? resolveRelativeUrl(href, opts.baseUrl) : href;
        link.href = local ?? href;
        link.addEventListener('click', (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const anchor = href.startsWith('#') && opts.anchors?.get(href.slice(1));
          if (anchor) {
            event.preventDefault();
            scrollTo(anchor);
          } else if (typeof opts.onOpenLink === 'function') {
            event.preventDefault();
            opts.onOpenLink(href);
          }
        });
      }
      inline(link, linkText, opts, depth + 1, false);
      parent.append(link);
    } else if (emphasis) {
      const wrap = el(emphasis === '*' ? 'em' : emphasis === '~~' ? 's' : 'strong');
      const target = emphasis === '***' ? el('em') : wrap;
      inline(target, content, opts, depth + 1, allowActions);
      if (target !== wrap) wrap.append(target);
      parent.append(wrap);
    } else {
      const before = text[match.index - 1] ?? '';
      const after = text[offset] ?? '';
      const isUrlPart = /[:/=#]/.test(before) || /[:/]/.test(after)
        || (before === '.' && /\d/.test(text[match.index - 2] ?? ''))
        || (after === '.' && /\d/.test(text[offset + 1] ?? ''));
      const seconds = allowActions && !isUrlPart ? parseClock(literal) : null;
      parent.append(seconds == null ? literal : timeChip(literal, seconds, opts.onJumpTime));
    }
  }
  parent.append(text.slice(offset));
}

function resolveRelativeUrl(href, base) {
  const safeBase = safeHref(base);
  if (!safeBase) return null;
  try {
    return safeHref(new URL(href, new URL(safeBase, document.baseURI)).href);
  } catch {
    return null;
  }
}

const headingPattern = /^ {0,3}(#{1,4})(?:[ \t]+(.*)|[ \t]*)$/;
const fencePattern = /^ {0,3}(\x60{3,}|~{3,})(.*)$/;
const quotePattern = /^ {0,3}>[ \t]?/;
const rulePattern = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/;
const listPattern = /^([ \t]*)([-+*]|\d{1,9}[.)])([ \t]+)(.*)$/;
const alerts = {
  NOTE: '说明', TIP: '提示', IMPORTANT: '重要', WARNING: '注意', CAUTION: '警告',
};

function splitTableRow(line) {
  const text = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  const columns = [];
  let start = 0;
  for (const match of text.matchAll(/\\[\\|]|(\x60+)(?!\x60).*?\1(?!\x60)|\|/g)) {
    if (match[0] === '|') {
      columns.push(text.slice(start, match.index).trim());
      start = match.index + 1;
    }
  }
  columns.push(text.slice(start).trim());
  return columns;
}

function tableAlignment(line, delimiter) {
  if (!line?.includes('|') || !delimiter?.includes('|')) return null;
  const columns = splitTableRow(delimiter);
  if (columns.length !== splitTableRow(line).length || !columns.every((cell) => /^:?-{3,}:?$/.test(cell))) {
    return null;
  }
  return columns.map((cell) => cell.endsWith(':') ? (cell.startsWith(':') ? 'center' : 'right') : 'left');
}

function tableWrap() {
  const wrap = el('div', 'rv-table-wrap');
  const table = el('table');
  const head = el('thead');
  const body = el('tbody');
  table.append(head, body);
  wrap.append(table);
  return { wrap, head, body };
}

function tableRow(section, cells, header = false) {
  const row = el('tr');
  cells.forEach((value) => {
    const cell = el(header ? 'th' : 'td');
    if (header) cell.scope = 'col';
    if (value != null) cell.append(value instanceof Node ? value : String(value));
    row.append(cell);
  });
  section.append(row);
  return row;
}

function markdownTable(lines, start, alignment, parent, opts) {
  const { wrap, head, body } = tableWrap();
  function add(line, section, header) {
    const cells = splitTableRow(line);
    const rendered = alignment.map((align, index) => {
      const content = document.createDocumentFragment();
      inline(content, cells[index] ?? '', opts);
      return content;
    });
    const row = tableRow(section, rendered, header);
    alignment.forEach((align, index) => { row.cells[index].style.textAlign = align; });
  }
  add(lines[start], head, true);
  let index = start + 2;
  while (lines[index]?.includes('|') && !markdownBoundary(lines, index)) {
    add(lines[index], body, false);
    index += 1;
  }
  parent.append(wrap);
  return index;
}

function markdownBoundary(lines, index) {
  const line = lines[index];
  return !line?.trim() || headingPattern.test(line) || fencePattern.test(line)
    || quotePattern.test(line) || rulePattern.test(line)
    || listPattern.test(line) || Boolean(tableAlignment(line, lines[index + 1]));
}

function indentLength(text) {
  return text.replace(/\t/g, '    ').length;
}

function markdownList(lines, start, parent, state, depth) {
  const initial = listPattern.exec(lines[start]);
  const ordered = /^\d/.test(initial[2]);
  const indentation = indentLength(initial[1]);
  const list = el(ordered ? 'ol' : 'ul');
  if (ordered) list.start = Number.parseInt(initial[2], 10);
  let index = start;
  while (index < lines.length) {
    const item = listPattern.exec(lines[index]);
    if (!item || indentLength(item[1]) !== indentation || /^\d/.test(item[2]) !== ordered
      || rulePattern.test(lines[index])) break;
    const contentIndent = indentation + item[2].length + indentLength(item[3]);
    const content = [item[4]];
    index += 1;
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) {
        const next = lines[index + 1];
        if (!next || indentLength(next.match(/^\s*/)[0]) < contentIndent) break;
        content.push('');
      } else {
        const expanded = line.replace(/^[ \t]*/, (space) => space.replace(/\t/g, '    '));
        if (indentLength(expanded.match(/^ */)[0]) < contentIndent) break;
        content.push(expanded.slice(contentIndent));
      }
      index += 1;
    }
    const entry = el('li');
    const task = /^\[([x ])\](?:\s+|$)/i.exec(content[0]);
    if (task) {
      entry.className = 'rv-task';
      const check = el('input', 'rv-task-check');
      check.type = 'checkbox';
      check.checked = task[1].toLowerCase() === 'x';
      check.disabled = true;
      check.setAttribute('aria-label', check.checked ? '已完成' : '未完成');
      entry.append(check);
      content[0] = content[0].slice(task[0].length);
    }
    if (content.length === 1) inline(entry, content[0], state.opts);
    else markdownBlocks(content, entry, state, depth + 1);
    list.append(entry);
    if (!lines[index]?.trim() && listPattern.test(lines[index + 1] ?? '')) {
      const next = listPattern.exec(lines[index + 1]);
      if (indentLength(next[1]) === indentation && /^\d/.test(next[2]) === ordered) index += 1;
    }
  }
  parent.append(list);
  return index;
}

function codeBlock(lines, start, fence, parent) {
  const marker = fence[1][0];
  const closer = new RegExp('^ {0,3}' + marker + '{' + fence[1].length + ',}[ \\t]*\x24');
  let index = start + 1;
  while (index < lines.length && !closer.test(lines[index])) index += 1;
  const source = lines.slice(start + 1, index).join('\n');
  const block = el('div', 'rv-code-block');
  const header = el('div', 'rv-code-head');
  const pre = el('pre');
  header.append(el('span', '', fence[2].trim().split(/\s+/, 1)[0] || '代码'), copyButton('复制', source));
  pre.append(el('code', '', source));
  block.append(header, pre);
  parent.append(block);
  return index + 1;
}

function markdownQuote(lines, start, parent, state, depth) {
  const content = [];
  let index = start;
  while (quotePattern.test(lines[index] ?? '')) {
    content.push(lines[index].replace(quotePattern, ''));
    index += 1;
  }
  const alert = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s+|$)/i.exec(content[0]);
  const quote = el('blockquote', alert ? 'rv-callout' : '');
  if (alert) {
    const kind = alert[1].toUpperCase();
    quote.dataset.alert = kind.toLowerCase();
    quote.append(el('strong', 'rv-callout-label', alerts[kind]));
    content[0] = content[0].slice(alert[0].length);
  }
  markdownBlocks(content, quote, state, depth + 1);
  parent.append(quote);
  return index;
}

function markdownHeading(parent, match, state) {
  const heading = el('h' + match[1].length);
  inline(heading, (match[2] ?? '').replace(/[ \t]+#+[ \t]*$/, ''), state.opts);
  const name = heading.textContent.trim();
  const slug = name.toLowerCase().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'section';
  const anchors = state.opts.anchors;
  let anchor = slug;
  let duplicate = 2;
  while (anchors.has(anchor)) anchor = slug + '-' + duplicate++;
  heading.id = state.id + '-' + anchor;
  anchors.set(anchor, heading);
  state.headings.push({ heading, name: name || '未命名章节', level: match[1].length });
  parent.append(heading);
}

function markdownBlocks(lines, parent, state, depth = 0) {
  if (depth > 12) {
    parent.append(el('p', '', lines.join('\n')));
    return;
  }
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const fence = fencePattern.exec(line);
    if (fence) {
      index = codeBlock(lines, index, fence, parent);
      continue;
    }
    const heading = headingPattern.exec(line);
    if (heading) {
      markdownHeading(parent, heading, state);
      index += 1;
      continue;
    }
    if (rulePattern.test(line)) {
      parent.append(el('hr'));
      index += 1;
      continue;
    }
    if (quotePattern.test(line)) {
      index = markdownQuote(lines, index, parent, state, depth);
      continue;
    }
    const alignment = tableAlignment(line, lines[index + 1]);
    if (alignment) {
      index = markdownTable(lines, index, alignment, parent, state.opts);
      continue;
    }
    if (listPattern.test(line)) {
      index = markdownList(lines, index, parent, state, depth);
      continue;
    }
    const paragraph = [line.trim()];
    index += 1;
    while (!markdownBoundary(lines, index)) paragraph.push(lines[index++].trim());
    const block = el('p');
    inline(block, paragraph.join(' '), state.opts);
    parent.append(block);
  }
}

let documentId = 0;

export function renderMarkdownDocument(rawText, opts = {}) {
  const source = String(rawText ?? '');
  const lines = linesOf(source);
  const { element, toolbar, body } = shell('rv-md');
  element.classList.toggle('is-compact', Boolean(opts.compact));
  const headings = [];
  const id = 'rv-md-' + ++documentId;
  markdownBlocks(lines, body, { headings, id, opts: { ...opts, anchors: new Map() } });
  const headingCount = headings.length;
  const tocCount = headingCount >= 2 ? headingCount : 0;
  toolbar.append(el('span', 'rv-stats', charCount(source) + ' 字 · ' + lines.length + ' 行 · ' + headingCount + ' 节'));
  const search = highlightSearch(toolbar, body, '搜索文档…');
  if (tocCount) {
    const toc = el('nav', 'rv-toc');
    const list = el('ol', 'rv-toc-list');
    toc.id = id + '-toc';
    toc.setAttribute('aria-label', '文档目录');
    toc.hidden = opts.showTocByDefault !== true;
    const toggle = button('目录', () => {
      toc.hidden = !toc.hidden;
      toggle.setAttribute('aria-expanded', String(!toc.hidden));
    });
    toggle.setAttribute('aria-controls', toc.id);
    toggle.setAttribute('aria-expanded', String(!toc.hidden));
    for (const { heading, name, level } of headings) {
      const entry = el('li');
      entry.dataset.level = level;
      entry.append(button(name, () => scrollTo(heading)));
      list.append(entry);
    }
    toc.append(list);
    element.insertBefore(toc, body);
    toolbar.append(toggle);
  }
  toolbar.append(copyButton('复制原文', source));
  return { element, tocCount, headingCount, focusSearch: search.focus };
}

function parseSrt(text) {
  const time = '(?:\\d+:)?\\d{1,2}:\\d{2}[.,]\\d{1,3}';
  const timings = new RegExp('^\\s*(' + time + ')\\s*-->\\s*(' + time + ')(?:\\s+.*)?\x24');
  const lines = linesOf(text.replace(/^\uFEFF/, ''));
  const cues = [];
  let pending = null;
  for (let index = 0; index < lines.length; index += 1) {
    const match = timings.exec(lines[index]);
    if (match) {
      const t0 = parseClock(match[1]);
      const t1 = parseClock(match[2]);
      pending = null;
      if (t0 != null && t1 != null && t0 <= t1) {
        pending = { t0, t1, lines: [], index: cues.length + 1 };
        cues.push(pending);
      }
    } else if (pending && lines[index].trim()) {
      const nextIsTimestamp = timings.test(lines[index + 1] ?? '');
      if (!nextIsTimestamp || !/^\s*\d+\s*$/.test(lines[index])) pending.lines.push(lines[index]);
    } else if (!lines[index].trim()) {
      pending = null;
    }
  }
  return cues;
}

export function renderSrtDocument(rawText, opts = {}) {
  const source = String(rawText ?? '');
  const cues = parseSrt(source);
  const { element, toolbar, body } = shell('rv-srt');
  const input = searchInput('搜索台词或时码…');
  const visible = hitCount(cues.length + '/' + cues.length);
  const list = el('div', 'rv-srt-list');
  toolbar.append(el('span', 'rv-stats', cues.length + ' 条字幕'), input, visible, copyButton('复制全文', source));
  body.append(list);
  const rows = cues.map((cue) => {
    const index = '#' + String(cue.index).padStart(3, '0');
    const stamp = clockParts(cue.t0, true) + ' – ' + clockParts(cue.t1, true);
    const text = cue.lines.join('\n');
    const row = button('', () => opts.onJumpTime?.(cue.t0), 'rv-srt-row');
    const info = el('span', 'rv-srt-meta');
    info.append(el('span', 'rv-srt-index', index), el('span', 'rv-time-chip', stamp),
      el('span', 'rv-srt-info', (cue.t1 - cue.t0).toFixed(1) + 's · ' + charCount(text) + '字'));
    row.append(info, el('span', 'rv-srt-text', text));
    return { cue, row, searchable: (index + ' ' + stamp + ' ' + stamp.replace(/\./g, ',') + ' ' + text).toLowerCase() };
  });
  const cueRows = document.createDocumentFragment();
  for (const { row } of rows) cueRows.append(row);
  list.append(cueRows);
  const empty = el('p', 'rv-empty', cues.length ? '没有匹配字幕' : '没有可读字幕');
  empty.hidden = Boolean(cues.length);
  body.append(empty);
  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    let matches = 0;
    for (const { row, searchable } of rows) {
      row.hidden = !searchable.includes(query);
      if (!row.hidden) matches += 1;
    }
    visible.textContent = matches + '/' + cues.length;
    empty.hidden = matches > 0;
  });
  let active;
  function syncActive(time) {
    const next = Number.isFinite(time)
      ? rows.find(({ cue }) => time >= cue.t0 && time < cue.t1)
      : undefined;
    if (active === next) return;
    active?.row.classList.remove('is-active');
    active?.row.removeAttribute('aria-current');
    active = next;
    active?.row.classList.add('is-active');
    active?.row.setAttribute('aria-current', 'true');
  }
  syncActive(opts.getCurrentTime?.());
  return { element, count: cues.length, syncActive };
}

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const listOf = (value) => Array.isArray(value) ? value : [];
const recordOf = (value) => isRecord(value) ? value : {};
const scalar = (value) => ['string', 'number', 'boolean'].includes(typeof value) ? value : null;

function pick(object, ...keys) {
  for (const key of keys) {
    const value = scalar(object?.[key]);
    if (value != null && value !== '') return value;
  }
  return null;
}

function numberOf(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function displayNumber(value, unit = '', digits = 2) {
  const number = numberOf(value);
  return number == null ? scalar(value) : Number(number.toFixed(digits)) + unit;
}

function displayTime(value) {
  const number = numberOf(value);
  return number != null && number >= 0 ? formatDuration(number) : null;
}

function timeRange(start, end, callback) {
  const fragment = document.createDocumentFragment();
  const t0 = numberOf(start);
  const t1 = numberOf(end);
  if (t0 != null && t0 >= 0) fragment.append(timeChip(clockParts(t0, true), t0, callback));
  if (t1 != null && t1 >= 0) {
    if (fragment.childNodes.length) fragment.append(' – ');
    fragment.append(timeChip(clockParts(t1, true), t1, callback));
  }
  return fragment.childNodes.length ? fragment : '—';
}

function countsBy(items, keyOf) {
  const counts = new Map();
  for (const item of items) {
    const key = keyOf(item);
    if (key != null && key !== '') counts.set(String(key), (counts.get(String(key)) ?? 0) + 1);
  }
  return counts;
}

function kpis(parent, entries) {
  const grid = el('dl', 'rv-kpi-grid');
  for (const [label, value] of entries) {
    if (value == null || value === '') continue;
    const card = el('div', 'rv-kpi');
    const valueEl = el('dd', 'rv-kpi-value');
    valueEl.append(value instanceof Node ? value : String(value));
    card.append(el('dt', 'rv-kpi-label', label), valueEl);
    grid.append(card);
  }
  if (grid.childNodes.length) parent.append(grid);
}

function renderTable(parent, columns, rows, { limit = Infinity, onCount } = {}) {
  const { wrap, head, body } = tableWrap();
  const more = button('', () => {
    maximum = Infinity;
    fill();
  });
  more.dataset.rvSearchSkip = '';
  let maximum = limit;
  let data = rows;
  let sortColumn = -1;
  let descending = false;

  const headers = tableRow(head, columns.map(([label], index) =>
    button(label, () => {
      if (sortColumn === index) descending = !descending;
      else {
        sortColumn = index;
        descending = false;
      }
      fill();
    })), true);

  function fill() {
    for (const [index, header] of Array.from(headers.cells).entries()) {
      if (index === sortColumn) header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
      else header.removeAttribute('aria-sort');
    }
    let ordered = data;
    if (sortColumn >= 0) {
      const [, render, sort = render] = columns[sortColumn];
      const keys = new Map(data.map((item) => {
        const value = sort(item);
        return [item, value instanceof Node ? value.textContent : value];
      }));
      ordered = [...data].sort((a, b) => {
        const first = keys.get(a);
        const second = keys.get(b);
        if (first == null) return second == null ? 0 : 1;
        if (second == null) return -1;
        const diff = typeof first === 'number' && typeof second === 'number'
          ? first - second : String(first).localeCompare(String(second), 'zh-Hans', { numeric: true });
        return descending ? -diff : diff;
      });
    }
    body.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (const item of ordered.slice(0, maximum)) {
      tableRow(fragment, columns.map(([, render]) => render(item) ?? '—'));
    }
    body.append(fragment);
    more.hidden = ordered.length <= maximum;
    if (!more.hidden) more.textContent = '显示全部 ' + ordered.length + ' 条';
    wrap.hidden = !ordered.length;
    onCount?.(ordered.length);
  }

  parent.append(wrap);
  if (Number.isFinite(limit)) parent.append(more);
  fill();
  return (newRows) => {
    data = newRows;
    fill();
  };
}

function entryValue(value) {
  if (Array.isArray(value)) return value.length + ' 项';
  if (isRecord(value)) return Object.keys(value).length + ' 个字段';
  return value === null ? '空值' : scalar(value);
}

function namedEntries(value) {
  return Array.isArray(value)
    ? value.map((item, index) => [String(pick(item, 'label', 'name', 'id', 'type', 'stem') ?? index + 1), item])
    : Object.entries(recordOf(value));
}

function checkBadge(value) {
  const flag = scalar(value) ?? pick(value, 'pass', 'passed', 'ok', 'status', 'result');
  const tag = String(flag ?? '').toLowerCase();
  const pass = flag === true || ['pass', 'passed', 'ok', 'success', 'true'].includes(tag);
  const fail = flag === false || ['fail', 'failed', 'error', 'false'].includes(tag);
  const badge = el('span', 'rv-badge', pass ? '✓ 通过' : fail ? '✗ 未通过' : flag ?? '待确认');
  if (pass || fail) badge.dataset.status = pass ? 'pass' : 'fail';
  return badge;
}

function audioSummary(parent, data) {
  const qa = recordOf(data.audio_qa ?? data.audioQA);
  const mastering = recordOf(data.mastering);
  const master = { ...qa, ...recordOf(qa.master), ...mastering, ...recordOf(data.master) };
  const loudness = { ...recordOf(master.loudness), ...master };
  const qaStats = { ...recordOf(qa.metrics), ...qa, ...master };
  const norm = pick(master, 'normalization_type', 'normalizationType')
    ?? pick(data, 'normalization_type', 'normalizationType')
    ?? pick(master.loudnorm ?? mastering.normalization ?? mastering.pass2, 'normalization_type', 'type');
  const mode = norm == null ? null : el('span', 'rv-badge', norm);
  if (mode && String(norm).toLowerCase() === 'linear') mode.dataset.status = 'pass';
  const air = pick(master, 'air_lift_db', 'airLiftDb', 'air_lift', 'airLift', 'air_12_24khz_db')
    ?? pick(data, 'air_lift_db', 'airLiftDb', 'air_12_24khz_db')
    ?? pick(master.air_lift ?? master.airLift ?? data.air_lift ?? data.airLift, 'gain_db', 'gainDb', 'lift_db', 'db');
  kpis(parent, [
    ['综合响度', displayNumber(pick(loudness, 'integratedLUFS', 'integratedLufs', 'integrated_lufs', 'lufs_i', 'lufs', 'output_i', 'I'), ' LUFS-I')],
    ['真峰', displayNumber(pick(loudness, 'truePeakDbTP', 'truePeakDbfs', 'true_peak_dbtp', 'true_peak', 'truePeak', 'output_tp', 'TP'), ' dBTP')],
    ['响度范围', displayNumber(pick(loudness, 'lra', 'LRA', 'lraLU', 'loudnessRangeLu', 'output_lra'), ' LU')],
    ['归一化', mode],
    ['时长', displayTime(pick(master, 'duration_sec', 'duration_seconds', 'durationSec', 'durationSeconds', 'duration')
      ?? pick(data, 'duration_sec', 'durationSec', 'duration'))],
    ['样本数', pick(qaStats, 'sample_count', 'sampleCount', 'samples', 'totalSamples') ?? pick(data, 'sample_count', 'sampleCount')],
    ['削波样本', pick(qaStats, 'clipped_samples', 'clippedSamples', 'clippedSampleCount', 'clipped_sample_count')
      ?? pick(data, 'clipped_samples', 'clippedSamples')],
    ['已渲染音效', pick(data, 'rendered_sfx_count', 'renderedSfxCount', 'sfx_rendered_count', 'sfx_count')
      ?? pick(data.sfx, 'rendered', 'rendered_count', 'count')
      ?? (Array.isArray(data.rendered_sfx) ? data.rendered_sfx.length : null)],
    ['12–24 kHz 空气感提升', displayNumber(air, ' dB')],
  ]);

  const outputs = namedEntries(data.outputs ?? data.stems ?? master.outputs ?? master.stems);
  if (outputs.length) {
    parent.append(el('h3', '', '输出与分轨'));
    renderTable(parent, [
      ['名称', ([name]) => name],
      ['文件', ([, value]) => {
        const path = typeof value === 'string' ? value : pick(value, 'path', 'file', 'rel', 'filename', 'output');
        return typeof path === 'string' ? path.trim().split(/[\\/]/).pop() || null : path;
      }],
      ['时长', ([, value]) => displayTime(pick(value, 'duration_sec', 'durationSec', 'duration'))],
      ['大小', ([, value]) => {
        const size = numberOf(pick(value, 'size', 'bytes', 'sizeBytes'));
        return size == null ? null : formatBytes(size);
      }],
    ], outputs);
  }

  const checks = namedEntries(data.checks ?? qa.checks ?? master.checks);
  if (checks.length) {
    parent.append(el('h3', '', '混音检查'));
    const list = el('ul', 'rv-checks');
    for (const [name, check] of checks) {
      const item = el('li');
      item.append(el('span', '', name), checkBadge(check));
      const note = pick(check, 'note', 'message', 'detail', 'reason');
      if (note != null) item.append(el('span', '', note));
      list.append(item);
    }
    parent.append(list);
  }

  const clips = namedEntries(data.audition_clips ?? data.auditionClips ?? master.audition_clips);
  if (clips.length) {
    parent.append(el('h3', '', '审听片段'));
    renderTable(parent, [
      ['片段', ([name]) => name],
      ['备注', ([, clip]) => typeof clip === 'string' ? clip : pick(clip, 'note', 'notes', 'description', 'file', 'path')],
    ], clips);
  }
}

function chunkSummary(parent, data, opts) {
  const chunks = Array.isArray(data) ? data : listOf(data.chunks);
  const target = data.target ?? data.targets;
  const start = (chunk) => numberOf(pick(chunk, 'start_sec', 'startSec', 'start', 't0'));
  const duration = (chunk) => numberOf(pick(chunk, 'dur_sec', 'duration_sec', 'duration', 'durSec'));
  const end = (chunk) => numberOf(pick(chunk, 'end_sec', 'endSec', 'end', 't1'))
    ?? (start(chunk) != null && duration(chunk) != null ? start(chunk) + duration(chunk) : null);
  const total = chunks.reduce((maximum, chunk) => Math.max(maximum ?? 0, end(chunk) ?? 0), null);
  kpis(parent, [
    ['段数', chunks.length],
    ['总时长', displayTime(pick(data, 'total_sec', 'total_duration_sec', 'total_duration', 'duration_sec', 'duration', 'totalDurationSec') ?? total)],
    ['总帧数', pick(data, 'total_frames', 'totalFrames', 'frames', 'frame_count')],
    ['目标响度', displayNumber(pick(data, 'target_lufs', 'targetLUFS', 'targetLufs') ?? pick(target, 'lufs', 'I'), ' LUFS')],
    ['目标真峰', displayNumber(pick(data, 'target_tp', 'true_peak', 'target_true_peak', 'targetTruePeak') ?? pick(target, 'truePeak', 'TP'), ' dBTP')],
    ['响度范围', displayNumber(pick(data, 'target_lra', 'targetLRA', 'lra') ?? pick(target, 'lra', 'LRA'), ' LU')],
  ]);
  renderTable(parent, [
    ['ID', (chunk) => pick(chunk, 'id', 'chunk_id', 'index', 'number', 'chunk')],
    ['幕次 / 标题', (chunk) => [pick(chunk, 'act', 'act_id'), pick(chunk, 'title', 'label', 'name')].filter((value) => value != null).join(' / ') || null],
    ['起止时码', (chunk) => timeRange(start(chunk), end(chunk), opts.onJumpTime), start],
    ['时长', (chunk) => displayTime(duration(chunk)), duration],
    ['原 LUFS', (chunk) => pick(chunk, 'lufs_before', 'original_lufs', 'before_lufs', 'measured_lufs', 'input_lufs', 'lufs')],
    ['增益 dB', (chunk) => pick(chunk, 'gain_db', 'gainDb', 'gain')],
    ['后 LUFS', (chunk) => pick(chunk, 'lufs_after', 'output_lufs', 'normalized_lufs', 'after_lufs', 'post_lufs')],
    ['真峰', (chunk) => pick(chunk, 'true_peak_dbtp', 'true_peak', 'tp_after', 'truePeak', 'truePeakDbTP', 'tp')],
  ], chunks);
}

const climateNames = { paper: '暖纸', darkroom: '暗房', kinetic: '动感', simulator: '模拟器' };

function climateBadge(climate, count) {
  if (climate == null) return null;
  const label = Object.hasOwn(climateNames, climate) ? climateNames[climate] : climate;
  const badge = el('span', 'rv-climate', count == null ? label : label + ' · ' + count);
  badge.dataset.climate = climate;
  return badge;
}

function planSummary(parent, data, opts) {
  const scenes = Array.isArray(data) ? data : listOf(data.scenes);
  const start = (scene) => numberOf(pick(scene, 't0', 'start_sec', 'startSec', 'start'));
  const end = (scene) => numberOf(pick(scene, 't1', 'end_sec', 'endSec', 'end'))
    ?? (start(scene) != null && numberOf(pick(scene, 'dur_sec', 'duration')) != null
      ? start(scene) + numberOf(pick(scene, 'dur_sec', 'duration')) : null);
  const climates = el('span', 'rv-climate-list');
  for (const [climate, count] of countsBy(scenes, (scene) => pick(scene, 'climate'))) {
    climates.append(climateBadge(climate, count));
  }
  const size = data.resolution ?? data.canvas ?? data.video;
  const width = pick(size, 'width', 'w') ?? pick(data, 'width', 'w') ?? (Array.isArray(size) ? scalar(size[0]) : null);
  const height = pick(size, 'height', 'h') ?? pick(data, 'height', 'h') ?? (Array.isArray(size) ? scalar(size[1]) : null);
  const total = scenes.reduce((maximum, scene) => Math.max(maximum ?? 0, end(scene) ?? 0), null);
  kpis(parent, [
    ['场数', scenes.length],
    ['时长', displayTime(pick(data, 'duration_sec', 'durationSec', 'duration', 'total_sec', 'total_duration') ?? total)],
    ['帧率', displayNumber(pick(data, 'fps', 'frame_rate', 'frameRate') ?? pick(size, 'fps'), ' fps')],
    ['分辨率', scalar(size) ?? (width != null && height != null ? width + ' × ' + height : null)],
    ['气候分布', climates.childNodes.length ? climates : null],
  ]);
  renderTable(parent, [
    ['场号', (scene) => pick(scene, 'number', 'id', 'scene_id', 'scene', 'index')],
    ['幕次', (scene) => pick(scene, 'act', 'act_id', 'actName')],
    ['标题', (scene) => pick(scene, 'title', 'label', 'name')],
    ['气候', (scene) => climateBadge(pick(scene, 'climate')), (scene) => pick(scene, 'climate')],
    ['起止时码', (scene) => timeRange(start(scene), end(scene), opts.onJumpTime), start],
    ['字幕数 / 字数', (scene) => {
      const cues = pick(scene, 'subtitle_count', 'srt_count', 'caption_count', 'cueCount', 'subtitleCount')
        ?? (Array.isArray(scene?.captions) ? scene.captions.length : null);
      const chars = pick(scene, 'char_count', 'word_count', 'chars', 'charCount', 'wordCount');
      return cues == null && chars == null ? null : (cues ?? '—') + ' / ' + (chars ?? '—');
    }],
    ['转场', (scene) => pick(scene, 'transition', 'transition_in', 'transitionIn')
      ?? pick(scene?.transition, 'type', 'name', 'id')],
  ], scenes);
}

function cueSummary(parent, data, opts) {
  const cues = (Array.isArray(data) ? data : listOf(data.cues)).map((cue, index) => ({ cue, index: index + 1 }));
  const id = ({ cue }) => pick(cue, 'sfx_id', 'sfxId', 'sfx', 'sound', 'sound_id', 'asset', 'id')
    ?? pick(cue?.sfx, 'id', 'name');
  const time = ({ cue }) => numberOf(pick(cue, 't_v3', 't', 'time_sec', 'time', 'start_sec', 't0'));
  const scene = ({ cue }) => pick(cue, 'scene', 'scene_id', 'sceneId', 'scene_number');
  const gain = ({ cue }) => numberOf(pick(cue, 'gainDb', 'gain_db', 'gain'));
  const note = ({ cue }) => pick(cue, 'note', 'action', 'description', 'label', 'action_note');
  const muted = (entry) => {
    const status = pick(entry.cue, 'muted', 'mute', 'isMuted', 'is_muted', 'silent', 'status');
    const level = pick(entry.cue, 'gainDb', 'gain_db', 'gain');
    return status === true || status === 1 || entry.cue?.enabled === false
      || ['true', 'muted', 'mute', 'silent', 'silence', 'disabled'].includes(String(status).toLowerCase())
      || ['-inf', '-infinity'].includes(String(level).toLowerCase());
  };
  const frequencies = countsBy(cues, id);
  const silent = cues.filter(muted).length;
  kpis(parent, [['总落点', cues.length], ['有效数', cues.length - silent], ['静音数', silent], ['音效种数', frequencies.size]]);
  const bars = el('div', 'rv-bars');
  const filter = el('div', 'rv-cue-filter');
  const input = searchInput('搜索音效、场次或备注…');
  const hits = hitCount(cues.length + '/' + cues.length);
  const all = button('全部音效', () => select(null));
  all.hidden = true;
  filter.append(input, hits, all);
  if (frequencies.size) {
    parent.append(el('h3', '', '音效频次'), bars);
  }
  parent.append(filter);

  let activeId = null;
  const barButtons = new Map();
  const sorted = Array.from(frequencies.entries()).sort((left, right) => right[1] - left[1]);
  const max = sorted[0]?.[1] ?? 1;
  for (const [sound, count] of sorted) {
    const control = button('', () => select(sound === activeId ? null : sound), 'rv-btn rv-bar');
    control.setAttribute('aria-pressed', 'false');
    const track = el('span', 'rv-bar-track');
    const fill = el('span', 'rv-bar-fill');
    fill.style.width = (count / max * 100) + '%';
    track.append(fill);
    control.append(el('span', 'rv-bar-label', sound), track, el('span', 'rv-bar-count', count));
    barButtons.set(sound, control);
    bars.append(control);
  }
  const empty = el('p', 'rv-empty', '没有匹配落点');
  const updateRows = renderTable(parent, [
    ['#', (entry) => entry.index],
    ['时码', (entry) => timeRange(time(entry), null, opts.onJumpTime), time],
    ['场次', scene],
    ['音效 ID', id],
    ['增益 dB', (entry) => muted(entry) ? '静音' : gain(entry), gain],
    ['动作备注', note],
  ], cues, {
    limit: 120,
    onCount: (count) => {
      hits.textContent = count + '/' + cues.length;
      empty.hidden = count > 0;
    },
  });
  parent.append(empty);

  function refresh() {
    const query = input.value.trim().toLowerCase();
    updateRows(cues.filter((entry) => {
      if (activeId != null && String(id(entry)) !== activeId) return false;
      const at = time(entry);
      return !query || [id(entry), scene(entry), note(entry), at == null || at < 0 ? '' : clockParts(at, true)]
        .some((value) => value != null && String(value).toLowerCase().includes(query));
    }));
  }

  function select(sound) {
    barButtons.get(activeId)?.setAttribute('aria-pressed', 'false');
    activeId = sound;
    barButtons.get(activeId)?.setAttribute('aria-pressed', 'true');
    all.hidden = activeId == null;
    refresh();
  }

  input.addEventListener('input', refresh);
}

function jsonSummary(parent, data, opts) {
  const name = String(opts.rel ?? opts.title ?? '').toLowerCase();
  const chunks = listOf(data?.chunks);
  const scenes = listOf(data?.scenes);
  const cues = listOf(data?.cues);
  if (/mix-report\.json$/i.test(name) || data?.audio_qa != null || data?.mastering != null || data?.master?.integratedLUFS != null) {
    audioSummary(parent, recordOf(data));
  } else if (name.includes('chunk_offsets') || chunks.some((chunk) => chunk?.start_sec != null || chunk?.dur_sec != null)) {
    chunkSummary(parent, data, opts);
  } else if (name.includes('timeline-plan') || scenes.some((scene) => scene?.climate != null || scene?.act != null)) {
    planSummary(parent, data, opts);
  } else if (name.includes('cue-events') || cues.some((cue) => cue?.gainDb != null || cue?.t_v3 != null)) {
    cueSummary(parent, data, opts);
  } else {
    const entries = Object.entries(data);
    if (!entries.length) return false;
    const preview = entries.slice(0, 120);
    kpis(parent, preview.filter(([, value]) => scalar(value) != null).slice(0, 8));
    renderTable(parent, [['字段', ([key]) => key], ['值 / 内容量', ([, value]) => entryValue(value)]], entries, { limit: 120 });
    return false;
  }
  return true;
}

function jsonRaw(pretty) {
  const block = el('div', 'rv-code-block rv-json-raw');
  const pre = el('pre');
  const code = el('code');
  pre.append(code);
  block.append(pre);
  const split = pretty.split(/\r\n?|\n/, 4001);
  if (pretty.length <= 350000 && split.length <= 4000) {
    code.textContent = pretty;
  } else {
    const linePreview = split.length > 4000 ? split.slice(0, 4000).join('\n') : pretty;
    code.textContent = linePreview.slice(0, 120000);
    const notice = el('div', 'rv-notice');
    const expand = button('展开完整 JSON', () => {
      code.textContent = pretty;
      notice.remove();
    });
    notice.append('当前显示前 ' + code.textContent.length.toLocaleString('zh-CN') + ' 个字符。', expand);
    block.append(notice);
  }
  return block;
}

export function renderJsonDocument(rawText, opts = {}) {
  const source = String(rawText ?? '');
  const { element, toolbar, body } = shell('rv-json');
  const summary = el('div', 'rv-json-summary');
  let pretty = source;
  let stats = '';
  let recognized = false;
  try {
    const data = JSON.parse(source.replace(/^\uFEFF/, ''));
    pretty = JSON.stringify(data, null, 2);
    if (data != null && typeof data === 'object') {
      stats = Object.keys(data).length + ' 项 · ';
      recognized = jsonSummary(summary, data, opts);
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    body.append(el('p', 'rv-notice', 'JSON 格式有误，已显示原文。'));
  }
  toolbar.append(el('span', 'rv-stats', stats + formatBytes(new TextEncoder().encode(source).byteLength)));
  const raw = jsonRaw(pretty);
  const hasSummary = summary.childNodes.length > 0;
  if (hasSummary) {
    const summaryTab = button('摘要视图', () => show(true));
    const rawTab = button('原始 JSON', () => show(false));
    toolbar.append(summaryTab, rawTab);
    function show(useSummary) {
      summary.hidden = !useSummary;
      raw.hidden = useSummary && recognized;
      summaryTab.setAttribute('aria-pressed', String(useSummary));
      rawTab.setAttribute('aria-pressed', String(!useSummary));
    }
    show(true);
    body.append(summary);
  }
  toolbar.append(copyButton('复制 JSON', source));
  body.append(raw);
  return { element };
}

function bracketTime(label) {
  const inner = label.slice(1, -1).trim();
  const dottedRange = /^(\d+\.\d{1,3})\s*:\s*(\d+\.\d{1,3})$/.exec(inner);
  const parts = dottedRange ? dottedRange.slice(1) : inner.split(/\s*[-–—]\s*/);
  if (parts.length > 2) return null;
  const start = parseClock(parts[0], Boolean(dottedRange));
  const end = parts.length === 2 ? parseClock(parts[1], Boolean(dottedRange)) : start;
  return start != null && end != null && end >= start ? start : null;
}

export function renderPlainTextDocument(rawText, opts = {}) {
  const source = String(rawText ?? '');
  const lines = linesOf(source);
  const paragraphs = lines.join('\n').trim().split(/\n[ \t]*\n(?:[ \t]*\n)*/).filter(Boolean);
  const { element, toolbar, body } = shell('rv-prose');
  toolbar.append(el('span', 'rv-stats', charCount(source) + ' 字 · ' + paragraphs.length + ' 段 · ' + lines.length + ' 行'));
  highlightSearch(toolbar, body, '搜索文档…');
  toolbar.append(copyButton('复制原文', source));
  const bracket = /\[[\d:., \t\-–—]+\]/g;
  const prompt = Array.from(source.matchAll(bracket)).some(([value]) => bracketTime(value) != null);
  const pattern = prompt ? /\[[\d:., \t\-–—]+\]|“[^”\n]+”|「[^」\n]+」|『[^』\n]+』/g : bracket;
  for (const paragraph of paragraphs) {
    const block = el('p', 'rv-prose-para');
    let offset = 0;
    for (const match of paragraph.matchAll(pattern)) {
      const [value] = match;
      block.append(paragraph.slice(offset, match.index));
      offset = match.index + value.length;
      if (value.startsWith('[')) {
        const time = bracketTime(value);
        block.append(time == null ? value : timeChip(value, time, opts.onJumpTime));
      } else {
        block.append(el('span', 'rv-dialogue', value));
      }
    }
    block.append(paragraph.slice(offset));
    body.append(block);
  }
  return { element };
}

export function renderCodeDocument(rawText, opts = {}) {
  const source = String(rawText ?? '');
  const lines = linesOf(source);
  const { element, toolbar, body } = shell('rv-code');
  const extension = String(opts.rel ?? '').match(/\.([a-z0-9]+)(?:[?#].*)?$/i)?.[1].toUpperCase();
  toolbar.append(el('span', 'rv-stats', lines.length + ' 行 · ' + (extension ?? '代码')));
  const search = highlightSearch(toolbar, body, '搜索代码…', false);
  toolbar.append(copyButton('复制代码', source));
  const view = el('div', 'rv-code-view');
  const list = el('ol', 'rv-code-lines');
  function appendLines(from, to) {
    const fragment = document.createDocumentFragment();
    for (let index = from; index < to; index += 1) {
      const item = el('li');
      item.append(el('code', '', lines[index]));
      fragment.append(item);
    }
    list.append(fragment);
  }
  appendLines(0, Math.min(500, lines.length));
  view.append(list);
  body.append(view);
  if (lines.length > 500) {
    const more = button('展开全部 ' + lines.length + ' 行', () => {
      appendLines(500, lines.length);
      more.remove();
      search.refresh();
      search.focus();
    });
    more.dataset.rvSearchSkip = '';
    body.append(more);
  }
  return { element };
}

function renderForKind(spec, raw, onJumpTime) {
  const { kind, title, rel, url } = spec;
  const extension = String(rel || url || '').split(/[?#]/, 1)[0].match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
  const opts = { title, rel: rel || url, baseUrl: url, onJumpTime, showTocByDefault: true };
  const renderer = ['markdown', 'srt', 'json', 'text', 'code'].includes(kind) ? kind : extension;
  switch (renderer) {
    case 'markdown': case 'md': case 'mdown': return renderMarkdownDocument(raw, opts);
    case 'srt': case 'vtt': return renderSrtDocument(raw, opts);
    case 'json': return renderJsonDocument(raw, opts);
    case 'text': case 'txt': case 'plain': return renderPlainTextDocument(raw, opts);
    default: return renderCodeDocument(raw, opts);
  }
}

function reviewUrl(value) {
  const href = safeHref(value);
  if (!href || href.startsWith('#')) return null;
  try {
    const url = new URL(href, document.baseURI);
    const path = decodeURIComponent(url.pathname);
    const segments = path.split('/');
    // This route serves trusted local project programs with the workbench CSP.
    if (url.origin === window.location.origin && path.startsWith('/__scene/')
      && /\.html?$/i.test(path) && !path.includes('\\')
      && !segments.slice(2).some((part) => !part || part.startsWith('.'))) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

let overlayViewer;

export function createOverlayViewer() {
  if (overlayViewer) return overlayViewer;
  let overlay;
  let panel;
  let heading;
  let pathLabel;
  let status;
  let actions;
  let fileActions;
  let controls;
  let closeButton;
  let body;
  let mode;
  let trigger;
  let request;
  let mediaCleanup;
  let flashTimer;
  let navigate;

  function ensureOverlay() {
    if (overlay) return;
    overlay = el('div', 'rv-overlay');
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'rv-overlay-title');
    panel = el('section', 'rv-overlay-panel');
    const header = el('header', 'rv-overlay-head');
    const identity = el('div', 'rv-overlay-identity');
    heading = el('h2', 'rv-overlay-title');
    heading.id = 'rv-overlay-title';
    pathLabel = el('span', 'rv-overlay-path');
    status = el('span', 'rv-overlay-status');
    status.setAttribute('role', 'status');
    status.hidden = true;
    identity.append(heading, pathLabel, status);
    actions = el('div', 'rv-overlay-actions');
    fileActions = el('div', 'rv-overlay-file-actions');
    controls = el('div', 'rv-overlay-controls');
    closeButton = button('关闭 ×', close, 'rv-btn rv-overlay-close');
    actions.append(fileActions, controls, closeButton);
    header.append(identity, actions);
    body = el('div', 'rv-overlay-body');
    panel.append(header, body);
    overlay.append(panel);
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) close();
    });
    document.body.append(overlay);
  }

  function setIdentity({ title, subtitle, rel, url }) {
    heading.textContent = title || rel || '文件预览';
    pathLabel.textContent = subtitle || rel || '';
    pathLabel.title = rel || subtitle || '';
    pathLabel.hidden = !pathLabel.textContent;
    fileActions.replaceChildren();
    if (rel) fileActions.append(copyButton('复制路径', rel));
    const href = safeHref(url);
    if (href && !href.startsWith('#')) fileActions.append(externalLink('新标签打开', href));
  }

  function clear() {
    request?.abort();
    request = undefined;
    mediaCleanup?.();
    mediaCleanup = undefined;
    navigate = undefined;
    clearTimeout(flashTimer);
    status.hidden = true;
    status.textContent = '';
    body.replaceChildren();
    fileActions.replaceChildren();
    controls.replaceChildren();
  }

  function begin(nextMode, triggerEl) {
    ensureOverlay();
    if (!isOpen()) {
      trigger = triggerEl ?? document.activeElement;
      document.addEventListener('keydown', keydown, true);
    } else if (triggerEl && !overlay.contains(triggerEl)) {
      trigger = triggerEl;
    }
    clear();
    body.removeAttribute('aria-busy');
    mode = nextMode;
    overlay.dataset.mode = mode;
    overlay.hidden = false;
    body.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen()) return;
    clear();
    overlay.hidden = true;
    document.removeEventListener('keydown', keydown, true);
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = undefined;
    mode = undefined;
  }

  function isOpen() {
    return Boolean(overlay && !overlay.hidden);
  }

  function keydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (mode === 'image' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      navigate?.(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(panel.querySelectorAll('button, input, a[href], iframe, [tabindex]'))
      .filter((node) => !node.disabled && node.tabIndex >= 0 && !node.closest('[hidden]'));
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!panel.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  function flash(seconds) {
    clearTimeout(flashTimer);
    status.textContent = '已定位至 ' + clockParts(seconds, true);
    status.hidden = false;
    flashTimer = setTimeout(() => { status.hidden = true; }, 1800);
  }

  async function openDocument(spec) {
    begin('document', spec.triggerEl);
    setIdentity({ ...spec, url: safeHref(spec.rawUrl) ?? spec.url });
    body.append(el('p', 'rv-loading', '正在读取文档…'));
    body.setAttribute('aria-busy', 'true');
    const controller = new AbortController();
    request = controller;
    try {
      const href = safeHref(spec.url);
      if (!href || href.startsWith('#')) throw new Error('Document URL is unavailable');
      const response = await fetch(href, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error('Document request failed');
      const raw = await response.text();
      if (request !== controller) return;
      const jump = typeof spec.onJumpTime === 'function' ? (seconds) => {
        spec.onJumpTime(seconds);
        if (request === controller) flash(seconds);
      } : undefined;
      const { element } = renderForKind(spec, raw, jump);
      body.replaceChildren(element);
      body.scrollTop = 0;
    } catch {
      if (request !== controller) return;
      body.replaceChildren(el('p', 'rv-notice', '文档暂时无法读取。'));
    } finally {
      if (request === controller) body.removeAttribute('aria-busy');
    }
  }

  function openLightbox(images, startIndex = 0, { triggerEl } = {}) {
    begin('image', triggerEl);
    if (!Array.isArray(images) || !images.length) {
      setIdentity({ title: '图片预览' });
      body.append(el('p', 'rv-empty', '没有可预览的图片'));
      return;
    }

    const total = images.length;
    let index = Number.isFinite(startIndex) ? Math.max(0, Math.min(total - 1, Math.trunc(startIndex))) : 0;
    let checkerOverride;
    let actual = false;
    const stage = el('div', 'rv-lightbox-stage');
    stage.tabIndex = 0;
    stage.setAttribute('aria-label', '图片浏览区');
    const image = el('img', 'rv-lightbox-image');
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    const caption = el('figcaption', 'rv-lightbox-caption');
    const figure = el('figure', 'rv-lightbox');
    const unavailable = el('p', 'rv-notice', '图片暂时无法显示。');
    unavailable.hidden = true;
    stage.append(image, unavailable);
    figure.append(stage, caption);
    body.append(figure);
    image.addEventListener('error', () => {
      image.hidden = true;
      unavailable.hidden = false;
    });

    const checker = button('棋盘格', () => {
      checkerOverride = !stage.classList.contains('is-checker');
      updateAppearance();
    });
    const zoom = button('1:1 缩放', () => {
      actual = !actual;
      updateAppearance();
      if (!actual) stage.scrollTop = stage.scrollLeft = 0;
    });
    const before = button('‹', () => navigate?.(-1));
    const next = button('›', () => navigate?.(1));
    before.setAttribute('aria-label', '上一张');
    next.setAttribute('aria-label', '下一张');
    before.disabled = next.disabled = total < 2;
    const position = el('span', 'rv-lightbox-position');
    position.setAttribute('aria-live', 'polite');
    controls.append(checker, zoom, before, position, next);

    function updateAppearance() {
      const checked = checkerOverride ?? Boolean(images[index]?.hasAlphaHint);
      stage.classList.toggle('is-checker', checked);
      checker.setAttribute('aria-pressed', String(checked));
      stage.classList.toggle('is-actual', actual);
      zoom.setAttribute('aria-pressed', String(actual));
      zoom.textContent = actual ? '适应窗口' : '1:1 缩放';
    }

    function showImage() {
      const current = images[index] ?? {};
      setIdentity({ title: current.name || '图片预览', rel: current.rel, url: safeHref(current.rawUrl) ?? current.url });
      const href = safeHref(current.url);
      image.hidden = !href || href.startsWith('#');
      unavailable.hidden = !image.hidden;
      image.alt = current.name || current.rel || '项目图片';
      if (!image.hidden) image.src = href;
      else image.removeAttribute('src');
      const meta = scalar(current.meta);
      caption.hidden = meta == null || meta === '';
      caption.textContent = meta ?? '';
      position.textContent = (index + 1) + ' / ' + total;
      stage.scrollTop = stage.scrollLeft = 0;
      updateAppearance();
    }

    navigate = (direction) => {
      if (total < 2) return;
      index = (index + direction + total) % total;
      showImage();
    };
    showImage();
    mediaCleanup = () => image.removeAttribute('src');
  }

  function openHtml(spec) {
    begin('html', spec.triggerEl);
    const href = reviewUrl(spec.url);
    setIdentity({ ...spec, url: href });
    if (!href) {
      body.append(el('p', 'rv-notice', '审听页地址不可用。'));
      return;
    }
    const frame = el('iframe', 'rv-html-frame');
    frame.title = spec.title || '审听页';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    let observedDocument;
    const play = () => spec.onPlayPauseMain?.();
    const escape = (event) => {
      if (event.key === 'Escape') keydown(event);
    };
    function disconnect() {
      observedDocument?.removeEventListener('play', play, true);
      observedDocument?.removeEventListener('keydown', escape, true);
      observedDocument = undefined;
    }
    frame.addEventListener('load', () => {
      try {
        disconnect();
        observedDocument = frame.contentDocument;
        observedDocument?.addEventListener('play', play, true);
        observedDocument?.addEventListener('keydown', escape, true);
      } catch {
        observedDocument = undefined;
      }
    });
    mediaCleanup = () => {
      disconnect();
      frame.removeAttribute('src');
    };
    frame.src = href;
    body.append(frame);
  }

  overlayViewer = { openDocument, openLightbox, openHtml, close, isOpen };
  return overlayViewer;
}
