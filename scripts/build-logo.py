# Cuts the crest in brand/crest-source.png into the v4 logo, favicon and icon files.
# Run by hand from the repo root (needs Pillow); the outputs are committed.
# It never writes logo-mark.png, logo-mark-dark.png or favicon-32.png, which other sites load.
from PIL import Image, ImageChops, ImageDraw

PINE, OAT, LEAF, BRASS, INK = "#0B5C40", "#F3F1EC", "#12805A", "#C2A05C", "#0E1512"
BAND = "#183A2F"

source = Image.open("brand/crest-source.png").convert("L")
alpha = source.point(lambda v: max(0, min(255, round((232 - v) * 255 / 172))))

crest = alpha.crop((60, 60, 964, 964))

# Small sizes keep only the initials and chevron; the full crest blurs below 48px.
inner = Image.new("L", alpha.size, 0)
ImageDraw.Draw(inner).polygon(
    [(374, 425), (650, 425), (650, 600), (634, 692), (512, 776), (390, 692), (374, 600)], fill=255
)
initials = ImageChops.multiply(alpha, inner).crop((337, 422, 687, 772))


def tint(mask, color, size):
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), color)
    out.putalpha(mask)
    return out


def tile(mask, size, scale, radius):
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(out).rounded_rectangle((0, 0, size - 1, size - 1), radius * size, fill=PINE)
    mark = tint(mask, OAT, round(size * scale))
    offset = (size - mark.width) // 2
    out.alpha_composite(mark, (offset, offset))
    return out


for name, color in [("pine", PINE), ("oat", OAT), ("leaf", LEAF), ("brass", BRASS), ("ink", INK)]:
    tint(crest, color, 512).save(f"public/logo-mark-{name}.png", optimize=True)

tile(initials, 32, 1.0, 0.18).save("public/favicon-32-v4.png")
tile(initials, 16, 1.0, 0.18).save("public/favicon-16.png")
tile(initials, 48, 1.0, 0.18).save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
tile(crest, 180, 0.9, 0).save("public/apple-touch-icon.png")
for size in (192, 512):
    tile(crest, size, 0.9, 0.18).save(f"public/icon-{size}.png")

card = Image.open("public/og-image.png").convert("RGBA")
ImageDraw.Draw(card).rectangle((70, 100, 500, 530), fill=BAND)
card.alpha_composite(tint(crest, OAT, 400), (80, 115))
card.convert("RGB").save("public/og-image.png", optimize=True)
