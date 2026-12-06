/* ===== كتلة 4 ===== */
if (typeof XLSX === 'undefined') {
  window.XLSX = (function () {
    const te = new TextEncoder(),
      td = new TextDecoder();
    const ex = s =>
      String(s)
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    const cn = i => {
      let s = '';
      i++;
      while (i > 0) {
        const m = (i - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        i = Math.floor((i - 1) / 26);
      }
      return s;
    };
    const ci = a => {
      let n = 0;
      for (const ch of a) {
        if (ch < 'A' || ch > 'Z') break;
        n = n * 26 + ch.charCodeAt(0) - 64;
      }
      return n - 1;
    };
    const T = (() => {
      const t = [];
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
      }
      return t;
    })();
    const crc = b => {
      let c = 0xffffffff;
      for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };
    function zip(files) {
      const parts = [],
        cd = [];
      let off = 0;
      for (const [name, txt] of files) {
        const nb = te.encode(name),
          d = te.encode(txt),
          c = crc(d);
        const h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true);
        h.setUint16(4, 20, true);
        h.setUint16(6, 0x0800, true);
        h.setUint16(8, 0, true);
        h.setUint16(10, 0, true);
        h.setUint16(12, 0x21, true);
        h.setUint32(14, c, true);
        h.setUint32(18, d.length, true);
        h.setUint32(22, d.length, true);
        h.setUint16(26, nb.length, true);
        h.setUint16(28, 0, true);
        parts.push(new Uint8Array(h.buffer), nb, d);
        const e = new DataView(new ArrayBuffer(46));
        e.setUint32(0, 0x02014b50, true);
        e.setUint16(4, 20, true);
        e.setUint16(6, 20, true);
        e.setUint16(8, 0x0800, true);
        e.setUint16(10, 0, true);
        e.setUint16(12, 0, true);
        e.setUint16(14, 0x21, true);
        e.setUint32(16, c, true);
        e.setUint32(20, d.length, true);
        e.setUint32(24, d.length, true);
        e.setUint16(28, nb.length, true);
        e.setUint32(42, off, true);
        cd.push(new Uint8Array(e.buffer), nb);
        off += 30 + nb.length + d.length;
      }
      let cs = 0;
      cd.forEach(x => (cs += x.length));
      const end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true);
      end.setUint16(8, files.length, true);
      end.setUint16(10, files.length, true);
      end.setUint32(12, cs, true);
      end.setUint32(16, off, true);
      const all = [...parts, ...cd, new Uint8Array(end.buffer)];
      let n = 0;
      all.forEach(x => (n += x.length));
      const out = new Uint8Array(n);
      let p = 0;
      all.forEach(x => {
        out.set(x, p);
        p += x.length;
      });
      return out;
    }
    async function unzip(buf) {
      const u = new Uint8Array(buf),
        dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
      let e = u.length - 22;
      while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
      if (e < 0) throw new Error('zip');
      const n = dv.getUint16(e + 10, true);
      let p = dv.getUint32(e + 16, true);
      const out = {};
      for (let i = 0; i < n; i++) {
        const m = dv.getUint16(p + 10, true),
          cs = dv.getUint32(p + 20, true),
          nl = dv.getUint16(p + 28, true),
          el = dv.getUint16(p + 30, true),
          cl = dv.getUint16(p + 32, true),
          lo = dv.getUint32(p + 42, true),
          name = td.decode(u.subarray(p + 46, p + 46 + nl));
        p += 46 + nl + el + cl;
        const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true),
          raw = u.subarray(ds, ds + cs);
        if (m === 0) out[name] = td.decode(raw);
        else if (m === 8) {
          const s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
          out[name] = td.decode(await new Response(s).arrayBuffer());
        }
      }
      return out;
    }
    const addr = (r, c) => cn(c) + (r + 1);
    const utils = {
      book_new: () => ({ SheetNames: [], Sheets: {} }),
      aoa_to_sheet: a => {
        const ws = {};
        let mr = 0,
          mc = 0;
        a.forEach((row, r) =>
          row.forEach((v, c) => {
            if (v === '' || v == null) return;
            ws[addr(r, c)] = typeof v == 'number' ? { t: 'n', v } : { t: 's', v: String(v) };
            mr = Math.max(mr, r);
            mc = Math.max(mc, c);
          })
        );
        ws['!ref'] = 'A1:' + addr(mr, mc);
        return ws;
      },
      book_append_sheet: (wb, ws, n) => {
        wb.SheetNames.push(n);
        wb.Sheets[n] = ws;
      },
      sheet_to_json: (ws, o) => {
        const df = o && o.defval !== undefined ? o.defval : '',
          rows = [];
        let mr = -1,
          mc = -1;
        const cells = [];
        for (const k in ws) {
          const m = /^([A-Z]+)(\d+)$/.exec(k);
          if (!m) continue;
          const c = ci(m[1]),
            r = +m[2] - 1,
            v = ws[k].v;
          cells.push([r, c, v]);
          if (v !== undefined && v !== '') {
            mr = Math.max(mr, r);
            mc = Math.max(mc, c);
          }
        }
        for (let r = 0; r <= mr; r++) rows.push(new Array(mc + 1).fill(df));
        cells.forEach(([r, c, v]) => {
          if (r <= mr && c <= mc && v !== undefined) rows[r][c] = v;
        });
        return rows;
      }
    };
    function sheetXml(ws) {
      const rows = {};
      for (const k in ws) {
        const m = /^([A-Z]+)(\d+)$/.exec(k);
        if (!m) continue;
        (rows[m[2]] = rows[m[2]] || []).push([ci(m[1]), k, ws[k]]);
      }
      let x =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>';
      const cols = ws['!cols'];
      if (cols)
        x +=
          '<cols>' +
          cols
            .map(
              (c, i) =>
                '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (c.wch || 10) + '" customWidth="1"/>'
            )
            .join('') +
          '</cols>';
      x += '<sheetData>';
      Object.keys(rows)
        .map(Number)
        .sort((a, b) => a - b)
        .forEach(r => {
          x += '<row r="' + r + '">';
          rows[r]
            .sort((a, b) => a[0] - b[0])
            .forEach(([, k, c]) => {
              if (c.f) x += '<c r="' + k + '" t="str"><f>' + ex(c.f) + '</f><v></v></c>';
              else if (c.t == 'n' && typeof c.v == 'number') x += '<c r="' + k + '"><v>' + c.v + '</v></c>';
              else x += '<c r="' + k + '" t="inlineStr"><is><t xml:space="preserve">' + ex(c.v) + '</t></is></c>';
            });
          x += '</row>';
        });
      return x + '</sheetData></worksheet>';
    }
    function write(wb) {
      const n = wb.SheetNames.length,
        f = [];
      f.push([
        '[Content_Types].xml',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
          wb.SheetNames.map(
            (_, i) =>
              '<Override PartName="/xl/worksheets/sheet' +
              (i + 1) +
              '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
          ).join('') +
          '</Types>'
      ]);
      f.push([
        '_rels/.rels',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
      ]);
      f.push([
        'xl/workbook.xml',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
          wb.SheetNames.map(
            (s, i) => '<sheet name="' + ex(s) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'
          ).join('') +
          '</sheets></workbook>'
      ]);
      f.push([
        'xl/_rels/workbook.xml.rels',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          wb.SheetNames.map(
            (_, i) =>
              '<Relationship Id="rId' +
              (i + 1) +
              '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' +
              (i + 1) +
              '.xml"/>'
          ).join('') +
          '</Relationships>'
      ]);
      wb.SheetNames.forEach((s, i) => f.push(['xl/worksheets/sheet' + (i + 1) + '.xml', sheetXml(wb.Sheets[s])]));
      return zip(f);
    }
    async function read(buf) {
      const z = await unzip(buf),
        P = s => new DOMParser().parseFromString(s, 'application/xml'),
        L = (d, n) => Array.from(d.getElementsByTagNameNS('*', n));
      const ss = z['xl/sharedStrings.xml']
        ? L(P(z['xl/sharedStrings.xml']), 'si').map(si =>
            L(si, 't')
              .filter(t => t.parentNode.localName != 'rPh')
              .map(t => t.textContent)
              .join('')
          )
        : [];
      const rel = {};
      L(P(z['xl/_rels/workbook.xml.rels']), 'Relationship').forEach(
        r => (rel[r.getAttribute('Id')] = r.getAttribute('Target'))
      );
      const wb = { SheetNames: [], Sheets: {} };
      for (const s of L(P(z['xl/workbook.xml']), 'sheet')) {
        const name = s.getAttribute('name'),
          rid =
            s.getAttribute('r:id') ||
            s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
        let t = rel[rid];
        if (!t) continue;
        t = t[0] == '/' ? t.slice(1) : 'xl/' + t;
        if (!z[t]) continue;
        const ws = {};
        let mr = 0,
          mc = 0;
        for (const c of L(P(z[t]), 'c')) {
          const r = c.getAttribute('r'),
            ty = c.getAttribute('t'),
            v = c.getElementsByTagNameNS('*', 'v')[0];
          let val;
          if (ty == 'inlineStr')
            val = L(c, 't')
              .map(x => x.textContent)
              .join('');
          else if (ty == 's') val = v ? ss[+v.textContent] : undefined;
          else if (ty == 'str') val = v ? v.textContent : undefined;
          else if (ty == 'b') val = v ? v.textContent == '1' : undefined;
          else if (ty == 'e') val = undefined;
          else val = v && v.textContent !== '' ? +v.textContent : undefined;
          if (val === undefined) continue;
          ws[r] = { t: typeof val == 'number' ? 'n' : 's', v: val };
          const m = /^([A-Z]+)(\d+)$/.exec(r);
          mr = Math.max(mr, +m[2] - 1);
          mc = Math.max(mc, ci(m[1]));
        }
        ws['!ref'] = 'A1:' + addr(mr, mc);
        wb.SheetNames.push(name);
        wb.Sheets[name] = ws;
      }
      return wb;
    }
    return { utils, write, read, mini: true };
  })();
}
