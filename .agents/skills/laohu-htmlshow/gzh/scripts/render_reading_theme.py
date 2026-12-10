#!/usr/bin/env python3
"""将保真语义块装配为本地阅读主题；仅 Python 标准库，不安装或调用 WeDraft。"""

import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

SKILL = Path(__file__).resolve().parents[1]

UNSUPPORTED_CSS = (
    'overflow-wrap', 'word-break', 'border-spacing', 'text-indent', 'table-layout', 'tab-size',
)


def themes():
    data = json.loads((SKILL / 'assets/wedraft-reading.json').read_text(encoding='utf-8'))
    return {t['id']: t for t in data['templates']}


def css(values):
    # 沿用接收软件的既有安全样式集合；不为主题放宽软件 guard。
    compatible = {k: v for k, v in values.items() if k not in UNSUPPORTED_CSS}
    if 'border-spacing' in values:
        compatible['border-collapse'] = 'collapse'
    return ';'.join(f'{k}:{v}' for k, v in compatible.items()) + ';'


def element(tag, contents, styles=None, **attrs):
    if styles:
        attrs['style'] = css(styles)
    attributes = ''.join(f' {k}="{html.escape(str(v), quote=True)}"' for k, v in attrs.items())
    return f'<{tag}{attributes}>{contents}</{tag}>'


def decorative(tag, styles):
    """纯装饰空节点内置 leaf+<br> 占位，防微信剥样式且零额外文本。"""
    return element(tag, '<span leaf=""><br></span>', styles)


def leaf(text):
    if not isinstance(text, str):
        raise ValueError('文字必须为字符串；禁止隐式转换或丢弃原文。')
    return '<span leaf="">' + html.escape(text, quote=False) + '</span>'


def safe_url(value):
    if not isinstance(value, str) or not value or any(ord(c) < 32 for c in value):
        raise ValueError('图片/链接地址缺失或含控制字符。')
    scheme = urlsplit(value).scheme.lower()
    if scheme == 'data' and not re.match(r'^data:image/(?:png|jpeg|gif|webp|avif);base64,', value, re.I):
        raise ValueError('只接受栅格图片 data URI。')
    if scheme not in ('', 'http', 'https', 'data'):
        raise ValueError('地址只接受本地路径、HTTP(S) URL 或栅格图片 data URI。')
    return value


def inline(value, theme):
    if isinstance(value, str):
        # 正文明确换行保持为 br；代码分支不走这里。
        return '<br>'.join(leaf(line) for line in value.split('\n'))
    if not isinstance(value, list):
        raise ValueError('行内内容必须为文字或语义标记数组。')
    result = []
    for item in value:
        kind = item['type']
        raw_text = item['text']
        if not isinstance(raw_text, str):
            raise ValueError('行内标记文字必须为字符串。')
        text = '<br>'.join(leaf(line) for line in raw_text.split('\n'))
        styles = {
            'text': {},
            'strong': theme['strong'],
            'mark': theme['mark'],
            'underline': theme['underline'],
            'delete': {'text-decoration': 'line-through', 'color': '#888888'},
            'code': theme['inlineCode'],
            'em': {'font-style': 'italic'},
        }
        if kind == 'link':
            # 链接目的地始终可读可复制；不把无法点击的锚点当交付出口。
            url = safe_url(item['url'])
            result.append(element(
                'span',
                text + leaf('（' + url + '）'),
                {**theme['link'], 'display': 'inline-block', 'max-width': '100%', 'overflow-x': 'auto', 'vertical-align': 'bottom'},
            ))
        elif kind in styles:
            result.append(element('span', text, styles[kind]) if styles[kind] else text)
        else:
            raise ValueError(f'未知行内类型：{kind}')
    return ''.join(result)


def render_chapter(text, theme, number):
    variant = theme.get('chapterVariant', 'centered-letterpress')
    num_html = element('span', leaf(f'{number:02d}'), theme['headingNumber'])
    title_html = element('span', text, theme['headingText'])

    if variant == 'centered-letterpress':
        rule_color = theme.get('headingRuleColor', '#CBBBA8')
        side_rule = decorative('span', {'display': 'inline-block', 'width': '24px', 'height': '1px', 'background-color': rule_color})
        num_row = element(
            'section',
            side_rule + num_html + side_rule,
            {'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'margin-bottom': '6px'},
        )
        h2 = element('h2', title_html, theme['heading2'])
        bottom_bar = decorative('section', {'width': '32px', 'height': '2px', 'background-color': rule_color, 'margin': '0 auto', 'border-radius': '1px'})
        return element('section', num_row + h2 + bottom_bar, theme['heading2Wrap'])

    if variant == 'jade-pill-stack':
        h2 = element('h2', num_html + title_html, theme['heading2'])
        bar = decorative('section', {
            'width': '46px', 'height': '3px', 'margin-top': '10px', 'border-radius': '2px',
            'background': theme.get('headingBarGradient', 'linear-gradient(to right,#1F6B5C,#8DC4B4)'),
        })
        return element('section', h2 + bar, theme['heading2Wrap'])

    if variant == 'cinnabar-seal':
        h2 = element('h2', num_html + title_html, theme['heading2'])
        bar = decorative('section', {
            'height': '1px',
            'background': theme.get('headingBarGradient', 'linear-gradient(to right,#A63D33,#E8C5B0,transparent)'),
        })
        return element('section', h2 + bar, theme['heading2Wrap'])

    # journal-masthead / blueprint-banner: 同行编号 + 标题
    h2 = element('h2', num_html + title_html, theme['heading2'])
    return element('section', h2, theme['heading2Wrap'])


def render_subheading(text, theme):
    variant = theme.get('subheadingVariant', 'left-bar')
    if variant in ('square-dot', 'cinnabar-stamp') and 'heading3Dot' in theme:
        dot = decorative('span', theme['heading3Dot'])
        body = element('span', text, {'display': 'block', 'min-width': '0', 'flex': '1'})
        return element('h3', dot + body, theme['heading3'])
    return element('h3', text, theme['heading3'])


def block(item, theme, number=0):
    kind = item['type']
    if kind == 'title':
        return element('h1', inline(item['text'], theme), theme['title'])
    if kind == 'lead':
        return element('section', element('p', inline(item['text'], theme), {'margin': '0'}), theme['lead'])
    if kind == 'chapter':
        return render_chapter(inline(item['text'], theme), theme, number)
    if kind == 'subheading':
        return render_subheading(inline(item['text'], theme), theme)
    if kind == 'paragraph':
        return element('p', inline(item['text'], theme), theme['body'])
    if kind == 'quote':
        return element('section', element('p', inline(item['text'], theme), {'margin': '0'}), theme['quote'])
    if kind == 'callout':
        return element('section', element('p', inline(item['text'], theme), {'margin': '0'}), theme['callout'])
    if kind == 'note':
        return element('section', element('p', inline(item['text'], theme), {'margin': '0'}), theme['note'])
    if kind == 'tip':
        parts = []
        if item.get('title'):
            parts.append(element('p', inline(item['title'], theme), theme['tipTitle']))
        parts.append(element('p', inline(item['text'], theme), theme['tipBody']))
        return element('section', ''.join(parts), theme['tipWrap'])
    if kind == 'code':
        return element('section', element('p', leaf(item['text']), {**theme['code'], 'overflow-x': 'auto'}), {'margin': '20px 8px 24px'})
    if kind == 'image':
        if not isinstance(item.get('alt'), str):
            raise ValueError('图片必须显式提供来源 alt；确认装饰图后才可为空。')
        src = html.escape(safe_url(item['src']), quote=True)
        alt = html.escape(item['alt'], quote=True)
        image = f'<span leaf=""><img src="{src}" alt="{alt}" style="{css(theme["image"])}"></span>'
        caption = element('p', inline(item['caption'], theme), theme['caption']) if item.get('caption') else ''
        return element('section', image + caption, theme['imageWrap'])
    if kind == 'list':
        if not isinstance(item['items'], list) or not item['items']:
            raise ValueError('列表必须保留非空源项。')
        if item.get('ordered', False):
            rows = ''.join(element('li', inline(v, theme), theme['olItem']) for v in item['items'])
            return element('ol', rows, theme['olList'])
        rows = []
        for v in item['items']:
            dot = decorative('span', theme['ulDot'])
            txt = element('p', inline(v, theme), theme['ulText'])
            rows.append(element('section', dot + txt, theme['ulRow']))
        return element('section', ''.join(rows), theme['listWrap'])
    if kind == 'cards':
        items = item.get('items')
        if not isinstance(items, list) or not items:
            raise ValueError('卡片组必须保留非空源项。')
        cards = []
        for card in items:
            if not isinstance(card, dict) or 'text' not in card:
                raise ValueError('每张卡片必须包含 text 字段。')
            inner = []
            if card.get('title'):
                inner.append(element('p', inline(card['title'], theme), theme['cardTitle']))
            inner.append(element('p', inline(card['text'], theme), theme['cardBody']))
            cards.append(element('section', ''.join(inner), theme['cardItem']))
        return element('section', ''.join(cards), theme['cardsWrap'])
    if kind == 'table':
        headers, rows = item['headers'], item['rows']
        if not headers or any(len(row) != len(headers) for row in rows):
            raise ValueError('表格行列不齐；请回核源文。')
        head = element('thead', element('tr', ''.join(element('th', inline(v, theme), theme['tableHeaderCell']) for v in headers)))
        body_rows = []
        for idx, row in enumerate(rows):
            cell_style = theme['tableAltCell'] if idx % 2 == 1 else theme['tableCell']
            body_rows.append(element('tr', ''.join(element('td', inline(v, theme), cell_style) for v in row)))
        body = element('tbody', ''.join(body_rows))
        # 宽表局部滚动，不让页面整体横向溢出；不设置固定像素宽度。
        return element('section', element('table', head + body, theme['table']), {**theme['tableWrapper'], 'overflow-x': 'auto'})
    if kind == 'references':
        title = element('p', inline(item['title'], theme), theme['referenceTitle']) if item.get('title') else ''
        entries = ''.join(element('p', inline(v, theme), {**theme['referenceItem'], 'overflow-x': 'auto'}) for v in item['items'])
        return element('section', title + entries, theme['references'])
    if kind == 'divider':
        return '<hr style="' + css(theme['divider']) + '">'
    raise ValueError(f'未知区块类型：{kind}；未输出部分结果。')


def render(theme_id, blocks):
    catalog = themes()
    if theme_id not in catalog:
        raise ValueError(f'未登记的阅读主题：{theme_id}')
    if not isinstance(blocks, list) or not blocks:
        raise ValueError('须提供完整、非空的语义块数组。')
    theme, number, result = catalog[theme_id], 0, []
    for item in blocks:
        if item.get('type') == 'chapter':
            number += 1
        result.append(block(item, theme, number))
    return element('section', ''.join(result), theme['article'])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--list', action='store_true')
    p.add_argument('--theme')
    p.add_argument('--input', type=Path, help='完整语义块 JSON，不接受 Markdown 或任意 HTML')
    p.add_argument('--output', type=Path)
    args = p.parse_args()
    if args.list:
        print(json.dumps([{'id': k, 'name': v['name']} for k, v in themes().items()], ensure_ascii=False))
        return
    if not args.theme or not args.input or not args.output:
        p.error('装配须同时提供 --theme、--input、--output。')
    try:
        value = json.loads(args.input.read_text(encoding='utf-8'))
        output = render(args.theme, value)
        args.output.write_text(output, encoding='utf-8')
    except (ValueError, KeyError, TypeError, OSError) as exc:
        p.exit(1, f'装配失败：{exc}\n')
    print(f'已装配：{args.output}')


if __name__ == '__main__':
    main()
