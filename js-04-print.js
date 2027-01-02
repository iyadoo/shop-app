/* ════════════════════════════════════════════════════════════
   js-04-print.js — الطباعة والباركود
   طباعة الفاتورة (rcHtml) والباركود، وقارئ الباركود بالكاميرا.
   ════════════════════════════════════════════════════════════ */


/* ── الطباعة والباركود ── */
const C128 = (
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 ' +
  '122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 ' +
  '321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 ' +
  '211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 ' +
  '213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 ' +
  '121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 ' +
  '241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 ' +
  '412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 ' +
  '211214 211232 2331112'
).split(' ');
const bar128 = t => {
  const v = [104];
  for (const ch of t) v.push(ch.charCodeAt(0) - 32);
  let sum = 104;
  for (let i = 1; i < v.length; i++) sum += i * v[i];
  v.push(sum % 103, 106);
  let x = 10,
    r = '';
  for (const c of v) {
    const p = C128[c];
    for (let k = 0; k < p.length; k++) {
      const w = +p[k];
      if (k % 2 == 0) r += `<rect x="${x}" y="0" width="${w}" height="40"/>`;
      x += w;
    }
  }
  x += 10;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x} 40" preserveAspectRatio="none" style="width:75%;height:60px;display:block;margin:12px auto;shape-rendering:crispEdges" fill="#000">${r}` +
    `</svg>`
  );
};
const Mn = x => (+x || 0).toLocaleString('en', { minimumFractionDigits: CD, maximumFractionDigits: CD }),
  M = x => '\u2066' + Mn(x) + '\u00a0' + CUR + '\u2069',
  rcDate = ts => {
    const d = new Date(ts),
      p = x => String(x).padStart(2, '0');
    return (
      p(d.getDate()) +
      '/' +
      p(d.getMonth() + 1) +
      '/' +
      d.getFullYear() +
      '  ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    );
  },
  PEN = { cash: 'Cash', visa: 'Visa', click: 'CliQ', debt: 'Debt', vch: 'Store credit' };
const rcHtml = o => {
  const R = 'text-align:right;direction:ltr;white-space:nowrap',
    ln = '<div style="border-top:1.5px solid #000;margin:7px 0"></div>',
    co = UI().co || '',
    pr = Object.entries(pm(o)).filter(v => v[1]),
    cell = 'padding:4px 0;vertical-align:top',
    /* v269: الأسطر بتنطبع بسعرها قبل الخصم (p0)، فالخصم = مجموعها − الإجمالي (كان ما يطلع لأنه الخصم داخل أسعار الأسطر) */
    sub = Math.round(o.lines.reduce((s, l) => s + (l.p0 || l.p) * l.q, 0) * CP) / CP,
    dsc = Math.round((sub - o.total) * CP) / CP;
  return (
    `<div style="font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:12px;color:#000;padding:4px 2px">
${co ? `<div style="text-align:center;font-size:${co.length > 14 ? 22 : 32}px;font-weight:bold;letter-spacing:1px;line-height:1.15">${e(co)}</div>` : ''}` +
    `${o.ret ? '<div style="text-align:center;font-size:12px;font-weight:bold;margin-top:2px;font-family:Arial,sans-serif">' + (o.vc ? 'STORE CREDIT' : 'RETURN') + '</div>' : ''}
<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:11.5px">` +
    `<tr><td style="text-align:left"><span dir=ltr>Invoice No: <b>${o.no}</b></span></td><td style="${R}">${rcDate(o.ts)}` +
    `</td></tr>${vcCust(o, R)}</table>${ln}
<table style="width:100%;border-collapse:collapse;font-size:12px">` +
    `<tr style="font-weight:bold;font-size:11.5px"><td style="padding:0 0 4px;border-bottom:1px solid #000;width:46%">Item</td>` +
    `<td style="padding:0 0 4px;border-bottom:1px solid #000;text-align:center">Qty</td><td style="padding:0 0 4px;border-bottom:1px solid #000;${R}">Price</td>` +
    `<td style="padding:0 0 4px;border-bottom:1px solid #000;${R}">Total</td></tr>${o.lines
      .map(
        l =>
          `<tr><td dir=auto style="${cell};text-align:left">${e(l.n)}</td><td style="${cell};text-align:center">${N(l.q)}` +
          `</td><td style="${cell};${R}">${Mn(l.p0 || l.p)}</td><td style="${cell};${R}">${Mn((l.p0 || l.p) * l.q)}</td>` +
          `</tr>`
      )
      .join('')}</table>${ln}
<table style="width:100%;border-collapse:collapse;font-size:12px">${
      dsc > 0
        ? `<tr><td style="padding:2px 0">Sub Total</td><td style="${R}">${Mn(sub)}</td></tr>` +
          `<tr><td style="padding:2px 0">Discount</td><td style="${R}">-${Mn(dsc)}</td></tr>`
        : ''
    }` +
    `<tr><td style="padding:3px 0;font-size:15px;font-weight:bold">${o.vc ? 'Credit Amount' : o.ret ? 'Return Total' : 'Grand Total'}</td>` +
    `<td style="${R};font-size:15px;font-weight:bold">${M(o.total)}</td></tr><tr><td style="padding:3px 0">Payment</td>` +
    `<td style="text-align:right;white-space:nowrap">${pr.length ? (pr.length == 1 ? PEN[pr[0][0]] || pr[0][0] : pr.map(([k, v]) => (PEN[k] || k) + ' ' + Mn(v)).join(' + ')) : '—'}</td>` +
    `</tr>${vcLeft(o, R)}</table>${vcBar(o)}${ln}
<div style="text-align:center;margin-top:6px;font-family:Arial,sans-serif;font-size:14px;direction:ltr">Thank you for your visit</div>
<div style="text-align:center;margin-top:4px;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;direction:ltr;letter-spacing:1px">0775785896</div>` +
    `<div style="text-align:center;margin-top:4px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;letter-spacing:2px;direction:ltr">Tabarbour</div>` +
    `</div>`
  );
};
function winPrint() {
  window.print();
}
function printInv(o) {
  if (window.LOCAL) return saveInv(o);
  $('#rc').innerHTML = rcHtml(o);
  I18N.now();
  try {
    winPrint();
  } catch (x) {
    toast('استخدم زر "ملف للطباعة"');
  }
}

/* ── قارئ الباركود بالكاميرا ── */
const scLoadZX = () =>
  window.ZXing
    ? Promise.resolve()
    : window.LOCAL
      ? libLoad(['/zxing.js'], null, () => window.ZXing)
      : libLoad(
          ['lib/zxing.min.js', 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'],
          'sha384-BzBxP10ZE72aitqj5UMmUsbKFliP/DZqA8Wq+BNNhlIJDGoEd1tpkMYXOg9+n6sB',
          () => window.ZXing
        );
function zxDec(cv) {
  const Z = window.ZXing;
  if (!Z) return null;
  try {
    if (!window.__zr) {
      const h = new Map();
      h.set(Z.DecodeHintType.POSSIBLE_FORMATS, [
        Z.BarcodeFormat.CODE_128,
        Z.BarcodeFormat.EAN_13,
        Z.BarcodeFormat.EAN_8,
        Z.BarcodeFormat.UPC_A,
        Z.BarcodeFormat.CODE_39,
        Z.BarcodeFormat.QR_CODE
      ]);
      h.set(Z.DecodeHintType.TRY_HARDER, true);
      window.__zr = new Z.MultiFormatReader();
      window.__zr.setHints(h);
    }
    return window.__zr
      .decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))))
      .getText();
  } catch (x) {
    return null;
  }
}
async function scDecode(cv) {
  if (window.BarcodeDetector) {
    try {
      if (!window.__bd) {
        try {
          window.__bd = new BarcodeDetector({
            formats: ['code_128', 'ean_13', 'ean_8', 'upc_a', 'code_39', 'qr_code']
          });
        } catch (x) {
          window.__bd = new BarcodeDetector();
        }
      }
      const r = await window.__bd.detect(cv);
      if (r && r[0] && r[0].rawValue) return r[0].rawValue;
    } catch (x) {}
  }
  return zxDec(cv);
}
