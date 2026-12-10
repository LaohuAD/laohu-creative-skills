#!/usr/bin/env python3
"""Zero-extra-dependency (pure Pillow + stdlib) paper-cut sticker preprocessor for laohu-motion.

Subcommands:
  rim          Add a crisp warm-white die-cut paper sticker border to a transparent PNG
               (or flood-fill cutout a clean solid-background image first).
  slice-tiers  Slice a vertical multi-tier sticker illustration along smooth curved seams
               into N full-canvas aligned PNG pieces (tier-1.png bottom .. tier-N.png top)
               so each layer can drop/stack independently with zero alignment drift.
  blueprint    Generate a warm hand-sketched sepia blueprint silhouette from a sticker PNG
               at the exact same pixel canvas for progressive visual reveal workflows.
"""

from __future__ import annotations

import argparse
import json
import math
from collections import deque
from pathlib import Path
from typing import List, Tuple

from PIL import Image, ImageChops, ImageDraw, ImageFilter


def parse_hex_color(value: str) -> Tuple[int, int, int]:
    text = value.strip().lstrip("#")
    if len(text) != 6:
        raise ValueError(f"Expected 6-digit hex color, got {value!r}")
    return int(text[0:2], 16), int(text[2:4], 16), int(text[4:6], 16)


def circular_dilate(mask_l: Image.Image, radius: float) -> Image.Image:
    """Smooth, crisp circular morphological dilation using pure Pillow (O(r) fast C ops)."""
    if radius <= 0:
        return mask_l.copy()
    # Apply separable / circular-approximating Pillow MaxFilter passes + soft Gaussian threshold
    # Alternating 3x3 and 5x5 + final Gaussian smoothing produces true round die-cut corners!
    cur = mask_l.point(lambda p: 255 if p > 35 else 0)
    # Use Gaussian blur + threshold in stepped chunks (step <= 4px) for mathematically circular growth!
    rem = float(radius)
    while rem > 0.01:
        step = min(3.5, rem)
        cur = cur.filter(ImageFilter.GaussianBlur(step * 0.92))
        cur = cur.point(lambda p: 255 if p >= 38 else 0)
        rem -= step
    return cur.filter(ImageFilter.GaussianBlur(0.8))


def flood_cutout_background(im: Image.Image, tol: int = 24) -> Image.Image:
    """If an image has no meaningful transparency, flood-fill remove solid border background."""
    rgba = im.convert("RGBA")
    w, h = rgba.size
    alpha = rgba.getchannel("A")
    hist = alpha.histogram()
    trans_ratio = sum(hist[:245]) / max(1, w * h)
    if trans_ratio > 0.04:
        return rgba

    px = rgba.load()
    corners = [px[0, 0][:3], px[w - 1, 0][:3], px[0, h - 1][:3], px[w - 1, h - 1][:3]]
    bg = tuple(sorted(c[i] for c in corners)[1] for i in range(3))
    tol2 = tol * tol

    def is_bg(x: int, y: int) -> bool:
        r, g, b, _ = px[x, y]
        dr = r - bg[0]
        dg = g - bg[1]
        db = b - bg[2]
        return (dr * dr + dg * dg + db * db) <= tol2

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        if is_bg(x, 0):
            visited[x] = 1
            q.append((x, 0))
        if is_bg(x, h - 1):
            visited[(h - 1) * w + x] = 1
            q.append((x, h - 1))
    for y in range(h):
        if not visited[y * w] and is_bg(0, y):
            visited[y * w] = 1
            q.append((0, y))
        if not visited[y * w + w - 1] and is_bg(w - 1, y):
            visited[y * w + w - 1] = 1
            q.append((w - 1, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx] and is_bg(nx, ny):
                    visited[idx] = 1
                    q.append((nx, ny))

    a_bytes = bytes(0 if v else 255 for v in visited)
    a_img = Image.frombytes("L", (w, h), a_bytes).filter(ImageFilter.GaussianBlur(0.6))
    rgba.putalpha(a_img)
    return rgba


def add_diecut_rim(
    im: Image.Image,
    rim_px: int = 14,
    rim_color: Tuple[int, int, int] = (252, 249, 242),
    edge_color: Tuple[int, int, int] = (218, 206, 186),
    pad: int = 10,
    tight_crop: bool = True,
) -> Image.Image:
    """Wrap an RGBA foreground cutout in a crisp, smooth warm-white paper die-cut rim."""
    rgba = im.convert("RGBA")
    if tight_crop:
        bbox = rgba.getchannel("A").point(lambda p: 255 if p > 18 else 0).getbbox()
        if bbox:
            rgba = rgba.crop(bbox)

    margin = rim_px + pad + 4
    w, h = rgba.size
    canvas = Image.new("RGBA", (w + margin * 2, h + margin * 2), (0, 0, 0, 0))
    canvas.paste(rgba, (margin, margin), rgba)

    alpha = canvas.getchannel("A")
    rim_alpha = circular_dilate(alpha, radius=rim_px)
    edge_alpha = circular_dilate(alpha, radius=rim_px + 1.8)

    out = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    edge_layer = Image.new("RGBA", canvas.size, (*edge_color, 255))
    edge_layer.putalpha(edge_alpha)
    out = Image.alpha_composite(out, edge_layer)

    rim_layer = Image.new("RGBA", canvas.size, (*rim_color, 255))
    rim_layer.putalpha(rim_alpha)
    out = Image.alpha_composite(out, rim_layer)

    out = Image.alpha_composite(out, canvas)
    return out


def cmd_rim(args: argparse.Namespace) -> None:
    src = Image.open(args.input)
    cut = flood_cutout_background(src, tol=args.tol)
    rim_col = parse_hex_color(args.rim_color)
    edge_col = parse_hex_color(args.edge_color)
    out = add_diecut_rim(
        cut,
        rim_px=args.rim,
        rim_color=rim_col,
        edge_color=edge_col,
        pad=args.pad,
        tight_crop=not args.no_crop,
    )
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(out_path)
    print(json.dumps({"ok": True, "output": str(out_path), "size": list(out.size)}, ensure_ascii=False))


def _find_band_x_span(alpha_img: Image.Image, y_frac: float) -> Tuple[float, float]:
    w, h = alpha_img.size
    y0 = max(0, int((y_frac - 0.020) * h))
    y1 = min(h, int((y_frac + 0.020) * h))
    band = alpha_img.crop((0, y0, w, y1)).point(lambda p: 255 if p > 30 else 0)
    bbox = band.getbbox()
    if bbox:
        return float(bbox[0]), float(bbox[2])
    return 0.0, float(w - 1)


def _seam_points(
    w: int,
    h: int,
    y_frac: float,
    arch_frac: float,
    x_min: float,
    x_max: float,
    shoulder_lift: float = 0.055,
    inset_px: float = 14.0,
) -> List[Tuple[float, float]]:
    """Build smooth curved seam polyline that hugs the upper cylinder's front bottom rim
    and lifts cleanly outside [x_min..x_max] so the wider lower tier keeps 100% of its top shoulder."""
    pts: List[Tuple[float, float]] = []
    ux0 = min(x_max - 20.0, x_min + inset_px)
    ux1 = max(x_min + 20.0, x_max - inset_px)
    span = max(1.0, ux1 - ux0)
    top_y = max(0.0, (y_frac - shoulder_lift) * h)
    # Left outside wider lower-tier shoulder stays on the lower tier
    pts.append((0.0, top_y))
    pts.append((max(0.0, ux0 - 4.0), top_y))
    steps = 64
    for i in range(steps + 1):
        u = i / steps
        x = ux0 + u * span
        y = (y_frac + arch_frac * math.sin(math.pi * u)) * h
        pts.append((x, y))
    pts.append((min(float(w), ux1 + 4.0), top_y))
    pts.append((float(w), top_y))
    return pts


def _make_region_mask(
    w: int,
    h: int,
    top_pts: List[Tuple[float, float]] | None,
    bot_pts: List[Tuple[float, float]] | None,
    overlap: float = 1.5,
) -> Image.Image:
    """Create an anti-aliased L mask for the vertical region between top_pts and bot_pts."""
    mask = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(mask)
    poly: List[Tuple[float, float]] = []
    if top_pts is None:
        poly.extend([(0.0, 0.0), (float(w), 0.0)])
    else:
        poly.extend([(x, y - overlap) for (x, y) in top_pts])
    if bot_pts is None:
        poly.extend([(float(w), float(h)), (0.0, float(h))])
    else:
        poly.extend([(x, y + overlap) for (x, y) in reversed(bot_pts)])
    draw.polygon(poly, fill=255)
    return mask.filter(ImageFilter.GaussianBlur(0.85))


def cmd_slice_tiers(args: argparse.Namespace) -> None:
    """Slice an RGBA vertical stack into N full-canvas aligned layers (bottom=1 .. top=N)."""
    src = Image.open(args.input).convert("RGBA")
    w, h = src.size
    src_alpha = src.getchannel("A")

    cut_fracs = sorted(float(v.strip()) for v in args.cuts.split(",") if v.strip())
    if args.arches:
        arch_fracs = [float(v.strip()) for v in args.arches.split(",") if v.strip()]
        if len(arch_fracs) != len(cut_fracs):
            raise ValueError("--arches count must match --cuts count")
    else:
        arch_fracs = [args.arch] * len(cut_fracs)

    seams: List[List[Tuple[float, float]]] = []
    for yf, af in zip(cut_fracs, arch_fracs):
        # Measure the narrower UPPER cylinder width just above the seam!
        x0, x1 = _find_band_x_span(src_alpha, max(0.02, yf - 0.055))
        seams.append(_seam_points(w, h, yf, af, x0, x1, shoulder_lift=args.shoulder_lift, inset_px=args.inset))

    n_tiers = len(seams) + 1
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    rim_col = parse_hex_color(args.rim_color)

    manifest = {"source": str(args.input), "size": [w, h], "tiers": []}
    for top_idx in range(n_tiers):
        bottom_num = n_tiers - top_idx  # 1 = bottom-most tier, N = top-most tier
        top_pts = seams[top_idx - 1] if top_idx > 0 else None
        bot_pts = seams[top_idx] if top_idx < n_tiers - 1 else None
        region_mask = _make_region_mask(w, h, top_pts, bot_pts, overlap=args.overlap)

        combined_alpha = ImageChops.multiply(src_alpha, region_mask)
        tier_img = src.copy()
        tier_img.putalpha(combined_alpha)

        if args.rim > 0:
            # Add gentle paper rim along cut seam while keeping exact full (w, h) canvas alignment!
            rim_alpha = circular_dilate(combined_alpha, radius=args.rim)
            rim_layer = Image.new("RGBA", (w, h), (*rim_col, 255))
            rim_layer.putalpha(rim_alpha)
            tier_img = Image.alpha_composite(rim_layer, tier_img)

        out_path = out_dir / f"tier-{bottom_num}.png"
        tier_img.save(out_path)
        bbox = tier_img.getchannel("A").point(lambda p: 255 if p > 18 else 0).getbbox()
        manifest["tiers"].append(
            {
                "tier": bottom_num,
                "path": str(out_path),
                "bbox": list(bbox) if bbox else None,
            }
        )

    manifest["tiers"].sort(key=lambda item: item["tier"])
    manifest_path = out_dir / "tiers-manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"ok": True, "count": n_tiers, "manifest": str(manifest_path)}, ensure_ascii=False))


def cmd_blueprint(args: argparse.Namespace) -> None:
    """Create a warm hand-drawn sketchbook blueprint silhouette (zero interior spoiler!) at exact canvas size."""
    src = Image.open(args.input).convert("RGBA")
    w, h = src.size
    src_alpha = src.getchannel("A")
    fg = src_alpha.point(lambda p: 255 if p > 45 else 0)

    fill_col = parse_hex_color(args.fill_color)
    ink_col = parse_hex_color(args.ink_color)

    # Silhouette body: translucent warm parchment paper fill
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fill_alpha = fg.point(lambda p: args.fill_alpha if p > 128 else 0)
    body = Image.new("RGBA", (w, h), (*fill_col, 255))
    body.putalpha(fill_alpha)
    out = Image.alpha_composite(out, body)

    # Subtle diagonal sketchbook drafting hatch clipped cleanly to silhouette
    hatch_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    hdraw = ImageDraw.Draw(hatch_layer)
    for offset in range(-h, w + h, 18):
        hdraw.line([(offset, 0), (offset - h, h)], fill=(*ink_col, 32), width=1)
    hatch_layer.putalpha(ImageChops.multiply(hatch_layer.getchannel("A"), fg))
    out = Image.alpha_composite(out, hatch_layer)

    # Hand-inked crisp outer silhouette border (dilate - erode)
    outer = fg.filter(ImageFilter.MaxFilter(5))
    inner = fg.filter(ImageFilter.MinFilter(5))
    contour = ImageChops.subtract(outer, inner).filter(ImageFilter.GaussianBlur(0.5))
    contour_a = contour.point(lambda p: min(215, int(p * 1.15)))
    contour_layer = Image.new("RGBA", (w, h), (*ink_col, 255))
    contour_layer.putalpha(contour_a)
    out = Image.alpha_composite(out, contour_layer)

    # Optional curved dashed tier divider lines along exact cut seams (clipped inside fg)
    if args.cuts:
        cut_fracs = sorted(float(v.strip()) for v in args.cuts.split(",") if v.strip())
        if args.arches:
            arch_fracs = [float(v.strip()) for v in args.arches.split(",") if v.strip()]
        else:
            arch_fracs = [args.arch] * len(cut_fracs)

        seam_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        sdraw = ImageDraw.Draw(seam_layer)
        for yf, af in zip(cut_fracs, arch_fracs):
            x0, x1 = _find_band_x_span(src_alpha, yf)
            span = max(1.0, x1 - x0)
            # Draw dashed curve across the interior of the silhouette
            seg_count = 26
            for i in range(0, seg_count, 2):
                u0 = i / seg_count
                u1 = min(1.0, (i + 1.15) / seg_count)
                pts = []
                for k in range(5):
                    u = u0 + (u1 - u0) * (k / 4.0)
                    px = x0 + 12 + u * max(1.0, span - 24)
                    py = (yf + af * math.sin(math.pi * u)) * h
                    pts.append((px, py))
                sdraw.line(pts, fill=(*ink_col, 175), width=3)
        seam_layer.putalpha(ImageChops.multiply(seam_layer.getchannel("A"), inner))
        out = Image.alpha_composite(out, seam_layer)

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(out_path)
    print(json.dumps({"ok": True, "output": str(out_path), "size": [w, h]}, ensure_ascii=False))


def main() -> None:
    parser = argparse.ArgumentParser(description="Zero-dependency Pillow sticker preprocessor for laohu-motion.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_rim = sub.add_parser("rim", help="Add uniform warm-white die-cut paper sticker border.")
    p_rim.add_argument("--input", required=True)
    p_rim.add_argument("--output", required=True)
    p_rim.add_argument("--rim", type=int, default=14)
    p_rim.add_argument("--pad", type=int, default=10)
    p_rim.add_argument("--tol", type=int, default=24)
    p_rim.add_argument("--rim-color", default="#FCF9F2")
    p_rim.add_argument("--edge-color", default="#D8CBB4")
    p_rim.add_argument("--no-crop", action="store_true")
    p_rim.set_defaults(func=cmd_rim)

    p_slice = sub.add_parser("slice-tiers", help="Slice vertical multi-tier sticker along curved seams.")
    p_slice.add_argument("--input", required=True)
    p_slice.add_argument("--out-dir", required=True)
    p_slice.add_argument("--cuts", required=True, help="Comma-separated top-to-bottom y fractions")
    p_slice.add_argument("--arch", type=float, default=0.022, help="Default elliptical downward bow fraction")
    p_slice.add_argument("--arches", default="", help="Optional per-cut arch fractions matching --cuts")
    p_slice.add_argument("--overlap", type=float, default=1.5, help="Sub-pixel seam overlap to prevent hairline cracks")
    p_slice.add_argument("--shoulder-lift", type=float, default=0.055, help="Lift seam outside upper tier so wider lower tier keeps its top shoulder")
    p_slice.add_argument("--inset", type=float, default=14.0, help="Horizontal inset from upper-tier white rim to its colored cylinder edge")
    p_slice.add_argument("--rim", type=int, default=0, help="Optional extra paper rim around cut pieces")
    p_slice.add_argument("--rim-color", default="#FCF9F2")
    p_slice.set_defaults(func=cmd_slice_tiers)

    p_bp = sub.add_parser("blueprint", help="Extract hand-drawn sepia blueprint silhouette at exact pixel canvas.")
    p_bp.add_argument("--input", required=True)
    p_bp.add_argument("--output", required=True)
    p_bp.add_argument("--cuts", default="", help="Optional comma-separated y fractions for dashed tier dividers")
    p_bp.add_argument("--arch", type=float, default=0.022)
    p_bp.add_argument("--arches", default="")
    p_bp.add_argument("--fill-color", default="#EFE6D4")
    p_bp.add_argument("--fill-alpha", type=int, default=180)
    p_bp.add_argument("--ink-color", default="#8C775D")
    p_bp.set_defaults(func=cmd_blueprint)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
