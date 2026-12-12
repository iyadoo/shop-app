/* ===== كتلة 21 ===== */
/* v195: صفحة الإعدادات — الرسائل والحالة + إعدادات النظام (v287: الشريط القديم انشال، وكل الأزرار صارت بالقائمة الجانبية) */
(function () {
  function accHome() {
    const sh = curShift(),
      today = Object.values(D.invs).filter(i => dkey(i.ts) == dkey(Date.now()));
    const s = today.reduce((a, i) => a + (i.ret ? -1 : 1) * (+i.total || 0), 0);
    const sync = window.__lastSync
      ? new Date(window.__lastSync).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
      : '—';
    return `<div class=rbp><div class=rbph><span>رسائل التذكير</span></div><div class=rbpb>
<a href="#" data-a=rbbk>إجراء نسخة احتياطية</a><a href="#" data-a=updpg>التحديثات الجديدة</a><a href="#" data-a=diag>فحص النظام</a>
<div class=rbst><span>الصندوق: <b>${sh ? 'مفتوح' : 'مغلق'}</b></span><span>فواتير اليوم: <b>${today.filter(i => !i.ret).length}</b></span><span>مرتجعات اليوم: <b>${today.filter(i => i.ret).length}</b></span><span>صافي اليوم: <b>${M(s)}</b></span><span>آخر مزامنة: <b dir=ltr>${sync}</b></span><span>الإصدار: <b dir=ltr>${e(window.__appName || '—')}</b></span></div></div></div>`;
  }
  function sysBody(orig) {
    const d = document.createElement('div');
    d.innerHTML = orig;
    d.querySelectorAll('.sgrp').forEach(x => x.remove());
    const s = d.querySelector('#stq');
    if (s) {
      const c = s.closest('.card');
      if (c) c.remove();
    }
    d.querySelectorAll('#ivbar').forEach(x => x.remove());
    return d.innerHTML;
  }
  const st = document.createElement('style');
  st.textContent = `.rbp{border:1px solid var(--bd);border-radius:12px;background:var(--card);overflow:hidden;max-width:920px;margin:0 auto 10px}
.rbph{display:flex;justify-content:space-between;align-items:center;padding:9px 14px;background:color-mix(in srgb,var(--pri) 9%,var(--card));border-bottom:1px solid var(--bd);font-weight:bold;color:var(--fg)}
.rbpb{padding:12px 16px;display:flex;flex-direction:column;gap:8px}.rbpb a{color:var(--pri);text-decoration:underline;font-weight:600;width:max-content}
.rbst{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:6px;padding-top:10px;border-top:1px dashed var(--bd);color:var(--mut);font-size:13.5px}.rbst b{color:var(--fg)}`;
  document.head.appendChild(st);
  A.rbx = d => {
    const f = A[d.x];
    if (!f) return;
    V.rbk = d.k;
    if (d.x != 'tab' && d.x != 'ivbar' && (V.tab != 'set' || V.sv)) A.tab({ id: 'set' });
    const r = f({ ...d, a: d.x, rb: 1 });
    const done = () => {
      V.rbon = V.tab != 'set' && can('set');
      render(true);
    };
    if (r && r.then) r.then(done, done);
    else done();
  };
  A.rbarch = () => {
    if (window.LOCAL && A.arch) return A.arch();
    toast('أرشفة السنة تعمل من برنامج الكمبيوتر (ويندوز) فقط');
  };
  A.rbgo = d => {
    render(true);
    setTimeout(() => {
      const k = d.id == 'fb' ? 'Firebase' : 'المطابقة';
      const c = [...document.querySelectorAll('#main .card h3')].find(h => h.textContent.includes(k));
      if (c) {
        c.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const card = c.closest('.card');
        if (card) {
          card.style.outline = '3px solid #f59e0b';
          setTimeout(() => (card.style.outline = ''), 1800);
        }
      }
    }, 60);
  };
  A.rbbk = async () => {
    try {
      toast('جاري حفظ نسخة احتياطية على السحابة…');
      await cloudBackup('نسخة يدوية من الإعدادات');
    } catch (x) {
      toast('تعذر حفظ النسخة: ' + (x.message || x));
    }
  };
  A.rbnw = () => {
    A.tab({ id: 'items' });
    setTimeout(() => {
      if (V.tab == 'items' && !V.nwon && A.nwon) A.nwon();
    }, 60);
  };
  try {
    const k = T.findIndex(t => t[0] == 'set');
    if (k >= 0 && !T[k].rb) {
      const f = T[k][2];
      T[k][2] = () => {
        const h = f();
        if (!can('set') || V.sv) return h;
        return accHome() + sysBody(h);
      };
      T[k].rb = 1;
    }
  } catch (x) {
    console.error('v195', x);
  }
  /* render مدموج بـ js-04-core.js */
})();

/* ===== كتلة 22 ===== */
/* v196: زر رجوع بكل الشاشات */
/* السجل وزر الرجوع صاروا بـ js-04-core.js (leaveHook و goBack و render) — هون بس الشكل */
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.gbk{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:7px 16px;border:1px solid var(--bd);border-radius:999px;background:var(--card)!important;color:var(--fg)!important;font-weight:600;cursor:pointer;font-size:14px;box-shadow:0 1px 2px rgba(0,0,0,.06)}.gbk:hover{border-color:var(--pri);color:var(--pri)!important}';
  document.head.appendChild(st);
})();
/* ===== كتلة 23 ===== */
/* v198: زر إنشاء فاتورة مشتريات جديدة أعلى شاشة المشتريات */
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.ivnwt{display:flex;justify-content:flex-start;margin:0 0 10px}.ivnwt button{font-weight:700;padding:9px 18px}';
  document.head.appendChild(st);
  /* render مدموج بـ js-04-core.js */
})();
/* ===== كتلة 24 ===== */
/* v199: دليل المواد بشكل Xtra — شجرة المجموعات + جدول Excel قابل للتعديل + حفظ */
(function () {
  const ixE = () => V.ixe || (V.ixe = {}),
    ixN = () => V.ixn || (V.ixn = []);
  const pend = () => Object.keys(ixE()).length + ixN().filter(r => (r.name || '').trim()).length;
  const G = () => grpOf();
  const catLbl = c => (c ? (c.code ? c.code + ' - ' : '') + c.name : 'بدون صنف');
  const grpLbl = (id, g) => (gC(g) ? gC(g) + '-' : '') + gN(g);
  function selItems() {
    const s = V.ixc == null ? '*' : V.ixc,
      q = (V.ixq || '').trim().toLowerCase();
    if (V.ixc == null && !q) return [];
    return Object.entries(D.items)
      .filter(([, i]) => {
        const c = D.cats[i.cat];
        if (s == '_') {
          if (c) return false;
        } else if (s[0] == 'g') {
          const gid = s.slice(2);
          if (!c || (gid == '_' ? G()[c.grp] : c.grp != gid)) return false;
        } else if (s != '*') {
          if (i.cat != s) return false;
        }
        if (!q) return true;
        return (String(i.tag || '') + ' ' + String(i.code || '') + ' ' + i.name).toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const x = String(a[1].code || '').trim(),
          y = String(b[1].code || '').trim();
        if (!x != !y) return x ? -1 : 1;
        return (
          x.localeCompare(y, 'en', { numeric: true, sensitivity: 'base' }) ||
          String(a[1].name).localeCompare(String(b[1].name), 'ar')
        );
      });
  }
  function tree() {
    const s = V.ixc == null ? '' : V.ixc,
      cnt = {};
    let un = 0;
    for (const i of Object.values(D.items)) {
      if (D.cats[i.cat]) cnt[i.cat] = (cnt[i.cat] || 0) + 1;
      else un++;
    }
    const op = V.ixo || (V.ixo = {}),
      Gs = G(),
      gids = Object.keys(Gs).sort(
        (a, b) =>
          String(gC(Gs[a]) || '~').localeCompare(String(gC(Gs[b]) || '~')) ||
          String(gN(Gs[a])).localeCompare(String(gN(Gs[b])), 'ar')
      );
    const cats = gid =>
      Object.keys(D.cats)
        .filter(k => (gid == '_' ? !Gs[D.cats[k].grp] : D.cats[k].grp == gid))
        .sort((a, b) => String(D.cats[a].code || '~').localeCompare(String(D.cats[b].code || '~')));
    const node = (gid, lbl) => {
      const L = cats(gid);
      if (gid == '_' && !L.length) return '';
      const o = op[gid] === true,
        n = L.reduce((a, k) => a + (cnt[k] || 0), 0);
      return `<div class=ixgg><div class=ixgr><button class=ixtg data-a=ixtg data-id="${gid}">${o ? '⊟' : '⊞'}</button><button class="ixn ixgn${s == 'g:' + gid ? ' on' : ''}" data-a=ixsel data-id="g:${gid}">${e(lbl)} <small>(${n})</small></button></div>${o ? L.map(k => `<button class="ixn ixc${s == k ? ' on' : ''}" data-a=ixsel data-id="${k}">🏷 ${e(catLbl(D.cats[k]))} <small>(${cnt[k] || 0})</small></button>`).join('') : ''}</div>`;
    };
    return `<div class=ixt><div class=ixth>المجموعة</div><div class=ixtb2><button class="ixn${s == '*' ? ' on' : ''}" data-a=ixsel data-id="*">كل المواد <small>(${Object.keys(D.items).length})</small></button>${gids.map(g => node(g, grpLbl(g, Gs[g]))).join('')}${node('_', 'بدون مجموعة')}${un ? `<button class="ixn${s == '_' ? ' on' : ''}" data-a=ixsel data-id="_">مواد بدون صنف <small>(${un})</small></button>` : ''}</div></div>`;
  }
  const inp = (id, f, v, cls, ph) =>
    `<input class="ixi${cls || ''}" data-id="${id}" data-f=${f} value="${e(v == null ? '' : v)}"${ph ? ` placeholder="${e(ph)}"` : ''}${f == 'price' || f == 'cost' ? ' inputmode=decimal dir=ltr' : f == 'code' ? ' dir=ltr' : ''} autocomplete=off>`;
  function newCat() {
    const s = V.ixc;
    return s && s != '*' && s != '_' && s[0] != 'g' && D.cats[s] ? s : '';
  }
  function rowsHtml() {
    {
      const A0 = ixN(),
        em = r => !String(r.name || '').trim() && !String(r.price || '').trim() && !String(r.code || '').trim();
      for (let i = A0.length - 1; i >= 0; i--) if (em(A0[i])) A0.splice(i, 1);
      A0.push({ name: '', price: '', cost: '', code: '', cat: newCat() });
    }
    const E = ixE(),
      L = selItems(),
      catOpts = sel =>
        '<option value="">— اختر الصنف —</option>' +
        Object.entries(D.cats)
          .sort((a, b) => String(a[1].code || '~').localeCompare(String(b[1].code || '~')))
          .map(([k, c]) => `<option value="${k}" ${k == sel ? 'selected' : ''}>${e(catLbl(c))}</option>`)
          .join('');
    const nw = ixN()
      .map((r, n) => {
        const ph = r.cat ? lastCode(r.cat).next || '' : '';
        return `<tr class=ixnew><td class=ixno>＋</td><td class=mut>تلقائي</td><td>${inp('n' + n, 'name', r.name, '', '✚ اكتب هنا لإضافة مادة جديدة…')}</td><td>${inp('n' + n, 'price', r.price, '', '0.00')}</td><td>${inp('n' + n, 'code', r.code, '', ph ? 'تلقائي: ' + ph : '')}</td><td><select class=ixs data-id="n${n}" data-f=cat>${catOpts(r.cat)}</select></td><td class=ixac><button data-a=ixdeln data-id=${n} title="إلغاء السطر">✕</button></td></tr>`;
      })
      .join('');
    const ex = L.map(([id, i], n) => {
      const x = E[id] || {},
        v = f => (f in x ? x[f] : f == 'price' || f == 'cost' ? +i[f] || 0 : i[f]),
        d = f => (f in x ? ' ixd' : '');
      return `<tr data-rid="${id}"><td class=ixno>${n + 1}</td><td>${i.tag ? e(i.tag) : ''}</td><td>${inp(id, 'name', v('name'), d('name'))}</td><td>${inp(id, 'price', v('price'), d('price'))}</td><td>${inp(id, 'code', v('code'), d('code'))}</td><td class=ixcat>${e(catLbl(D.cats[i.cat]))}</td><td class=ixac><button data-a=edit data-id=${id} title="تعديل كامل">✏️</button><button data-a=delitem data-id=${id} title="حذف">🗑</button></td></tr>`;
    }).join('');
    return (
      (ex ||
        `<tr><td colspan=7 class=mut style="text-align:center;padding:18px">${V.ixc == null && !(V.ixq || '').trim() ? '👉 اختر صنفاً من القائمة على اليمين لعرض مواده' : 'لا توجد مواد' + ((V.ixq || '').trim() ? ' مطابقة للبحث' : ' في هذا القسم')}</td></tr>`) +
      nw
    );
  }
  function bar() {
    const p = pend(),
      s = V.ixc,
      isCat = newCat(),
      isG = s && s[0] == 'g' && s != 'g:_';
    return `<div class=ixbar><button class="pri ixsave" data-a=ixsave ${p ? '' : 'disabled'}>حفظ <span id=ixpc>${p ? '(' + p + ')' : ''}</span></button>${p ? '<button data-a=ixundo>↩ تراجع</button>' : ''}<span class=ixsep></span>
<button data-a=addcat data-id="${isG ? s.slice(2) : ''}">＋ صنف</button><button data-a=addgrp>＋ مجموعة</button>${isCat ? `<button data-a=editcat data-id=${isCat}>✏️ تعديل الصنف</button><button data-a=delcat data-id=${isCat}>🗑 حذف الصنف</button>` : ''}${isG ? `<button data-a=editgrp data-id=${s.slice(2)}>✏️ تعديل المجموعة</button>` : ''}<span class=ixsep></span>
<button data-a=xdl>نموذج Excel</button><button data-a=xup>رفع من Excel</button><button data-a=xpaste>لصق من Excel</button><button data-a=tagall>ترقيم المواد</button>
<div class="sb ixsb"><input id=ixq placeholder="🔍 بحث بالاسم أو الكود أو رمز البطاقة" value="${e(V.ixq || '')}" autocomplete=off></div></div>`;
  }
  function title() {
    if (V.ixc == null) return (V.ixq || '').trim() ? 'نتائج البحث' : 'اختر مجموعة أو صنف من القائمة';
    const s = V.ixc;
    if (s == '*') return 'كل المواد';
    if (s == '_') return 'مواد بدون صنف';
    if (s[0] == 'g') {
      const g = s.slice(2);
      return g == '_' ? 'بدون مجموعة' : grpLbl(g, G()[g]);
    }
    return catLbl(D.cats[s]);
  }
  function view() {
    const n = selItems().length;
    return `<div id=ixw>${bar()}<div class=ixl>${tree()}<div class=ixm><div class=ixhd><b>${e(title())}</b><span class=mut id=ixcnt>${n} مادة</span>${
      newCat()
        ? (() => {
            const r = lastCode(newCat());
            return r.last
              ? `<span class=mut>آخر كود: <b dir=ltr>${e(r.last)}</b> ← القادم: <b dir=ltr>${e(r.next)}</b></span>`
              : '';
          })()
        : ''
    }</div>
<div class=ixgw><table class=ixtb><thead><tr><th>#</th><th>رمز البطاقة</th><th>اسم المادة</th><th>سعر المفرق</th><th>رمز الباركود</th><th>الصنف</th><th></th></tr></thead><tbody id=ixgb>${rowsHtml()}</tbody></table></div></div></div></div>`;
  }
  function paintRows() {
    const b = document.getElementById('ixgb');
    if (b) b.innerHTML = rowsHtml();
    const c = document.getElementById('ixcnt');
    if (c) c.textContent = selItems().length + ' مادة';
    paintSave();
  }
  function paintSave() {
    const p = pend(),
      b = document.querySelector('.ixsave'),
      c = document.getElementById('ixpc');
    if (b) b.disabled = !p;
    if (c) c.textContent = p ? '(' + p + ')' : '';
  }
  function nwPage(h) {
    const k = h.indexOf('<div class=btns><button class=pri data-a=addgrp>');
    return (
      `<div class=card><h3 style="margin:0">🏷 المواد الجديدة وطباعة الباركود</h3><p class=mut style="margin:4px 0 0">من هنا تطبع ملصقات الباركود للمواد الجديدة، ومن زر التنسيق تضبط شكل الملصق.</p></div>` +
      (k > 0 ? h.slice(0, k) : h)
    );
  }
  A.ixsel = d => {
    V.ixc = d.id;
    if (d.id[0] == 'g') {
      const g = d.id.slice(2),
        o = V.ixo || (V.ixo = {});
      o[g] = true;
    }
    render(true);
  };
  A.ixtg = d => {
    const o = V.ixo || (V.ixo = {});
    o[d.id] = !o[d.id];
    render(true);
  };
  A.ixdeln = d => {
    ixN().splice(+d.id, 1);
    render(true);
  };
  A.ixundo = () => {
    if (!pend()) return;
    ask('تراجع', [['x', 'ستُلغى جميع التعديلات والمواد الجديدة التي لم تُحفظ. هل أنت متأكد؟', 'ro', 'نعم']], () => {
      V.ixe = {};
      V.ixn = [];
      render(true);
    });
  };
  A.ixsave = () => {
    const E = ixE(),
      Nw = ixN().filter(r => (r.name || '').trim()),
      num = v => {
        const x = parseFloat(String(v).replace(/,/g, ''));
        return isFinite(x) ? x : 0;
      };
    const codes = new Map();
    for (const [id, i] of Object.entries(D.items)) {
      const c = String((E[id] && 'code' in E[id] ? E[id].code : i.code) || '')
        .trim()
        .toUpperCase();
      if (c && !codes.has(c)) codes.set(c, id);
    }
    for (const [id, x] of Object.entries(E))
      if ('code' in x) {
        const c = String(x.code).trim().toUpperCase();
        if (c && codes.get(c) !== id) return toast('الكود "' + c + '" مستخدم لمادة أخرى');
      }
    for (const [id, x] of Object.entries(E))
      if ('name' in x && !String(x.name).trim()) return toast('توجد مادة اسمها فارغ — اكتب الاسم');
    for (const r of Nw) {
      if (!r.cat) return toast('اختر الصنف للمادة الجديدة "' + r.name.trim() + '"');
      const c = String(r.code || '')
        .trim()
        .toUpperCase();
      if (c) {
        if (codes.has(c)) return toast('الكود "' + c + '" مستخدم لمادة أخرى');
        codes.set(c, 'new');
      }
    }
    let n = 0;
    V.quiet = true;
    try {
      for (const [id, x] of Object.entries(E)) {
        const i = D.items[id];
        if (!i) continue;
        const o = { ...i };
        if ('name' in x) o.name = String(x.name).trim();
        if ('price' in x) o.price = num(x.price);
        if ('cost' in x) o.cost = num(x.cost);
        if ('code' in x) o.code = String(x.code).trim();
        put('items', id, o);
        n++;
      }
      for (const r of Nw) {
        let code = String(r.code || '').trim();
        if (!code) code = lastCode(r.cat).next || '';
        put('items', uid(), {
          cost: num(r.cost),
          qty: 0,
          min: 3,
          name: r.name.trim(),
          code,
          cat: r.cat,
          price: num(r.price),
          tag: nextTag()
        });
        n++;
      }
    } finally {
      V.quiet = false;
    }
    V.ixe = {};
    V.ixn = [];
    toast('✅ تم حفظ ' + n + ' مادة');
    render(true);
  };
  document.addEventListener(
    'input',
    ev => {
      const t = ev.target;
      if (!t.closest || !t.closest('#ixw')) return;
      if (t.id == 'ixq') {
        V.ixq = t.value;
        paintRows();
        return;
      }
      if (t.classList.contains('ixi')) {
        const id = t.dataset.id,
          f = t.dataset.f;
        if (id[0] == 'n' && !D.items[id]) {
          const L = ixN(),
            ix = +id.slice(1),
            r = L[ix];
          if (r) {
            r[f] = t.value;
            if (ix == L.length - 1 && String(t.value).trim()) {
              const tb = document.createElement('tbody');
              tb.innerHTML = rowsHtml();
              const nr = tb.lastElementChild,
                tr = t.closest('tr');
              if (nr && tr) tr.after(nr);
            }
          }
          paintSave();
          return;
        }
        const i = D.items[id];
        if (!i) return;
        const E = ixE(),
          orig = f == 'price' || f == 'cost' ? String(+i[f] || 0) : String(i[f] == null ? '' : i[f]);
        const x = E[id] || {};
        if (t.value === orig) delete x[f];
        else x[f] = t.value;
        if (Object.keys(x).length) E[id] = x;
        else delete E[id];
        t.classList.toggle('ixd', f in x);
        paintSave();
      }
    },
    true
  );
  document.addEventListener(
    'change',
    ev => {
      const t = ev.target;
      if (t.classList && t.classList.contains('ixs')) {
        const r = ixN()[+t.dataset.id.slice(1)];
        if (r) {
          r.cat = t.value;
          paintRows();
        }
      }
    },
    true
  );
  document.addEventListener(
    'keydown',
    ev => {
      const t = ev.target;
      if (!t.classList || !t.classList.contains('ixi')) return;
      if (ev.key == 'Enter' || ev.key == 'ArrowDown' || ev.key == 'ArrowUp') {
        ev.preventDefault();
        const tr = t.closest('tr'),
          to = ev.key == 'ArrowUp' ? tr.previousElementSibling : tr.nextElementSibling;
        const x = to && to.querySelector(`input[data-f=${t.dataset.f}]`);
        if (x) {
          x.focus();
          x.select();
        }
      } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() == 's') {
        ev.preventDefault();
        A.ixsave();
      }
    },
    true
  );
  const st = document.createElement('style');
  st.textContent = `
#ixw{display:flex;flex-direction:column;gap:10px}
.ixbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:var(--card);border:1px solid var(--bd);border-radius:12px;position:sticky;top:0;z-index:5;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.ixbar button{padding:7px 12px;font-size:13.5px}.ixbar .ixsave{font-weight:700}.ixbar .ixsave:disabled{opacity:.45}
.ixsep{width:1px;align-self:stretch;background:var(--bd);margin:0 4px}
.ixsb{flex:1;min-width:220px;margin:0}.ixsb input{width:100%}
.ixl{display:grid;grid-template-columns:270px minmax(0,1fr);gap:10px;align-items:start}
.ixt{background:var(--card);border:1px solid var(--bd);border-radius:12px;overflow:hidden;position:sticky;top:64px}
.ixth{padding:9px 12px;font-weight:700;background:color-mix(in srgb,var(--pri) 9%,var(--card));border-bottom:1px solid var(--bd);color:var(--fg)}
.ixtb2{max-height:70vh;overflow:auto;padding:6px}
.ixgr{display:flex;align-items:center;gap:2px}
.ixtg{border:0!important;background:transparent!important;color:var(--mut)!important;padding:2px 4px!important;font-size:15px;box-shadow:none!important;cursor:pointer;min-width:0}
.ixn{display:flex;align-items:center;gap:6px;width:100%;text-align:start;padding:6px 10px;border:0!important;background:transparent!important;color:var(--fg)!important;border-radius:8px;cursor:pointer;font-size:14px;box-shadow:none!important;justify-content:flex-start}
.ixn small{color:var(--mut);margin-inline-start:auto}
.ixn:hover{background:color-mix(in srgb,var(--pri) 10%,transparent)!important}
.ixn.on{background:var(--pri)!important;color:var(--on)!important}.ixn.on small{color:inherit;opacity:.85}
.ixgn{font-weight:600}.ixc{padding-inline-start:30px}
.ixm{min-width:0;display:flex;flex-direction:column;gap:6px}
.ixhd{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline;padding:0 4px}.ixhd b{font-size:16px}
.ixgw{overflow:auto;max-height:72vh;border:1px solid var(--bd);border-radius:12px;background:var(--card)}
table.ixtb{border-collapse:separate;border-spacing:0;width:100%;font-size:13.5px;font-variant-numeric:tabular-nums}
table.ixtb th{position:sticky;top:0;z-index:2;background:color-mix(in srgb,var(--pri) 12%,var(--card));color:var(--fg);font-weight:700;padding:8px 8px;white-space:nowrap;border-bottom:1px solid var(--bd);border-inline-start:1px solid var(--bd);text-align:start}
table.ixtb td{padding:0;border-bottom:1px solid var(--bd);border-inline-start:1px solid var(--bd);white-space:nowrap;vertical-align:middle}
table.ixtb td:not(:has(input)):not(:has(select)):not(.ixac){padding:6px 8px}
table.ixtb tbody tr:nth-child(even) td{background:color-mix(in srgb,var(--pri) 4%,var(--card))}
table.ixtb tbody tr:hover td{background:color-mix(in srgb,var(--pri) 9%,var(--card))}
table.ixtb td.ixno{text-align:center;color:var(--mut);width:42px;background:color-mix(in srgb,var(--fg) 4%,var(--card))!important}
.ixi{width:100%;min-width:70px;box-sizing:border-box;border:0!important;background:transparent!important;color:var(--fg)!important;font:inherit;padding:6px 8px!important;border-radius:0!important;box-shadow:none!important;margin:0}
.ixi[data-f=name]{min-width:200px}.ixi[data-f=price],.ixi[data-f=cost]{width:90px;min-width:80px}.ixi[data-f=code]{min-width:120px}
.ixi:focus{outline:2px solid var(--pri);outline-offset:-2px;background:var(--card)!important}
.ixi.ixd{background:color-mix(in srgb,#f59e0b 20%,transparent)!important}
tr.ixnew td{background:color-mix(in srgb,var(--ok) 12%,var(--card))!important}
.ixs{width:100%;border:0;background:transparent;color:var(--fg);font:inherit;padding:5px}
.ixac{white-space:nowrap;padding:2px 4px!important}.ixac button{padding:3px 6px;font-size:13px;margin:0 1px;background:transparent!important;border:1px solid transparent;box-shadow:none}
.ixac button:hover{border-color:var(--bd)}
.ixcat{color:var(--mut)}
@media(max-width:820px){.ixl{grid-template-columns:1fr}.ixt{position:static}.ixtb2{max-height:230px}.ixbar{position:static}}`;
  document.head.appendChild(st);
  try {
    const k = T.findIndex(t => t[0] == 'items');
    if (k >= 0 && !T[k].ix) {
      const f = T[k][2];
      T[k][2] = () => (V.nwon ? nwPage(f()) : view());
      T[k].ix = 1;
    }
  } catch (x) {
    console.error('v199', x);
  }
  /* A.tab مدموج بأصله */
  /* render مدموج بـ js-04-core.js */
})();
