"""Offline creative comparisons. Render a deck or resolve a reader's copied receipt."""
import argparse
import hashlib
import json
from pathlib import Path


def require(test, message):
    if not test:
        raise ValueError(message)


def filled(x):
    return isinstance(x, str) and bool(x.strip())


def validate(deck):
    require(isinstance(deck, dict) and filled(deck.get('title')), '需要标题')
    groups = deck.get('groups')
    require(isinstance(groups, list) and 1 <= len(groups) <= 3, '每次讨论一到三处')
    for group in groups:
        require(isinstance(group, dict) and filled(group.get('ask')), '需要中性问题')
        variants = group.get('variants')
        require(isinstance(variants, list) and 2 <= len(variants) <= 3 and
                all(map(filled, variants)), '每处需要两至三个文本')
        require(len({s.strip() for s in variants}) == len(variants), '选项重复')
        for key in ['before', 'after', 'analysis']:
            require(isinstance(group.get(key, ''), str), '上下文和评语须是文本')
    for key in ['intro', 'review']:
        require(isinstance(deck.get(key, ''), str), '导语及复评须是文本')
    originals = deck.get('originals', [])
    require(isinstance(originals, list) and all(map(filled, originals)), '原稿须为文本列表')
    blob = json.dumps(deck, sort_keys=True, ensure_ascii=False).encode()
    return hashlib.sha256(blob).hexdigest()[:16]


def resolve(deck, response):
    stamp = validate(deck)
    require(isinstance(response, dict) and response.get('deck') == stamp, '题目或版本不一致')
    choices = response.get('choices')
    require(isinstance(choices, list) and len(choices) == len(deck['groups']), '题目数量不符')
    result = []
    for i, (group, item) in enumerate(zip(deck['groups'], choices), 1):
        require(isinstance(item, dict) and set(item) == {'pick','note'}, '反馈结构不符')
        pick, note = item['pick'], item['note']
        letters = 'ABC'[:len(group['variants'])]
        require(isinstance(note, str) and pick in [*letters,'都退','另写','跳过'], '无效选择')
        require(pick != '另写' or filled(note), '另写时要附上自己的文字')
        result.append(dict(number=i, question=group['ask'], pick=pick, reader_text=note,
                           chosen=group['variants'][letters.index(pick)] if pick in letters else None))
    return dict(deck=stamp, status='待核对来源与范围，仅供讨论', answers=result)


def render(deck):
    stamp = validate(deck)
    template = Path(__file__).with_name('compare.html').read_text(encoding='utf-8')
    data = json.dumps(dict(deck=stamp, data=deck), ensure_ascii=False).replace('<',r'\u003c')
    return template.replace('__PAYLOAD__', data)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('deck', type=Path)
    opts=p.add_mutually_exclusive_group(required=True)
    opts.add_argument('--html', type=Path)
    opts.add_argument('--response', type=Path)
    args=p.parse_args()
    deck=json.loads(args.deck.read_text(encoding='utf-8'))
    if args.html:
        page=render(deck)
        with args.html.open('x',encoding='utf-8') as f:
            f.write(page)
    else:
        reply=json.loads(args.response.read_text(encoding='utf-8'))
        print(json.dumps(resolve(deck,reply),ensure_ascii=False,indent=2))


if __name__ == '__main__':
    try:
        main()
    except (ValueError,OSError) as e:
        raise SystemExit('未完成，'+str(e))
