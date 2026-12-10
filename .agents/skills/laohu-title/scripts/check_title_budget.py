#!/usr/bin/env python3
"""Deterministic character-budget and 20-char feed-truncation checker for laohu-title.

Pure objective measurement tool: checks visible character counts against platform hard limits,
cover elastic bands, and simulates mobile feed truncation around 20 visible characters.
Never evaluates literary quality or predicts clicks.
"""

from __future__ import annotations

import argparse
import json
import sys
from typing import Dict, List, Tuple

PLATFORM_LIMITS: Dict[str, Tuple[int, str]] = {
    "channels": (16, "视频号短标题（项目硬上限 16 字符）"),
    "xhs": (20, "小红书发布标题（项目硬上限 20 字符）"),
    "douyin": (30, "抖音作品标题（项目硬上限 30 字符）"),
    "kuaishou": (60, "快手作品标题（项目硬上限 60 字符）"),
    "gzh": (64, "微信公众号发布标题（项目硬上限 64 字符，列表黄金 22–34 字）"),
    "bilibili": (80, "B站发布标题（官方 API 上限 80 字符，常规呼吸 30–50 字）"),
    "youtube": (100, "YouTube / Shorts（官方上限 100 字符，常规呼吸 38–65 字）"),
}

ALIASES: Dict[str, str] = {
    "视频号": "channels",
    "视频号短标题": "channels",
    "小红书": "xhs",
    "抖音": "douyin",
    "快手": "kuaishou",
    "公众号": "gzh",
    "微信公众号": "gzh",
    "b站": "bilibili",
    "bilibili": "bilibili",
    "yt": "youtube",
    "youtube": "youtube",
    "封面": "cover",
    "封面主标题": "cover",
    "封面副标题": "cover_sub",
    "副标题": "cover_sub",
}


def normalize_platform(raw: str) -> str:
    key = raw.strip().lower()
    return ALIASES.get(key, key)


def count_visible_chars(text: str) -> int:
    return len(text.strip())


def inspect_item(platform: str, text: str, fold_at: int = 20) -> Dict[str, object]:
    p = normalize_platform(platform)
    cleaned = text.strip()
    n = count_visible_chars(cleaned)
    result: Dict[str, object] = {
        "platform": p,
        "text": cleaned,
        "chars": n,
    }
    if p == "cover":
        if n <= 8:
            band = "黄金主力档（4–8字，视觉面积最大）"
            ok = True
        elif n <= 12:
            band = "必要弹性档（9–12字，须按自然意群拆 2 行大字）"
            ok = True
        elif n <= 14:
            band = "极限缓冲档（13–14字，仅极少必要或专名情况，优先精简或分流副标）"
            ok = True
        else:
            band = "超出封面常规视觉红线（>14字，易缩成小字墙；建议精炼或下沉副标题/发布标题）"
            ok = False
        result.update({"ok": ok, "band": band, "limit": 14})
    elif p == "cover_sub":
        ok = n <= 22
        band = (
            "常规副标区间（8–18字，清晰补位不抢主标）"
            if n <= 18
            else ("偏长副标（19–22字，注意不喧宾夺主）" if n <= 22 else "副标过长（>22字，建议精简）")
        )
        result.update({"ok": ok, "band": band, "limit": 22})
    elif p in PLATFORM_LIMITS:
        limit, desc = PLATFORM_LIMITS[p]
        ok = n <= limit
        result.update({"ok": ok, "limit": limit, "rule": desc})
        if n > 22:
            result["fold_preview"] = f"{cleaned[:fold_at]}……"
            result["fold_chars"] = fold_at
    else:
        result.update({"ok": True, "note": "未预置上限的自定义字段，仅输出精确可见字符数"})
    return result


def parse_entries(raw_items: List[str]) -> List[Tuple[str, str]]:
    parsed: List[Tuple[str, str]] = []
    for item in raw_items:
        if ":" in item:
            p, t = item.split(":", 1)
        elif "：" in item:
            p, t = item.split("：", 1)
        else:
            p, t = "custom", item
        parsed.append((p.strip(), t.strip()))
    return parsed


def main(argv: List[str]) -> int:
    parser = argparse.ArgumentParser(
        description="核对标题可见字符数、平台硬上限、封面弹性档位及前 20 字手机折叠预览。"
    )
    parser.add_argument(
        "items",
        nargs="*",
        help="待核条目，格式为 '平台:标题正文'（如 '封面:老实人为什么升不上去' '公众号:...' '小红书:...' 'B站:...'）",
    )
    parser.add_argument("--fold", type=int, default=20, help="长标题折叠模拟截断字数，默认 20")
    parser.add_argument("--json", action="store_true", help="输出 JSON 格式结果")
    args = parser.parse_args(argv)

    raw_items = list(args.items)
    if not raw_items and not sys.stdin.isatty():
        raw_items = [line.strip() for line in sys.stdin if line.strip()]

    if not raw_items:
        parser.print_help()
        return 0

    results = [inspect_item(p, t, fold_at=args.fold) for p, t in parse_entries(raw_items)]
    all_ok = all(bool(r.get("ok", True)) for r in results)

    if args.json:
        print(json.dumps({"all_ok": all_ok, "items": results}, ensure_ascii=False, indent=2))
    else:
        for idx, r in enumerate(results, 1):
            status = "OK" if r.get("ok", True) else "OVER"
            extra = r.get("band") or r.get("rule") or r.get("note") or ""
            limit_str = f"/{r['limit']}" if "limit" in r else ""
            print(f"[{idx}] [{status}] {r['platform']} ({r['chars']}{limit_str}字) | {r['text']}")
            if extra:
                print(f"    口径：{extra}")
            if "fold_preview" in r:
                print(f"    前{r['fold_chars']}字截断预览：{r['fold_preview']}")

    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
