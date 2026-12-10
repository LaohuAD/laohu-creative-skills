#!/usr/bin/env python3
"""Objective formatting, heading, dialogue-extraction, and address-trajectory helper for laohu-novel.

Design boundary (deterministic tool vs. subjective literary judgment):
- Performs ONLY deterministic, objective text observations: Markdown volume/chapter heading checks,
  long-paragraph embedded-dialogue cues, short-quote non-dialogue review cues, exclamation density,
  per-surname address trajectory (how characters are addressed across paragraphs, explicitly treating
  relationship-driven address shifts such as "林哥 -> 老林" as neutral observations to verify rather
  than errors), and sequential dialogue extraction for single-character voice read-through.
- Contains ZERO literary quality judgments and ZERO forbidden-word blacklists.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

# High-precision surname list for person-address tracking (excludes chars that overwhelmingly form common words like 白/高/平/方/石/水/花/金/木/田/车/牛/马/冷/时/安/常/正/关/明/红/蓝/青/黑/黄/皮/毛/汤/米/叶/苗/钱/包/单/双/古/左/右/上/下/大/小/老/新/长/短/多/少/好/坏/干/空/重/轻/真/假/实/虚)
PERSON_SURNAMES = (
    "赵孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华魏陶姜"
    "戚谢邹喻柏窦章云苏潘葛奚范彭郎鲁韦昌凤俞任袁柳鲍唐"
    "费廉岑薛雷贺倪滕殷罗毕郝邬乐于傅卞齐康伍余元卜顾孟"
    "穆萧尹姚邵湛汪祁禹狄臧计伏戴谈宋茅庞熊纪舒屈项祝董梁"
    "杜阮蓝闵席季麻贾路娄危江童颜郭梅盛林刁钟徐邱骆夏蔡樊胡凌霍"
    "虞柯昝卢莫房缪干解应宗丁宣邓杭洪诸崔吉钮龚"
    "程邢滑裴陆荣翁荀羊惠甄曲芮羿储靳汲邴松井段富巫焦巴"
    "牧侯蓬全班仰秋仲伊宫宁仇栾甘厉戎祖武符刘景詹束龙"
    "司韶郜黎蓟薄印宿怀蒲鄂索咸赖卓蔺屠蒙池乔阴郁胥苍闻"
    "莘党翟谭贡劳姬申扶堵冉宰郦雍桑桂濮牛寿通扈燕冀浦尚农温"
    "庄晏柴瞿阎充慕连茹习宦艾鱼容向易慎戈廖庾居衡耿弘匡"
    "寇广禄阙欧沃蔚越夔隆巩聂晁敖融辛阚饶曾"
)

PREFIX_TITLES = ("老", "小", "阿")
SUFFIX_TITLES = (
    "先生", "女士", "小姐", "老板", "师傅", "师父", "老师", "队长", "主任", "厂长",
    "经理", "书记", "局长", "科长", "处长", "校长", "院长", "医生", "大夫", "律师",
    "警官", "同志", "管家", "掌柜", "少爷", "公子", "姑娘", "大爷", "大娘", "大妈",
    "阿姨", "叔叔", "婶子", "嫂子", "老爷", "夫人", "太爷", "婆婆", "爷爷", "奶奶",
    "哥", "姐", "叔", "姨", "伯", "婶", "嫂", "爷", "总",
)

# Sort longest suffix first to avoid partial matches
SUFFIX_PATTERN = "|".join(sorted(SUFFIX_TITLES, key=len, reverse=True))
PREFIX_PATTERN = "|".join(PREFIX_TITLES)
SURNAME_CLASS = f"[{PERSON_SURNAMES}]"

# Match in running Chinese prose: allow natural preceding verbs/particles (喊/叫/问/对/跟/是/了/、/，/“ etc.)
# while preventing matches inside obvious multi-char compounds via boundary guards & stoplist.
PREFIX_BAD_PREV = "长元养古年最太很真极不没"
SUFFIX_BAD_NEXT = "们作程厂钱地具人资艺序算计结共是之"

ADDRESS_RE = re.compile(
    rf"(?:(?<![{PREFIX_BAD_PREV}])(?P<pre>{PREFIX_PATTERN})(?P<s1>{SURNAME_CLASS})(?![\u4e00-\u9fff]?(?:子|头|儿|木|树|林|山|河|街|路|屋|店|院|门|窗|纸|布|油|茶|酒|饭|菜|汤|肉|鱼|鸟|花|草|风|雨|雪|火|冰|云|雷|夏|秋|冬|春))"
    rf"|(?<![{PERSON_SURNAMES}])(?P<s2>{SURNAME_CLASS})(?P<suf>{SUFFIX_PATTERN})(?![{SUFFIX_BAD_NEXT}]))"
)

# Common non-person words that match prefix+surname (e.g., 老实/老人/小时/小心/大人/大家/大方)
FALSE_POSITIVE_TERMS = {
    "老人", "老家", "老实", "老早", "老是", "老天", "老远", "老头", "老婆", "老公", "老伴",
    "老乡", "老友", "老板", "老师", "老旧", "老路", "老屋", "老树", "老话", "老规",
    "小时", "小心", "小事", "小声", "小步", "小路", "小巷", "小店", "小院", "小门", "小窗",
    "小手", "小脸", "小伙", "小孩", "小儿", "小命", "小钱", "小气", "小人", "小山", "小河",
    "小车", "小船", "小刀", "小盒", "小纸", "小字", "小片", "小块", "小口", "小半", "小会",
    "大人", "大家", "大声", "大方", "大步", "大路", "大街", "大门", "大厅", "大屋", "大院",
    "大风", "大雨", "大雪", "大水", "大火", "大事", "大话", "大意", "大半", "大约", "大概",
    "大都", "大军", "大将", "大师", "大夫", "大爷", "大娘", "大妈", "大哥", "大姐", "大叔",
    "大伯", "大嫂", "大姑", "大舅", "大米", "大豆", "大车", "大船", "大衣", "大包", "大箱",
    "阿姨", "阿婆", "阿公", "阿爸", "阿妈", "阿爹", "阿娘", "阿哥", "阿姐",
    "长老", "山坡", "水手", "手工", "木工", "电工", "瓦工", "车工", "钳工", "焊工",
    "包工", "开工", "停工", "收工", "完工", "复工", "打工", "做工", "短工", "长工",
    "老总", "副总", "汇总", "总结", "总共", "总算", "总是", "总之",
    "白纸", "白天", "白话", "白眼", "白衣", "红灯", "红线", "红漆", "红砖", "黄昏", "黄金",
    "蓝漆", "蓝天", "青石", "青烟", "黑夜", "黑影", "高处", "高声", "高山", "低声",
    "平地", "平安", "平日", "平常", "方才", "方向", "方便", "方法", "道理", "金钱", "金属",
    "石头", "石阶", "石板", "石桥", "水管", "水杯", "水壶", "水表", "水位", "水尺", "水箱",
    "花钱", "花销", "花瓣", "木头", "木门", "木桌", "林子", "林间", "田埂", "田地",
    "车门", "车窗", "车头", "车尾", "车队", "车票", "车铃", "车间", "牛皮", "马路", "马房",
    "门牌", "门口", "门边", "门外", "门框", "门后", "门槛", "明早", "明天", "明白", "明年",
    "周身", "周围", "周年", "周一", "周二", "周三", "周四", "周五", "周六", "周日",
    "安稳", "安静", "安全", "安排", "安抚", "常年", "常常", "常温", "常规", "常见",
    "正好", "正在", "正面", "正常", "正式", "正好", "关门", "关心", "关键", "关系", "关于",
    "冷风", "冷水", "冷场", "冷笑", "冷刀", "冷淡", "冷清", "冷硬", "温和", "温暖", "温度",
    "时间", "时候", "时刻", "时点", "时代", "时节", "皮箱", "皮鞋", "皮带", "纸箱", "纸壳",
}

QUOTE_RE = re.compile(r"“([^”]+)”")
SHORT_NON_DIALOGUE_CTX_RE = re.compile(
    r"(?:“[^”]{1,4}”\s*(?:地|的|一声|两声|几声|响|字|招|式|牌|匾|二字|两字|三字)"
    r"|(?:一声|两声|喊惯了|叫作|写着|贴上|刻着|使出|印着)\s*“[^”]{1,6}”)"
)


def parse_allow_shifts(raw_shifts: list[str]) -> set[tuple[str, str]]:
    pairs: set[tuple[str, str]] = set()
    for item in raw_shifts:
        if "->" in item:
            left, right = item.split("->", 1)
            left, right = left.strip(), right.strip()
            if left and right:
                pairs.add((left, right))
    return pairs


def strip_markdown_fence(text: str) -> str:
    stripped = text.strip()
    if stripped.startswith("```"):
        lines = stripped.splitlines()
        if len(lines) >= 2 and lines[-1].strip().startswith("```"):
            return "\n".join(lines[1:-1])
    return text


def analyze_novel(
    text: str,
    long_para_threshold: int = 180,
    brick_para_threshold: int = 150,
    allow_shifts: set[tuple[str, str]] | None = None,
) -> dict:
    allow_shifts = allow_shifts or set()
    cleaned = strip_markdown_fence(text)
    raw_lines = cleaned.splitlines()

    headings = []
    heading_notes = []
    prev_level = 0
    paragraphs = []

    for line_no, line in enumerate(raw_lines, start=1):
        s = line.strip()
        if not s:
            continue
        m = re.match(r"^(#{1,6})\s*(.*)$", s)
        if m:
            level = len(m.group(1))
            title = m.group(2).strip()
            headings.append({"line": line_no, "level": level, "title": title})
            if not title:
                heading_notes.append(f"第 {line_no} 行标题内容为空")
            if prev_level and level > prev_level + 1:
                heading_notes.append(f"第 {line_no} 行出现标题跳级（{'#' * prev_level} -> {'#' * level}）")
            if level >= 4:
                heading_notes.append(f"第 {line_no} 行使用 {level} 级标题，请确认是否属正文确需层级")
            prev_level = level
        else:
            paragraphs.append({"para_index": len(paragraphs) + 1, "line": line_no, "text": s})

    long_para_with_dialogue = []
    narrative_bricks = []
    short_quote_cues = []
    exclamation_dense = []
    dialogue_lines = []
    total_exclamations = 0
    total_chars = 0

    # Split address tracking cleanly into dialogue (inside “...”) vs narration (outside “...”)
    dialogue_addr: dict[str, list[tuple[int, str]]] = defaultdict(list)
    narration_addr: dict[str, list[tuple[int, str]]] = defaultdict(list)

    for p in paragraphs:
        idx = p["para_index"]
        ptxt = p["text"]
        char_len = len(ptxt)
        total_chars += char_len

        quotes = list(QUOTE_RE.finditer(ptxt))
        if quotes:
            for q in quotes:
                q_inner = q.group(1)
                prefix_snippet = ptxt[max(0, q.start() - 12):q.start()].strip()
                dialogue_lines.append({
                    "para": idx,
                    "line": p["line"],
                    "lead_context": prefix_snippet,
                    "quote": q_inner,
                })
                for am in ADDRESS_RE.finditer(q_inner):
                    term = am.group(0)
                    if term in FALSE_POSITIVE_TERMS:
                        continue
                    surname = am.group("s1") or am.group("s2")
                    if surname:
                        dialogue_addr[surname].append((idx, term))

            is_standalone_dialogue = ptxt.startswith("“") and ptxt.endswith("”") and len(quotes) == 1
            if char_len >= long_para_threshold and not is_standalone_dialogue:
                long_para_with_dialogue.append({
                    "para": idx,
                    "line": p["line"],
                    "chars": char_len,
                    "quote_count": len(quotes),
                    "preview": ptxt[:48] + ("..." if len(ptxt) > 48 else ""),
                })
        else:
            if char_len >= brick_para_threshold:
                narrative_bricks.append({
                    "para": idx,
                    "line": p["line"],
                    "chars": char_len,
                    "preview": ptxt[:48] + ("..." if len(ptxt) > 48 else ""),
                })

        outside_text = QUOTE_RE.sub(" ", ptxt)
        for am in ADDRESS_RE.finditer(outside_text):
            term = am.group(0)
            if term in FALSE_POSITIVE_TERMS:
                continue
            surname = am.group("s1") or am.group("s2")
            if surname:
                narration_addr[surname].append((idx, term))

        for sm in SHORT_NON_DIALOGUE_CTX_RE.finditer(ptxt):
            short_quote_cues.append({
                "para": idx,
                "line": p["line"],
                "match": sm.group(0),
            })

        excl = ptxt.count("！") + ptxt.count("!")
        total_exclamations += excl
        if excl >= 3:
            exclamation_dense.append({"para": idx, "line": p["line"], "count": excl})

    def build_trajectories(channel_name: str, bucket: dict[str, list[tuple[int, str]]]) -> list[dict]:
        items = []
        for surname, occs in sorted(bucket.items()):
            by_term: dict[str, list[int]] = defaultdict(list)
            for p_idx, term in occs:
                by_term[term].append(p_idx)
            if len(by_term) >= 2:
                ordered_unique = []
                for _, term in occs:
                    if not ordered_unique or ordered_unique[-1] != term:
                        ordered_unique.append(term)
                transitions = []
                for a, b in zip(ordered_unique, ordered_unique[1:]):
                    if a != b:
                        status = "confirmed_shift" if (a, b) in allow_shifts else "review_shift"
                        transitions.append({"from": a, "to": b, "status": status})
                items.append({
                    "channel": channel_name,
                    "surname": surname,
                    "variants": [
                        {"term": t, "count": len(ps), "first_para": ps[0], "last_para": ps[-1]}
                        for t, ps in by_term.items()
                    ],
                    "sequence": ordered_unique,
                    "transitions": transitions,
                    "note": "同姓存在多种称呼：若属人物关系升温/疏离或不同说话人切换则属正常演化，否则请核对是否笔误。",
                })
        return items

    address_trajectories = (
        build_trajectories("dialogue", dialogue_addr)
        + build_trajectories("narration", narration_addr)
    )

    return {
        "summary": {
            "paragraphs": len(paragraphs),
            "total_chars": total_chars,
            "headings": len(headings),
            "dialogue_quotes": len(dialogue_lines),
            "total_exclamations": total_exclamations,
        },
        "headings": headings,
        "heading_notes": heading_notes,
        "layout_signals": {
            "long_para_with_dialogue": long_para_with_dialogue,
            "narrative_bricks": narrative_bricks,
            "short_quote_non_dialogue_cues": short_quote_cues,
            "exclamation_dense_paragraphs": exclamation_dense,
        },
        "address_trajectory": address_trajectories,
        "dialogue_lines": dialogue_lines,
    }


def format_human_report(report: dict, show_dialogues: bool = False) -> str:
    s = report["summary"]
    lines = [
        "=== 小说正文客观排版与称呼轨迹初筛报告（仅客观定位，主观文学判断交由作者/模型） ===",
        f"- 统计：{s['paragraphs']} 段｜约 {s['total_chars']} 字｜{s['headings']} 处标题｜{s['dialogue_quotes']} 处双引号｜{s['total_exclamations']} 个感叹号",
    ]

    if report["heading_notes"]:
        lines.append("\n[卷章标题提示]")
        for note in report["heading_notes"]:
            lines.append(f"  - {note}")

    ls = report["layout_signals"]
    lines.append("\n[高易读排版与短段吞吐复核线索]")
    if ls["long_para_with_dialogue"]:
        lines.append("  - 长段内嵌双引号（请复核是否适合将对白独立拆段）：")
        for item in ls["long_para_with_dialogue"]:
            lines.append(
                f"    * 第 {item['para']} 段（第 {item['line']} 行，{item['chars']} 字，含 {item['quote_count']} 处引号）：{item['preview']}"
            )
    else:
        lines.append("  - 长段内嵌双引号：无超阈候选")

    if ls["narrative_bricks"]:
        lines.append("  - 长叙述砖块（≥150 字无对白，请复核是否适合拆成更轻快的短段）：")
        for item in ls["narrative_bricks"]:
            lines.append(
                f"    * 第 {item['para']} 段（第 {item['line']} 行，{item['chars']} 字）：{item['preview']}"
            )
    else:
        lines.append("  - 长叙述砖块（≥150 字）：无")

    if ls["short_quote_non_dialogue_cues"]:
        lines.append("  - 疑似非对白短引号（拟声词/称呼/招式/牌匾建议裸写；真短对白或反讽请保留）：")
        for item in ls["short_quote_non_dialogue_cues"]:
            lines.append(f"    * 第 {item['para']} 段（第 {item['line']} 行）：{item['match']}")
    else:
        lines.append("  - 疑似非对白短引号：无明显候选")

    if ls["exclamation_dense_paragraphs"]:
        lines.append("  - 单段感叹号密集（≥3 个，请复核情绪节奏）：")
        for item in ls["exclamation_dense_paragraphs"]:
            lines.append(f"    * 第 {item['para']} 段（第 {item['line']} 行）：{item['count']} 个")

    lines.append("\n[同姓称呼演化轨迹观察（对话与叙述分轨，支持关系变化，不直接判错）]")
    if report["address_trajectory"]:
        for item in report["address_trajectory"]:
            ch = "对话称呼" if item["channel"] == "dialogue" else "叙述称呼"
            var_str = " / ".join(
                f"{v['term']}（{v['count']}次，P{v['first_para']}–P{v['last_para']}）"
                for v in item["variants"]
            )
            trans_str = " -> ".join(item["sequence"])
            confirmed = all(t["status"] == "confirmed_shift" for t in item["transitions"]) if item["transitions"] else False
            tag = "已确认关系演化" if confirmed else "请复核：有意关系/场合变化 or 无意漂移"
            lines.append(f"  - [{ch} · {item['surname']}姓 | {tag}] {var_str}")
            lines.append(f"    轨迹：{trans_str}")
    else:
        lines.append("  - 未检出同姓多称呼转换")

    if show_dialogues:
        lines.append("\n[按段顺序抽离的对白行（供单角连读验声口）]")
        for d in report["dialogue_lines"]:
            ctx = f"（前文：{d['lead_context']}）" if d["lead_context"] else ""
            lines.append(f"  - P{d['para']} {ctx} “{d['quote']}”")

    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Objective formatting & address-trajectory helper for laohu-novel."
    )
    parser.add_argument("path", nargs="?", default="-", help="Markdown file path or '-' for stdin")
    parser.add_argument("--json", action="store_true", help="Output structured JSON")
    parser.add_argument("--long-para", type=int, default=180, help="Paragraph length threshold for embedded dialogue cue (default: 180)")
    parser.add_argument(
        "--allow-shift",
        action="append",
        default=[],
        help="Explicitly mark an intentional relationship address shift, e.g. --allow-shift '林哥->老林'",
    )
    parser.add_argument("--dialogues", action="store_true", help="Include sequential dialogue extraction for voice read-through")
    args = parser.parse_args()

    if args.path == "-":
        text = sys.stdin.read()
    else:
        p = Path(args.path)
        if not p.exists():
            print(f"Error: file not found: {args.path}", file=sys.stderr)
            return 2
        text = p.read_text(encoding="utf-8")

    report = analyze_novel(
        text,
        long_para_threshold=args.long_para,
        allow_shifts=parse_allow_shifts(args.allow_shift),
    )
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(format_human_report(report, show_dialogues=args.dialogues))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
