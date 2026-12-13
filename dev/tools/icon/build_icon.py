# أيقونة البرنامج: صندوق كاش بزجاج سائل على خلفية خضرا (v326)
# التشغيل: python dev/tools/icon/build_icon.py <مجلد الإخراج>
# بيطلع: icon-192.png، icon-512.png، icon-maskable-512.png، favicon-64.png، launcher/PosByIyad.ico، icon-preview.png
# بيحتاج: pip install cairosvg pillow
import io, sys, os
import cairosvg
from PIL import Image, ImageFilter, ImageChops

S = 1024  # مقاس الرسم الأساسي


def svg(body, size=S):
    src = f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{body}</svg>'
    png = cairosvg.svg2png(bytestring=src.encode(), output_width=size, output_height=size)
    return Image.open(io.BytesIO(png)).convert('RGBA')


def alpha(im, k):
    a = im.getchannel('A').point(lambda v: int(v * k))
    im = im.copy(); im.putalpha(a); return im


def mask_of(shape_svg):
    return svg(f'<g fill="#fff">{shape_svg}</g>').getchannel('A')


def rrect(x0, y0, x1, y1, r):
    return f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="{r}"/>'


def trap(x0t, x1t, x0b, x1b, y0, y1, r):
    # شبه منحرف بزوايا مدوّرة (الجسم)
    return (f'<path d="M{x0t+r},{y0} L{x1t-r},{y0} Q{x1t},{y0} {x1t+r*0.18},{y0+r} '
            f'L{x1b-r*0.05},{y1-r} Q{x1b},{y1} {x1b-r},{y1} L{x0b+r},{y1} Q{x0b},{y1} {x0b+r*0.05},{y1-r} '
            f'L{x0t-r*0.18},{y0+r} Q{x0t},{y0} {x0t+r},{y0} Z"/>')


# ── شكل الصندوق ──
PAPER = '<path d="M424,320 L424,168 L446,150 L468,168 L490,150 L512,168 L534,150 L556,168 L578,150 L600,168 L600,320 Z"/>'
HEAD = rrect(286, 250, 738, 446, 60)
BODY = trap(262, 762, 206, 818, 466, 764, 52)
DRAWER = rrect(170, 786, 854, 912, 46)
GLASS = HEAD + BODY + DRAWER
KX, KY, KW, KH, GX, GY = 300, 512, 86, 50, 26, 24
KEYS = [(KX + c * (KW + GX), KY + r * (KH + GY)) for r in range(3) for c in range(4)]

# أرقام الشاشة (سبع خطوط)
SEG = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg'}


def digit(ch, x, y, w=40, h=74, t=10):
    out = []
    hs = h / 2
    seg = {
        'a': (x + t * 0.6, y, w - t * 1.2, t), 'g': (x + t * 0.6, y + hs - t / 2, w - t * 1.2, t), 'd': (x + t * 0.6, y + h - t, w - t * 1.2, t),
        'f': (x, y + t * 0.6, t, hs - t * 0.9), 'b': (x + w - t, y + t * 0.6, t, hs - t * 0.9),
        'e': (x, y + hs + t * 0.3, t, hs - t * 0.9), 'c': (x + w - t, y + hs + t * 0.3, t, hs - t * 0.9),
    }
    for s in SEG[ch]:
        a, b, c, d = seg[s]
        out.append(f'<rect x="{a:.1f}" y="{b:.1f}" width="{c:.1f}" height="{d:.1f}" rx="{t/2}"/>')
    return ''.join(out)


def screen_digits():
    x, y, out = 384, 308, []
    for ch in '25':
        out.append(digit(ch, x, y)); x += 56
    out.append(f'<rect x="{x-6}" y="{y+64}" width="11" height="10" rx="5"/>'); x += 20
    for ch in '00':
        out.append(digit(ch, x, y)); x += 56
    return ''.join(out)


def build(full_bleed=False, simple=False):
    # full_bleed = maskable: خلفية مربعة كاملة والرسمة جوّا المنطقة الآمنة
    # simple = للمقاسات الصغيرة (16–64): أزرار أكبر وأقل، وبدون أرقام وخطوط ورقة
    k = 0.80 if full_bleed else (1.08 if simple else 1.0)
    tr = f'translate({S/2*(1-k)},{S/2*(1-k)+ (6 if full_bleed else 0)}) scale({k})'
    bgshape = f'<rect width="{S}" height="{S}"/>' if full_bleed else rrect(0, 0, S, S, 232)
    clip = mask_of(bgshape)

    # 1) الخلفية: أخضر زمردي بتدرّج + بقع ضو (ليموني وفيروزي) ضبابية
    bg = svg(f'''<defs><linearGradient id="g" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#2fd884"/><stop offset=".55" stop-color="#12a05c"/><stop offset="1" stop-color="#05502f"/></linearGradient></defs>
      <rect width="{S}" height="{S}" fill="url(#g)"/>''')
    blobs = svg('''<circle cx="170" cy="150" r="250" fill="#d4f76a" opacity=".85"/>
      <circle cx="900" cy="880" r="300" fill="#0bc4b0" opacity=".7"/>
      <circle cx="930" cy="120" r="170" fill="#7cf0a8" opacity=".55"/>''').filter(ImageFilter.GaussianBlur(110))
    base = Image.alpha_composite(bg, blobs)

    # 2) ظل الصندوق
    sh = svg(f'<g transform="{tr}" fill="#022a17">{GLASS}</g>')
    sh = alpha(sh, 0.55).filter(ImageFilter.GaussianBlur(26))
    base.alpha_composite(sh, (0, 26))

    # 3) الزجاج: الخلفية من ورا مغبّشة وأفتح (frosted)، بعدين لمعة وحافة ضو
    gm = mask_of(f'<g transform="{tr}">{GLASS}</g>')
    frost = base.filter(ImageFilter.GaussianBlur(40))
    frost = Image.blend(frost, Image.new('RGBA', (S, S), (225, 255, 235, 255)), 0.22)
    frost.putalpha(gm)
    base = Image.alpha_composite(base, frost)

    if simple:
        kw, kh = 128, 72
        keys = [(306 + c * (kw + 30), 520 + r * (kh + 36)) for r in range(2) for c in range(3)]
    else:
        kw, kh, keys = KW, KH, KEYS
    glass = svg(f'''<defs>
      <linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
      <linearGradient id="r" x1="0" y1="0" x2=".6" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></linearGradient>
      <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#063f27"/><stop offset="1" stop-color="#022415"/></linearGradient>
      <linearGradient id="kk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
      <linearGradient id="ok" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e6ff8a"/><stop offset="1" stop-color="#a7dc2c"/></linearGradient>
      <linearGradient id="pp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3f3e9"/></linearGradient>
    </defs>
    <g transform="{tr}">
      <g fill="url(#f)" stroke="url(#r)" stroke-width="7">{GLASS}</g>
      <g fill="url(#pp)">{PAPER}</g>
      <g fill="#9cc9ad" opacity="{0 if simple else 1}"><rect x="458" y="196" width="108" height="9" rx="4.5"/><rect x="458" y="224" width="80" height="9" rx="4.5"/></g>
      {rrect(330, 290, 694, 406, 30).replace('/>', ' fill="url(#sc)" stroke="#ffffff" stroke-opacity=".5" stroke-width="4"/>')}
      <g fill="url(#kk)">{''.join(rrect(x, y, x + kw, y + kh, 18) for x, y in keys[:-1])}</g>
      {rrect(*keys[-1], keys[-1][0] + kw, keys[-1][1] + kh, 18).replace('/>', ' fill="url(#ok)"/>')}
      {rrect(432, 834, 592, 862, 14).replace('/>', ' fill="#0a5a35" fill-opacity=".55"/>')}
      <path d="M330,262 Q512,250 694,262" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="8" stroke-linecap="round"/>
      <path d="M300,480 Q512,470 724,480" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/>
      <path d="M210,800 Q512,792 814,800" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/>
    </g>''')
    base = Image.alpha_composite(base, glass)

    # 4) أرقام الشاشة بتوهّج ليموني
    dtxt = '<rect x="372" y="328" width="280" height="40" rx="20"/>' if simple else screen_digits()
    dg = svg(f'<g transform="{tr}" fill="#d6ff5c">{dtxt}</g>')
    base = Image.alpha_composite(base, alpha(dg, .9).filter(ImageFilter.GaussianBlur(9)))
    base = Image.alpha_composite(base, dg)

    # 5) لمعة زجاجية خفيفة على كل الأيقونة من فوق + حافة ضو للمربع
    top = svg(f'''<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="{S}" height="{S}" fill="url(#t)"/>''')
    base = Image.alpha_composite(base, top)
    if not full_bleed:
        rim = svg(f'''<defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient></defs>
          {rrect(5, 5, S-5, S-5, 228).replace('/>', ' fill="none" stroke="url(#e)" stroke-width="10"/>')}''')
        base = Image.alpha_composite(base, rim)

    base.putalpha(ImageChops.multiply(base.getchannel('A'), clip))
    return base


def small(im, n):
    return im.resize((n, n), Image.LANCZOS)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    icon, mask, tiny = build(), build(full_bleed=True), build(simple=True)
    small(icon, 512).save(os.path.join(out, 'icon-512.png'), optimize=True)
    small(icon, 192).save(os.path.join(out, 'icon-192.png'), optimize=True)
    small(mask, 512).save(os.path.join(out, 'icon-maskable-512.png'), optimize=True)
    small(tiny, 64).save(os.path.join(out, 'favicon-64.png'), optimize=True)
    os.makedirs(os.path.join(out, 'launcher'), exist_ok=True)
    ico = [small(icon, 256), small(icon, 128)] + [small(tiny, n) for n in (64, 48, 32, 24, 16)]
    ico[0].save(os.path.join(out, 'launcher', 'PosByIyad.ico'), sizes=[im.size for im in ico], append_images=ico[1:])
    # صورة معاينة: الأيقونة كبيرة + المقاسات الصغيرة على خلفية فاتحة وغامقة
    pv = Image.new('RGBA', (1400, 760), (244, 246, 245, 255))
    dark = Image.new('RGBA', (700, 220), (28, 30, 34, 255)); pv.paste(dark, (700, 540))
    pv.alpha_composite(small(icon, 500), (40, 30))
    pv.alpha_composite(small(mask, 300).resize((300, 300)), (600, 40))
    x = 40
    for n in (128, 64, 48, 32, 16):
        pv.alpha_composite(small(icon if n > 64 else tiny, n), (x, 600 - n // 2)); x += n + 30
    x = 740
    for n in (128, 64, 48, 32, 16):
        pv.alpha_composite(small(icon if n > 64 else tiny, n), (x, 650 - n // 2)); x += n + 30
    pv.convert('RGB').save(os.path.join(out, 'icon-preview.png'))
