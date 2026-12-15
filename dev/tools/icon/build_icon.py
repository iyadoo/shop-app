# أيقونة البرنامج: فاتورة زجاجية عليها حرف S كبير (usesellio) على خلفية سكني (v350، اختيار إياد 15/12/2026)
# التشغيل: python dev/tools/icon/build_icon.py <مجلد الإخراج>
# بيطلع: icon-192.png، icon-512.png، icon-maskable-512.png، favicon-64.png، launcher/PosByIyad.ico، icon-preview.png
# بيحتاج: Playwright (Chromium، نفس أداة الاختبارات) + Pillow. حرف S محفوظ كمسار (من خط Inter ExtraBold) فما بيحتاج خطوط.
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

S = 1024  # مقاس الرسم الأساسي

# حرف S من Inter ExtraBold (وحدات الخط 2048، المحور y لفوق) — الحدود x 72..1280، y −20..1510
SPATH = (
    'M691 -20C1060 -20 1280 149 1280 432C1280 670 1113 814 825 877L696 907C563 937 476 981 476 1073C476 1156 549 1217 690 1217'
    'C832 1217 911 1154 921 1046H1260C1256 1322 1036 1510 691 1510C353 1510 111 1325 111 1049C111 825 267 696 524 637L682 600'
    'C845 563 923 518 923 433C923 338 833 273 687 273C526 273 416 343 408 477H72C78 159 309 -20 691 -20Z'
)


def s_glyph(cx, cy, h):
    k = h / 1530
    return f'<path transform="translate({cx - 676 * k:.2f},{cy + 745 * k:.2f}) scale({k:.5f},{-k:.5f})" d="{SPATH}"/>'


def receipt(x0, x1, y0, y1, r, teeth):
    # فاتورة: زوايا فوق مدوّرة، وتحت أسنان مسنّنة
    w = (x1 - x0) / teeth
    d = f'M{x0},{y0 + r} Q{x0},{y0} {x0 + r},{y0} L{x1 - r},{y0} Q{x1},{y0} {x1},{y0 + r} L{x1},{y1}'
    for i in range(teeth):
        xa = x1 - w * i
        d += f' L{xa - w / 2:.1f},{y1 - w * 0.7:.1f} L{xa - w:.1f},{y1}'
    return f'<path d="{d} Z"/>'


def design(full_bleed=False, simple=False):
    # full_bleed = maskable: خلفية مربعة كاملة والرسمة جوّا المنطقة الآمنة
    # simple = للمقاسات الصغيرة (16–64): فاتورة وحرف أكبر، وبدون الخط العلوي
    k = 0.80 if full_bleed else (1.14 if simple else 1.0)
    tr = f'translate({S / 2 * (1 - k):.1f},{S / 2 * (1 - k):.1f}) scale({k})'
    bgshape = f'<rect width="{S}" height="{S}"/>' if full_bleed else f'<rect width="{S}" height="{S}" rx="232"/>'
    R = receipt(290, 734, 190, 830, 56, 8)
    head = '' if simple else '<rect x="354" y="258" width="160" height="26" rx="13" fill="#c8e65a"/>'
    glyph = s_glyph(512, 566 if not simple else 548, 390 if not simple else 430)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">
<defs>
  <clipPath id="ic">{bgshape}</clipPath>
  <clipPath id="rc"><g transform="{tr}">{R}</g></clipPath>
  <linearGradient id="bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#46525a"/><stop offset=".55" stop-color="#2b3439"/><stop offset="1" stop-color="#171c20"/></linearGradient>
  <filter id="b90" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
  <filter id="b40" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="40"/></filter>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
  <filter id="gs" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".40"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".10"/></linearGradient>
  <linearGradient id="gr" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
  <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4ecd2"/></linearGradient>
  <linearGradient id="tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".20"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>
  <g id="scene">
    <rect width="{S}" height="{S}" fill="url(#bg)"/>
    <g filter="url(#b90)"><circle cx="830" cy="190" r="250" fill="#c8e65a" opacity=".85"/><circle cx="170" cy="890" r="290" fill="#3fd0a0" opacity=".55"/><circle cx="130" cy="140" r="150" fill="#8fb4c4" opacity=".35"/></g>
  </g>
</defs>
<g clip-path="url(#ic)">
  <use href="#scene"/>
  <g transform="translate(0,26)" opacity=".55" filter="url(#sh)"><g transform="{tr}" fill="#05080a">{R}</g></g>
  <g clip-path="url(#rc)"><use href="#scene" filter="url(#b40)"/><rect width="{S}" height="{S}" fill="#eef6e6" opacity=".14"/></g>
  <g transform="{tr}">
    <g fill="url(#gf)" stroke="url(#gr)" stroke-width="7" stroke-linejoin="round">{R}</g>
    <path d="M350,208 Q512,200 674,208" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="8" stroke-linecap="round"/>
    {head}
    <g fill="#05080a" opacity=".35" filter="url(#gs)" transform="translate(0,14)">{glyph}</g>
    <g fill="url(#gS)">{glyph}</g>
  </g>
  <rect width="{S}" height="{S}" fill="url(#tp)"/>
  {'' if full_bleed else f'<rect x="5" y="5" width="{S - 10}" height="{S - 10}" rx="228" fill="none" stroke="url(#rim)" stroke-width="10"/>'}
</g></svg>'''


def render(pg, svg):
    pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
    return Image.open(io.BytesIO(pg.locator('svg').screenshot(omit_background=True))).convert('RGBA')


def small(im, n):
    return im.resize((n, n), Image.LANCZOS)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': S, 'height': S})
        icon, mask, tiny = render(pg, design()), render(pg, design(full_bleed=True)), render(pg, design(simple=True))
        b.close()
    small(icon, 512).save(os.path.join(out, 'icon-512.png'))
    small(icon, 192).save(os.path.join(out, 'icon-192.png'))
    small(mask, 512).save(os.path.join(out, 'icon-maskable-512.png'))
    small(tiny, 64).save(os.path.join(out, 'favicon-64.png'))
    os.makedirs(os.path.join(out, 'launcher'), exist_ok=True)
    ico = [small(icon, 256), small(icon, 128)] + [small(tiny, n) for n in (64, 48, 32, 24, 16)]
    ico[0].save(os.path.join(out, 'launcher', 'PosByIyad.ico'), sizes=[im.size for im in ico], append_images=ico[1:])
    # صورة معاينة: الأيقونة كبيرة + المقاسات الصغيرة على خلفية فاتحة وغامقة
    pv = Image.new('RGBA', (1400, 760), (244, 246, 245, 255))
    pv.paste(Image.new('RGBA', (700, 220), (28, 30, 34, 255)), (700, 540))
    pv.alpha_composite(small(icon, 500), (40, 30))
    pv.alpha_composite(small(mask, 300), (600, 40))
    for x0, y0 in ((40, 600), (740, 650)):
        x = x0
        for n in (128, 64, 48, 32, 16):
            pv.alpha_composite(small(icon if n > 64 else tiny, n), (x, y0 - n // 2))
            x += n + 30
    pv.convert('RGB').save(os.path.join(out, 'icon-preview.png'))
