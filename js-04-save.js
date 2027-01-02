/* ════════════════════════════════════════════════════════════
   js-04-save.js — الحفظ
   كل تعديل على البيانات بيمر من put و del. هون كمان: تقريب المبالغ، سجل التدقيق،
   والنسخة الاحتياطية على الكمبيوتر.
   ════════════════════════════════════════════════════════════ */

/* ── تقريب المبالغ لـ3 خانات وسجل التدقيق ── */
/* v226: تقريب المبالغ لـ3 خانات + فحص تطابق الفاتورة */
const rnd3 = x => {
  const n = +x;
  return isFinite(n) ? Math.round(n * 1000) / 1000 : 0;
};
const fixInvMoney = o => {
  if (!o || typeof o != 'object' || !Array.isArray(o.lines)) return o;
  const n = { ...o };
  n.lines = o.lines.map(l =>
    l && typeof l == 'object'
      ? { ...l, ...(l.p != null ? { p: rnd3(l.p) } : {}), ...(l.c != null ? { c: rnd3(l.c) } : {}) }
      : l
  );
  if (n.total != null) n.total = rnd3(n.total);
  if (n.disc != null) n.disc = rnd3(n.disc);
  if (n.pay && typeof n.pay == 'object') {
    const p = {};
    for (const k in n.pay) p[k] = typeof n.pay[k] == 'number' ? rnd3(n.pay[k]) : n.pay[k];
    n.pay = p;
  }
  if (!n.void && n.lines.length && n.total != null) {
    const sum = rnd3(n.lines.reduce((a, l) => a + (+l.q || 0) * (+l.p || 0), 0)),
      want = rnd3(sum - (+n.disc || 0));
    if (Math.abs(want - n.total) > 0.0005) {
      const d = rnd3(sum - n.total);
      console.warn('inv mismatch', n.no, { sum, disc: n.disc, total: n.total });
      n.disc = d;
      n.adj = 1;
      if (!V.quiet) toast('⚠ صُحِّح خصم الفاتورة ' + (n.no || '') + ' ليطابق الإجمالي (' + M(n.total) + ')');
    }
    if (n.pay) {
      const ps = rnd3(Object.values(n.pay).reduce((a, v) => a + (typeof v == 'number' ? v : 0), 0));
      if (Math.abs(ps - n.total) > 0.0005 && !V.quiet)
        toast('⚠ مجموع طرق الدفع (' + M(ps) + ') غير مطابق لإجمالي الفاتورة (' + M(n.total) + ')');
    }
  }
  return n;
};
const fixPurMoney = o => {
  if (!o || typeof o != 'object') return o;
  const n = { ...o };
  if (Array.isArray(o.lines))
    n.lines = o.lines.map(l => (l && typeof l == 'object' && l.p != null ? { ...l, p: rnd3(l.p) } : l));
  for (const k of ['total', 'disc', 'paid']) if (typeof n[k] == 'number') n[k] = rnd3(n[k]);
  return n;
};
const fixMoney = (c, o) => {
  if (c == 'invs') return fixInvMoney(o);
  if (c == 'purchases') return fixPurMoney(o);
  if ((c == 'expenses' || c == 'vch') && o && typeof o.amt == 'number') return { ...o, amt: rnd3(o.amt) };
  if (c == 'items' && o && typeof o == 'object') {
    const n = { ...o };
    for (const k of ['price', 'cost', 'lpc']) if (typeof n[k] == 'number') n[k] = rnd3(n[k]);
    return n;
  }
  return o;
};
/* v228: سجل التدقيق + منع البيع تحت الصفر (auditLog بـ js-19) */
function auditPut(c, id, o) {
  if (c == 'meta' && (id == 'dlog' || id == 'pdlog') && o && Array.isArray(o.list) && o.list[0]) {
    const prev = ((D.meta[id] || {}).list || [])[0];
    const e0 = o.list[0];
    if (!prev || prev.at !== e0.at)
      auditLog(
        id == 'dlog'
          ? e0.void
            ? 'inv_void'
            : e0.full
              ? 'inv_delete'
              : 'inv_delete'
          : e0.edit
            ? 'pur_edit'
            : 'pur_delete',
        { ref: e0.id, before: e0.inv || e0.before || e0.pur || null }
      );
  } else if (c == 'invs' && D.invs && D.invs[id] && o) {
    const b = D.invs[id];
    if (
      !b.void &&
      !o.void &&
      (b.total !== o.total ||
        JSON.stringify(b.lines) !== JSON.stringify(o.lines) ||
        JSON.stringify(b.pay) !== JSON.stringify(o.pay))
    )
      auditLog('inv_edit', {
        ref: id,
        no: b.no,
        before: { total: b.total, lines: b.lines, pay: b.pay, disc: b.disc || 0 },
        after: { total: o.total, lines: o.lines, pay: o.pay, disc: o.disc || 0 }
      });
  } else if (c == 'items' && D.items && D.items[id] && o) {
    const b = D.items[id];
    const ch = {};
    if (!V.quiet) for (const k of ['price', 'cost', 'name', 'code']) if (b[k] !== o[k]) ch[k] = [b[k], o[k]];
    if (Object.keys(ch).length) auditLog('item_edit', { ref: id, name: b.name, ch });
  } else if (
    c == 'shifts' &&
    D.shifts &&
    D.shifts[id] &&
    o &&
    D.shifts[id].close &&
    o.close &&
    D.shifts[id].close !== o.close
  )
    auditLog('shift_reclose', { ref: id });
}

/* ── الحفظ: put و del (كل تعديل على البيانات بيمر من هون) ── */
/* put: الطبقات المدموجة بالترتيب (كانت أغلفة فوق بعض بملفات 16..19) */
function put(c, id, o) {
  /* v228 سجل التدقيق */ if (window.auditLog)
    try {
      auditPut(c, id, o);
    } catch (x) {}
  /* v226 تقريب */ if (window.__fixInv) o = fixMoney(c, o);
  /* v221 فاتورة مشتريات جديدة → متوسط التكلفة */ const np =
    c == 'purchases' && pSnap && o && o.lines && !(D.purchases && D.purchases[id]);
  /* v207 زبون جديد برقم → رسالة ترحيب واتساب */ const wa =
    window.waWelcome && c == 'clients' && !V.quiet && o && o.phone && !(D.clients && D.clients[id]);
  const r = putBase(c, id, o);
  if (wa && !V.ret) waWelcome(id, o.phone, o.name);
  if (np) {
    const S0 = pSnap;
    pSnap = null;
    avgCost(o, S0);
  }
  return r;
}
/* v232: حماية من خلط ملفات قديمة وجديدة (لو نت ضعيف جاب ملف قديم من الكاش): الأغلفة القديمة بتنكشف وبنعيد التحميل مرة وحدة */
window.addEventListener('load', () => {
  try {
    const mixed = window.put !== put0__ || window.render !== render0__ || window.del !== del0__;
    if (!mixed) {
      sessionStorage.removeItem('mixfix');
      return;
    }
    console.warn('mixed versions');
    if (sessionStorage.getItem('mixfix')) return;
    sessionStorage.setItem('mixfix', '1');
    (typeof caches != 'undefined'
      ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k))))
      : Promise.resolve()
    )
      .catch(() => {})
      .then(() => location.reload());
  } catch (x) {}
});
function putBase(c, id, o) {
  D[c][id] = o;
  if (window.bkDirty) bkDirty();
  if (db)
    db.collection(c)
      .doc(id)
      .set(o)
      .catch(() => toast('تعذر الحفظ — تحقق من صلاحيات الكتابة'));
  else saveLS();
  if (!V.quiet) render(true);
}
function del(c, id) {
  /* v228 سجل التدقيق */ if (window.auditLog)
    try {
      if ((c == 'items' || c == 'invs' || c == 'purchases' || c == 'expenses') && D[c] && D[c][id])
        auditLog('delete_' + c, { ref: id, before: D[c][id] });
    } catch (x) {}
  delete D[c][id];
  if (window.bkDirty) bkDirty();
  if (db)
    db.collection(c)
      .doc(id)
      .delete()
      .catch(() => {});
  else saveLS();
  if (!V.quiet) render(true);
}
const put0__ = put,
  render0__ = render,
  del0__ = del;

/* ── النسخ الاحتياطي على الكمبيوتر ── */
/* v222-223: نسخة احتياطية على الكمبيوتر مع كل إغلاق صندوق وبعد كل عملية (حتى لما البرنامج يشتغل كموقع) */
window.BK = (function () {
  const sup = !!window.showDirectoryPicker,
    o = { sup, name: '', pending: null };
  let H = null;
  const idb = () =>
    new Promise((ok, no) => {
      const r = indexedDB.open('posbk', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('h');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  const get = async () => {
    try {
      const d = await idb();
      return await new Promise(ok => {
        const q = d.transaction('h').objectStore('h').get('dir');
        q.onsuccess = () => ok(q.result || null);
        q.onerror = () => ok(null);
      });
    } catch (x) {
      return null;
    }
  };
  const put = async h => {
    try {
      const d = await idb();
      await new Promise(ok => {
        const t = d.transaction('h', 'readwrite');
        t.objectStore('h').put(h, 'dir');
        t.oncomplete = ok;
        t.onerror = ok;
      });
    } catch (x) {}
  };
  o.load = async () => {
    H = await get();
    o.name = H ? H.name : '';
    return H;
  };
  o.pick = async () => {
    if (!sup) {
      toast('المتصفح لا يدعم اختيار مجلد — افتح البرنامج من Edge أو Chrome');
      return false;
    }
    try {
      const h = await showDirectoryPicker({ id: 'posbk', mode: 'readwrite', startIn: 'documents' });
      H = h;
      o.name = h.name;
      await put(h);
      toast('تم اختيار مجلد النسخ الاحتياطي: ' + h.name);
      setTimeout(() => o.auto(), 300);
      return true;
    } catch (x) {
      return false;
    }
  };
  o.perm = async ask => {
    if (!H) await o.load();
    if (!H) return false;
    const m = { mode: 'readwrite' };
    try {
      if ((await H.queryPermission(m)) == 'granted') return true;
      if (ask && (await H.requestPermission(m)) == 'granted') return true;
    } catch (x) {}
    return false;
  };
  o.write = async (files, ask) => {
    if (!sup || !files || !(await o.perm(ask))) return false;
    try {
      for (const [n, b] of files) {
        const f = await H.getFileHandle(n, { create: true }),
          w = await f.createWritable();
        await w.write(b);
        await w.close();
      }
      return true;
    } catch (x) {
      console.warn('bk', x);
      return false;
    }
  };
  o.dl = files =>
    (files || []).forEach(([n, b]) => {
      const u = URL.createObjectURL(b),
        a = document.createElement('a');
      a.href = u;
      a.download = n;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 6e4);
    });
  o.bar = () => {
    let b = document.getElementById('bkbar');
    if (b) b.remove();
    b = document.createElement('div');
    b.id = 'bkbar';
    b.style.cssText =
      'position:fixed;right:96px;bottom:16px;z-index:9999;background:#fff;color:#111;border:1px ' +
      'solid #0002;border-radius:14px;padding:10px 12px;box-shadow:0 6px 24px #0002;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:min(360px,92vw);font-size:12.5px;line-height:1.5';
    b.innerHTML =
      '<span>💾 ' +
      (H
        ? 'النسخة الاحتياطية جاهزة — اضغط لحفظها في مجلد <b></b>'
        : 'اختر مرة واحدة مجلد النسخ الاحتياطي على الكمبيوتر (مثلاً ShopApp\\Data\\Backup\\Closings)') +
      ('</span><button style="background:#16a34a;color:#fff;border:0;border-radius:999px;padding:8px ' +
        '16px;font-weight:bold;cursor:pointer">') +
      (H ? 'احفظ النسخة' : 'اختيار المجلد وحفظ النسخة') +
      ('</button><button style="background:#e5e7eb;border:0;border-radius:999px;padding:8px 14px;cursor:pointer">تنزيل ' +
        'بدلها</button>');
    if (H) b.querySelector('b').textContent = H.name;
    const [sv, dl] = b.querySelectorAll('button');
    sv.onclick = async () => {
      if (!H && !(await o.pick())) return;
      if (await o.write(o.pending, true)) {
        b.remove();
        o.pending = null;
        toast('تم حفظ النسخة الاحتياطية بمجلد ' + o.name + ' ✓');
      } else toast('لم تُحفظ النسخة — حاول مرة أخرى أو اختر المجلد من جديد');
    };
    dl.onclick = () => {
      o.dl(o.pending);
      o.pending = null;
      b.remove();
      toast('تم تنزيل النسخة بمجلد التنزيلات');
    };
    document.body.appendChild(b);
  };
  o.save = async files => {
    if (await o.write(files, true)) {
      toast('تم حفظ النسخة الاحتياطية على الكمبيوتر بمجلد ' + o.name + ' ✓');
      return true;
    }
    if (!sup) {
      o.dl(files);
      toast('تم تنزيل النسخة الاحتياطية بمجلد التنزيلات');
      return true;
    }
    o.pending = files;
    o.bar();
    return false;
  };
  o.load();
  /* v223: نسخة تلقائية على الكمبيوتر بعد أي عملية (بيع، مرتجع، مشتريات، تعديل…) */
  let T = null,
    busy = false,
    again = false,
    asked = false;
  o.last = +(localStorage.getItem('bkautolast') || 0);
  o.need = false;
  const z = n => String(n).padStart(2, '0'),
    snap = ds => {
      const d = new Date(),
        b = new Blob(['{"app":"POS BY IYAD","at":' + Date.now() + ',"data":' + ds + '}'], { type: 'application/json' });
      return [
        ['ShopData-latest.json', b],
        ['ShopData-' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '.json', b]
      ];
    };
  o.auto = async ask => {
    if (window.LOCAL || !sup) return false;
    if (busy) {
      again = true;
      return false;
    }
    busy = true;
    try {
      if (!(await o.perm(ask))) {
        o.need = true;
        o.autoBar();
        return false;
      }
      const ds = JSON.stringify(bkData());
      if (ds === o.ls) return true;
      const sub = await H.getDirectoryHandle('Auto', { create: true });
      for (const [n, b] of snap(ds)) {
        const f = await sub.getFileHandle(n, { create: true }),
          w = await f.createWritable();
        await w.write(b);
        await w.close();
      }
      o.ls = ds;
      o.need = false;
      o.last = Date.now();
      try {
        localStorage.setItem('bkautolast', o.last);
      } catch (x) {}
      const bb = document.getElementById('bkbar');
      if (bb && bb.dataset.auto) bb.remove();
      return true;
    } catch (x) {
      console.warn('bkauto', x);
      return false;
    } finally {
      busy = false;
      if (again) {
        again = false;
        setTimeout(() => o.auto(), 1500);
      }
    }
  };
  /* v313: النسخة بتنعمل لما المتصفح يكون فاضي (requestIdleCallback) بعد 4 ثواني هدوء، عشان ما تعلّق وأنت بتبيع */
  window.bkDirty = () => {
    if (window.LOCAL || !sup) return;
    clearTimeout(T);
    T = setTimeout(
      () => (window.requestIdleCallback ? requestIdleCallback(() => o.auto(), { timeout: 15000 }) : o.auto()),
      4000
    );
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && T) {
      clearTimeout(T);
      T = null;
      o.auto();
    }
  });
  o.autoBar = () => {
    if (asked || document.getElementById('bkbar') || innerWidth < 760) return;
    asked = true;
    const b = document.createElement('div');
    b.id = 'bkbar';
    b.dataset.auto = 1;
    b.style.cssText =
      'position:fixed;right:96px;bottom:16px;z-index:9999;background:#fff;color:#111;border:1px ' +
      'solid #0002;border-radius:14px;padding:10px 12px;box-shadow:0 6px 24px #0002;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:min(360px,92vw);font-size:12.5px;line-height:1.5';
    b.innerHTML =
      '<span>💾 ' +
      (H
        ? 'اضغط لتفعيل النسخ الاحتياطي التلقائي على الكمبيوتر (اختر «السماح في كل زيارة» إذا ظهر لك)'
        : 'اختر مجلد النسخ الاحتياطي على الكمبيوتر لتُحفظ نسخة تلقائياً بعد كل عملية') +
      ('</span><button style="background:#16a34a;color:#fff;border:0;border-radius:999px;padding:8px ' +
        '16px;font-weight:bold;cursor:pointer">') +
      (H ? 'تفعيل' : 'اختيار المجلد') +
      '</button><button style="background:#e5e7eb;border:0;border-radius:999px;padding:8px 14px;cursor:pointer">لاحقاً</button>';
    const [ok, no] = b.querySelectorAll('button');
    ok.onclick = async () => {
      if (!H && !(await o.pick())) return;
      if (await o.perm(true)) {
        b.remove();
        await o.auto();
        toast('تم تفعيل النسخ التلقائي بمجلد ' + o.name + '\\Auto ✓');
        if (window.render)
          try {
            render(true);
          } catch (x) {}
      } else toast('لم يُمنح الإذن — حاول مرة أخرى');
    };
    no.onclick = () => b.remove();
    document.body.appendChild(b);
  };
  setTimeout(async () => {
    if (window.LOCAL || !sup) return;
    await o.load();
    if (!H || !(await o.perm(false))) o.autoBar();
    else o.auto();
  }, 6000);
  return o;
})();
async function backupClose(id, s) {
  try {
    const pad = x => String(x).padStart(2, '0'),
      n = new Date(),
      nm =
        (s ? 'Closing-' : 'Manual-') +
        n.getFullYear() +
        '-' +
        pad(n.getMonth() + 1) +
        '-' +
        pad(n.getDate()) +
        '_' +
        pad(n.getHours()) +
        pad(n.getMinutes());
    let body = new Blob([]);
    if (s && typeof XLSX != 'undefined') {
      const u = s.sum || {},
        inv = Object.entries(D.invs)
          .filter(([, i]) => i.sh == id)
          .map(x => x[1])
          .sort((a, b) => a.ts - b.ts),
        A2 = XLSX.utils.aoa_to_sheet,
        wb = XLSX.utils.book_new(),
        ty = i => (i.void ? 'ملغاة' : i.ret ? 'مرتجع' : 'بيع'),
        sg = i => (i.ret ? -1 : 1),
        sm = A2([
          ['ملخص إغلاق الصندوق'],
          ['وقت الفتح', xTs(s.open)],
          ['وقت الإغلاق', xTs(s.close)],
          ['المبلغ الافتتاحي', s.oa || 0],
          ['مبيعات الكاش', u.cash || 0],
          ['مبيعات الفيزا', u.visa || 0],
          ['مبيعات CliQ', u.click || 0],
          ['مبيعات الدين', u.debt || 0],
          ...(u.vch ? [['رصيد / قسيمة', u.vch]] : []),
          ['إجمالي المبيعات', u.total || 0],
          ['المتوقع كاش بالصندوق', s.exp == null ? (s.oa || 0) + (u.cash || 0) : s.exp],
          ...(s.gv ? [['Gift Voucher — كاش', s.gv.cash], ['Gift Voucher — فيزا', s.gv.visa], ['Gift Voucher — CliQ', s.gv.click]] : []),
          ['الكاش المعدود', s.cnt == null ? '' : s.cnt],
          ['عدد الفواتير', inv.filter(i => !i.void).length]
        ]),
        iv = A2([
          [
            'رقم الفاتورة',
            'التاريخ والوقت',
            'النوع',
            'كاش',
            'فيزا',
            'CliQ',
            'دين',
            'الإجمالي',
            'الزبون',
            'اسم العميل',
            'هاتف العميل',
            'رصيد / قسيمة'
          ],
          ...inv.map(i => {
            const p = pm(i);
            return [
              i.no,
              xTs(i.ts),
              ty(i),
              sg(i) * (p.cash || 0),
              sg(i) * (p.visa || 0),
              sg(i) * (p.click || 0),
              sg(i) * (p.debt || 0),
              sg(i) * i.total,
              i.cust || '',
              i.cn || '',
              i.cp || '',
              sg(i) * (p.vch || 0)
            ];
          })
        ]),
        ln = A2([
          ['رقم الفاتورة', 'النوع', 'رمز البطاقة', 'المادة', 'الكمية', 'السعر', 'المجموع'],
          ...inv.flatMap(i =>
            (i.lines || []).map(l => [i.no, ty(i), tgOf(l), l.n, sg(i) * l.q, l.p, sg(i) * l.p * l.q])
          )
        ]),
        st = A2([
          ['رمز البطاقة', 'الباركود', 'المادة', 'الصنف', 'سعر البيع', 'التكلفة', 'الكمية'],
          ...Object.values(D.items).map(i => [
            i.tag || '',
            i.code || '',
            i.name,
            (D.cats[i.cat] || {}).name || '',
            i.price || 0,
            i.cost || 0,
            i.qty || 0
          ])
        ]),
        db2 = A2([['الزبون', 'الرصيد'], ...Object.values(D.custs).map(c => [c.name, c.bal || 0])]);
      [sm, iv, ln, st, db2].forEach(
        w =>
          (w['!cols'] = [
            { wch: 24 },
            { wch: 24 },
            { wch: 30 },
            { wch: 14 },
            { wch: 14 },
            { wch: 14 },
            { wch: 14 },
            { wch: 14 },
            { wch: 22 }
          ])
      );
      XLSX.utils.book_append_sheet(wb, sm, 'ملخص الصندوق');
      XLSX.utils.book_append_sheet(wb, iv, 'الفواتير');
      XLSX.utils.book_append_sheet(wb, ln, 'تفاصيل المواد');
      XLSX.utils.book_append_sheet(wb, st, 'المخزون');
      XLSX.utils.book_append_sheet(wb, db2, 'الديون');
      body = new Blob([XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' })]);
    }
    if (!window.LOCAL) {
      const fs = [
        [
          nm + '-ShopData.json',
          new Blob([JSON.stringify({ app: 'POS BY IYAD', at: Date.now(), data: bkData() })], { type: 'application/json' })
        ]
      ];
      if (body.size) fs.push([nm + '-Report.xlsx', body]);
      await BK.save(fs);
      return;
    }
    await new Promise(r => setTimeout(r, 2500));
    const r = await fetch('/api/backup?name=' + encodeURIComponent(nm), { method: 'POST', body });
    if (!r.ok) throw 0;
    toast('تم النسخ الاحتياطي: ' + (await r.text()));
  } catch (x) {
    toast('تعذر النسخ الاحتياطي — تحقق من مجلد البرنامج');
  }
}
