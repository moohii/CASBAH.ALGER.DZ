"""Generate the portfolio's brand assets (icons and social card) locally."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets"
FONTS = OUT / "fonts"

GREEN_950 = (5, 37, 29)
GREEN_900 = (8, 53, 42)
GREEN_800 = (15, 74, 57)
GOLD = (184, 148, 85)
GOLD_LIGHT = (216, 191, 141)
WHITE = (255, 253, 249)


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def draw_monogram(draw, cx, cy, radius, scale=1.0):
    draw.ellipse(
        [cx - radius, cy - radius, cx + radius, cy + radius],
        outline=GOLD,
        width=max(2, int(radius * 0.035)),
    )
    inner = radius * 0.9
    draw.ellipse(
        [cx - inner, cy - inner, cx + inner, cy + inner],
        outline=GOLD_LIGHT,
        width=max(1, int(radius * 0.012)),
    )
    letter = font("CormorantGaramond.ttf", int(radius * 1.28 * scale))
    bbox = draw.textbbox((0, 0), "Y", font=letter)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(
        (cx - w / 2 - bbox[0], cy - h / 2 - bbox[1] - radius * 0.04),
        "Y",
        font=letter,
        fill=GOLD_LIGHT,
    )


def make_icon(size, filename, padding_ratio=0.0):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    inset = int(size * padding_ratio)
    draw.rounded_rectangle(
        [inset, inset, size - inset, size - inset],
        radius=int(size * 0.5) if padding_ratio == 0 else int(size * 0.22),
        fill=GREEN_900,
    )
    cx = cy = size / 2
    draw_monogram(draw, cx, cy, size * 0.36)
    img.save(OUT / filename, optimize=True)
    print("wrote", OUT / filename)


def make_og_image():
    width, height = 1200, 630
    img = Image.new("RGB", (width, height), GREEN_950)
    draw = ImageDraw.Draw(img)

    # Soft layered background shapes.
    draw.ellipse([width - 430, -180, width + 190, 440], fill=GREEN_900)
    draw.ellipse([width - 380, -130, width + 140, 390], outline=(24, 92, 71), width=2)
    draw.ellipse([-260, height - 300, 260, height + 220], fill=GREEN_900)

    # Gold rule and eyebrow.
    draw.rectangle([72, 92, 150, 94], fill=GOLD)
    eyebrow = font("Manrope.ttf", 21)
    draw.text((170, 80), "PROFESSIONAL PORTFOLIO  ·  IRELAND", font=eyebrow, fill=GOLD_LIGHT)

    # Name.
    name_font = font("CormorantGaramond.ttf", 132)
    draw.text((70, 150), "Youcef", font=name_font, fill=WHITE)

    # Headline.
    head_font = font("CormorantGaramond-Italic.ttf", 58)
    draw.text((74, 300), "Algerian professional,", font=head_font, fill=GOLD_LIGHT)
    draw.text((74, 366), "building a career in Ireland.", font=head_font, fill=GOLD_LIGHT)

    # Languages and note.
    meta = font("Manrope.ttf", 22)
    draw.text((76, height - 130), "ARABIC   ·   FRENCH   ·   ENGLISH", font=meta, fill=(180, 205, 192))
    note = font("Manrope.ttf", 19)
    draw.text(
        (76, height - 92),
        "Career development  ·  Employment  ·  Positive contribution",
        font=note,
        fill=(140, 168, 153),
    )

    # Monogram seal on the right.
    draw_monogram(draw, width - 250, height / 2 - 10, 170)

    img.save(OUT / "og-image.png", optimize=True)
    print("wrote", OUT / "og-image.png")


def make_favicon():
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="32" fill="#08352a"/>
  <circle cx="32" cy="32" r="25" fill="none" stroke="#b89455" stroke-width="1.6"/>
  <circle cx="32" cy="32" r="22" fill="none" stroke="#d8bf8d" stroke-opacity=".5" stroke-width=".7"/>
  <text x="32" y="44" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="36" fill="#d8bf8d">Y</text>
</svg>
"""
    (OUT / "favicon.svg").write_text(svg, encoding="utf-8")
    print("wrote", OUT / "favicon.svg")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    make_favicon()
    make_icon(512, "icon-512.png")
    make_icon(192, "icon-192.png")
    make_icon(180, "apple-touch-icon.png", padding_ratio=0.0)
    make_og_image()
