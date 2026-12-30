#!/usr/bin/env python3
"""
可选升级脚本：当你把自定义或 AI 精绘图（即梦 / MJ / Nano Banana）放入 assets-pack/raw/ 后，
运行本脚本即可自动按微信规范智能居中裁切、体积压缩，并同步替换 web/public/assets/。

支持识别的文件（均可选，放了哪个就更新哪个）：
  assets-pack/raw/cover.(png|jpg|webp)      -> 01-红包封面主图_957x1278.jpg + web/public/assets/red-packet-cover.jpg
  assets-pack/raw/wallpaper.(png|jpg|webp)  -> 04-微信状态图与锁屏壁纸_1080x1920.png + web/public/assets/status-wallpaper.jpg
  assets-pack/raw/sticker-gongxi.(png|gif)  -> 替换对应表情素材
  assets-pack/raw/sticker-baofu.(png|gif)
  assets-pack/raw/sticker-yanhua.(png|gif)
  assets-pack/raw/sticker-lanbao.(png|gif)
"""

import io
import shutil
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets-pack" / "raw"
ASSETS_DIR = ROOT / "assets-pack"
WEB_ASSETS_DIR = ROOT / "web" / "public" / "assets"


def find_raw(stem: str, exts=(".png", ".jpg", ".jpeg", ".webp", ".gif")):
    for ext in exts:
        p = RAW_DIR / f"{stem}{ext}"
        if p.exists():
            return p
    return None


def fit_cover(im: Image.Image, target_size: tuple[int, int]) -> Image.Image:
    return ImageOps.fit(im.convert("RGB"), target_size, method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))


def save_jpg_under(im: Image.Image, dst: Path, max_bytes: int = 460 * 1024):
    rgb = im.convert("RGB")
    for q in (94, 90, 86, 82, 78, 72):
        buf = io.BytesIO()
        rgb.save(buf, format="JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() <= max_bytes or q == 72:
            dst.write_bytes(buf.getvalue())
            return buf.tell(), q


def main():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    WEB_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    updated = 0

    cover = find_raw("cover", (".png", ".jpg", ".jpeg", ".webp"))
    if cover:
        im = fit_cover(Image.open(cover), (957, 1278))
        im.save(ASSETS_DIR / "01-红包封面主图_高清原图.png")
        sz, q = save_jpg_under(im, ASSETS_DIR / "01-红包封面主图_957x1278.jpg", 460 * 1024)
        shutil.copy2(ASSETS_DIR / "01-红包封面主图_957x1278.jpg", WEB_ASSETS_DIR / "red-packet-cover.jpg")
        print(f"[OK] 更新红包封面: {cover.name} -> 957x1278 ({sz/1024:.1f} KB, q={q})")
        updated += 1

    wall = find_raw("wallpaper", (".png", ".jpg", ".jpeg", ".webp"))
    if wall:
        im = fit_cover(Image.open(wall), (1080, 1920))
        im.save(ASSETS_DIR / "04-微信状态图与锁屏壁纸_1080x1920.png")
        sz, q = save_jpg_under(im, WEB_ASSETS_DIR / "status-wallpaper.jpg", 420 * 1024)
        print(f"[OK] 更新状态图壁纸: {wall.name} -> 1080x1920 (web {sz/1024:.1f} KB, q={q})")
        updated += 1

    stickers = {
        "gongxi": "01-拱手拜年_喜气洋洋",
        "baofu": "02-招财元宝_羊年暴富",
        "yanhua": "03-烟花灯笼_岁岁平安",
        "lanbao": "04-蓝包拆礼_拆开好运",
    }
    for key, cn in stickers.items():
        p = find_raw(f"sticker-{key}")
        if not p:
            continue
        if p.suffix.lower() == ".gif":
            shutil.copy2(p, ASSETS_DIR / "stickers" / f"{cn}.gif")
            shutil.copy2(p, WEB_ASSETS_DIR / f"sticker-{key}.gif")
            print(f"[OK] 更新动图表情: {p.name}")
        else:
            im = ImageOps.fit(Image.open(p).convert("RGBA"), (480, 480), method=Image.Resampling.LANCZOS)
            im.save(ASSETS_DIR / "stickers" / "png" / f"{cn}_透明.png")
            im.save(WEB_ASSETS_DIR / f"sticker-{key}.png")
            print(f"[OK] 更新静态贴纸: {p.name}")
        updated += 1

    if updated == 0:
        print(f"未在 {RAW_DIR} 检测到自定义原图。可将 cover.png / wallpaper.png 等放入后重新运行。")
    else:
        print(f"完成！共更新并同步了 {updated} 项素材到 assets-pack/ 与 web/public/assets/。")


if __name__ == "__main__":
    main()
