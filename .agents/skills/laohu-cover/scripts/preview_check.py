#!/usr/bin/env python3
"""
Deterministic real-scale visual preview board for laohu-cover.

Generates a 3-panel inspection board for a rendered cover/poster/infographic PNG/JPG:
  - Panel 1: Full image with platform safe-core / obstruction overlay guides
  - Panel 2: True-width 140px mobile feed thumbnail (simulating mobile card scale)
  - Panel 3: Platform crop / luminance check (160px luminance for default full-bleed
             wechat-full / 3:4 / 4:5, center 1:1 only for explicit wechat preset,
             4:3 for 16:9, or unobstructed core for 9:16)

Usage:
  python3 preview_check.py --input cover.png --output board.png [--preset auto|wechat-full|wechat|bilibili|douyin|xiaohongshu]
"""

import argparse
import json
import os
import sys


def detect_preset(width: int, height: int) -> str:
    ratio = width / float(height)
    if ratio >= 2.0:
        return "wechat-full"
    if ratio >= 1.4:
        return "bilibili"
    if ratio <= 0.65:
        return "douyin"
    return "xiaohongshu"


def load_font(size: int):
    from PIL import ImageFont

    candidates = [
        "/System/Library/Fonts/PingFang.ttc",
        "/System/Library/Fonts/STHeiti Medium.ttc",
        "/System/Library/Fonts/Helvetica.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def draw_dashed_rect(draw, box, color, width=3, dash=12, gap=8):
    x0, y0, x1, y1 = [int(v) for v in box]
    for x in range(x0, x1, dash + gap):
        draw.line([(x, y0), (min(x + dash, x1), y0)], fill=color, width=width)
        draw.line([(x, y1), (min(x + dash, x1), y1)], fill=color, width=width)
    for y in range(y0, y1, dash + gap):
        draw.line([(x0, y), (x0, min(y + dash, y1))], fill=color, width=width)
        draw.line([(x1, y), (x1, min(y + dash, y1))], fill=color, width=width)


def build_board(input_path: str, output_path: str, preset: str) -> dict:
    try:
        from PIL import Image, ImageDraw, ImageOps
    except ImportError:
        raise RuntimeError(
            "Pillow (PIL) is required to compose the preview board. "
            "Install Pillow or inspect the rendered image directly at 140px width."
        )

    img = Image.open(input_path).convert("RGBA")
    w, h = img.size
    chosen = detect_preset(w, h) if preset == "auto" else preset

    # Panel 1: Scaled full image with overlay guides (max width 640, max height 480)
    scale = min(640.0 / w, 480.0 / h, 1.0)
    p1_w, p1_h = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    p1 = img.resize((p1_w, p1_h), Image.Resampling.LANCZOS)
    overlay = Image.new("RGBA", p1.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    guide_note = ""
    if chosen == "wechat":
        # Center 1:1 safe core
        sq_x0 = (p1_w - p1_h) / 2.0
        sq_x1 = sq_x0 + p1_h
        od.rectangle([0, 0, sq_x0, p1_h], fill=(0, 0, 0, 65))
        od.rectangle([sq_x1, 0, p1_w, p1_h], fill=(0, 0, 0, 65))
        draw_dashed_rect(od, (sq_x0, 2, sq_x1, p1_h - 2), (255, 204, 0, 240), width=3)
        guide_note = "2.35:1 + Center 1:1 Safe Core"
    elif chosen == "bilibili":
        # Bottom-right duration badge zone (~22% W x 14% H) + center 4:3 crop guide
        bx0, by0 = int(p1_w * 0.78), int(p1_h * 0.86)
        od.rectangle([bx0, by0, p1_w, p1_h], fill=(235, 64, 52, 115))
        draw_dashed_rect(od, (bx0, by0, p1_w - 2, p1_h - 2), (255, 90, 80, 245), width=2)
        c43_w = min(p1_w, int(round(p1_h * 4.0 / 3.0)))
        c43_x0 = (p1_w - c43_w) // 2
        draw_dashed_rect(od, (c43_x0, 2, c43_x0 + c43_w, p1_h - 2), (80, 200, 255, 220), width=2)
        guide_note = "16:9 + 4:3 Safe + BR Badge Zone"
    elif chosen == "douyin":
        # Bottom 20% caption zone + right 16% action column
        bot_y = int(p1_h * 0.80)
        right_x = int(p1_w * 0.84)
        od.rectangle([0, bot_y, p1_w, p1_h], fill=(235, 64, 52, 105))
        od.rectangle([right_x, int(p1_h * 0.35), p1_w, bot_y], fill=(235, 64, 52, 95))
        draw_dashed_rect(od, (2, 2, right_x, bot_y), (80, 220, 140, 235), width=3)
        guide_note = "9:16 + Bottom 20% & Right Bar"
    elif chosen == "wechat-full":
        mx, my = int(p1_w * 0.05), int(p1_h * 0.05)
        draw_dashed_rect(od, (mx, my, p1_w - mx, p1_h - my), (80, 220, 140, 220), width=2)
        guide_note = "21:9 / 2.35:1 Full-Bleed + 5% Margin"
    else:
        # 5% breathing margin
        mx, my = int(p1_w * 0.05), int(p1_h * 0.05)
        draw_dashed_rect(od, (mx, my, p1_w - mx, p1_h - my), (80, 220, 140, 220), width=2)
        guide_note = f"{chosen} + 5% Margin Guide"

    p1 = Image.alpha_composite(p1, overlay).convert("RGB")

    # Panel 2: True 140px mobile feed thumbnail
    t_w = 140
    t_h = max(1, int(round(h * (t_w / float(w)))))
    thumb_140 = img.resize((t_w, t_h), Image.Resampling.LANCZOS).convert("RGB")

    # Panel 3: Context-specific secondary verification view
    if chosen == "wechat":
        side = min(w, h)
        left = (w - side) // 2
        crop = img.crop((left, 0, left + side, side)).convert("RGB")
        p3 = crop.resize((240, 240), Image.Resampling.LANCZOS)
        p3_title = "Center 1:1 Share Crop (240px)"
    elif chosen == "bilibili":
        c_w = min(w, int(round(h * 4.0 / 3.0)))
        left = (w - c_w) // 2
        crop = img.crop((left, 0, left + c_w, h)).convert("RGB")
        p3_w = 240
        p3_h = max(1, int(round(crop.height * (p3_w / float(crop.width)))))
        p3 = crop.resize((p3_w, p3_h), Image.Resampling.LANCZOS)
        p3_title = "4:3 List Crop (240px)"
    elif chosen == "douyin":
        crop = img.crop((0, 0, int(w * 0.84), int(h * 0.80))).convert("RGB")
        p3_h = min(320, p1_h)
        p3_w = max(1, int(round(crop.width * (p3_h / float(crop.height)))))
        p3 = crop.resize((p3_w, p3_h), Image.Resampling.LANCZOS)
        p3_title = "Safe Core Only"
    else:
        g_w = 160
        g_h = max(1, int(round(h * (g_w / float(w)))))
        p3 = ImageOps.grayscale(img.resize((g_w, g_h), Image.Resampling.LANCZOS)).convert("RGB")
        p3_title = "160px Luminance Check"

    # Compose 3-panel inspection board
    pad = 28
    header_h = 56
    label_h = 28
    col2_w = max(190, t_w + 20)
    col3_w = max(240, p3.width + 20)
    board_w = pad + p1.width + pad + col2_w + pad + col3_w + pad
    content_h = max(p1.height, thumb_140.height + 24, p3.height)
    board_h = header_h + label_h + content_h + pad * 2

    board = Image.new("RGB", (board_w, board_h), (24, 26, 30))
    draw = ImageDraw.Draw(board)
    font_title = load_font(18)
    font_sub = load_font(13)

    header_text = f"laohu-cover Real-Scale Inspection | {w}x{h} ({w/h:.2f}:1) | {chosen}"
    draw.text((pad, 18), header_text, fill=(242, 244, 248), font=font_title)

    y_label = header_h
    y_img = header_h + label_h

    # Column 1
    x1 = pad
    draw.text((x1, y_label), f"1. Full + Guides ({guide_note})", fill=(180, 190, 205), font=font_sub)
    board.paste(p1, (x1, y_img))

    # Column 2: simulated mobile feed card frame
    x2 = x1 + p1.width + pad
    draw.text((x2, y_label), "2. 140px Mobile Feed Card", fill=(180, 190, 205), font=font_sub)
    card_bg = (248, 249, 251)
    draw.rounded_rectangle(
        [x2, y_img, x2 + t_w + 16, y_img + t_h + 36],
        radius=10,
        fill=card_bg,
    )
    board.paste(thumb_140, (x2 + 8, y_img + 8))
    draw.text((x2 + 10, y_img + t_h + 14), "140px actual width", fill=(90, 96, 108), font=font_sub)

    # Column 3
    x3 = x2 + col2_w + pad
    draw.text((x3, y_label), f"3. {p3_title}", fill=(180, 190, 205), font=font_sub)
    board.paste(p3, (x3, y_img))

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    board.save(output_path, format="PNG")

    return {
        "input": os.path.abspath(input_path),
        "output": os.path.abspath(output_path),
        "source_size": [w, h],
        "aspect_ratio": round(w / float(h), 3),
        "preset": chosen,
        "board_size": [board_w, board_h],
    }


def main():
    parser = argparse.ArgumentParser(
        description="Build a 3-panel real-scale preview inspection board for cover images."
    )
    parser.add_argument("--input", required=True, help="Path to rendered cover/poster image")
    parser.add_argument("--output", required=True, help="Path to output PNG inspection board")
    parser.add_argument(
        "--preset",
        default="auto",
        choices=["auto", "wechat-full", "wechat", "bilibili", "douyin", "xiaohongshu"],
        help="Platform safe-area guide preset (default: auto; >=2.0 maps to full-bleed wechat-full, use wechat for explicit center 1:1 crop)",
    )
    args = parser.parse_args()
    result = build_board(args.input, args.output, args.preset)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
