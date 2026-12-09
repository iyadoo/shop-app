/* ═════════════════════════════════════════════════
   js-04-ai.js — المساعد الذكي (v305)
   شات مع Gemini (Google، الخطة المجانية). المساعد بيطلب الأرقام من أدوات هون (AIT) اللي بتحسب من بيانات البرنامج.
   أدوات التنفيذ (AIX) ما بتغيّر إشي لحالها: بتعمل «اقتراح» (V.aiP) بيطلع ككرت بالمحادثة، والتنفيذ بس لما المدير
   يكبس الزر (نفس طرق البرنامج: put وشاشة المشتريات وجلسة الجرد). بيتعلّم: الأشياء اللي بيحكيها إياد عن حاله وشغله
   بتنحفظ بـ D.meta.aimem (أداة remember) وبتدخل بكل محادثة. صوت: تسجيل من المايك أو ملف صوتي ← WAV ← Gemini، والردود
   بتنقرأ بصوت المتصفح (speechSynthesis). المفتاح والنموذج بـ D.meta.ai (بيتزامن مع
   السحابة الخاصة، مش بالكود العام). المحادثة بـ V.aiH وبتنحفظ على الجهاز (localStorage 'aich').
   ═════════════════════════════════════════════════ */
const AIU = 'https://generativelanguage.googleapis.com/v1beta/';
/* ── أدوات حساب للمساعد (قراءة بس) ── */
const aiDay = (s, end) => {
  const d = new Date(String(s || '').slice(0, 10) + 'T00:00:00');
  if (isNaN(d)) return end ? Date.now() + 864e5 : 0;
  if (end) d.setDate(d.getDate() + 1);
  return d.getTime();
};
const aiR3 = x => Math.round((x || 0) * 1000) / 1000;
const aiRange = a => [aiDay(a.from || '2000-01-01'), aiDay(a.to || tdy(), 1)];
const aiInvs = a => {
  const [f, t] = aiRange(a);
  return Object.values(D.invs).filter(i => !i.void && i.ts >= f && i.ts < t);
};
const aiCat = i => (i && D.cats[i.cat] ? D.cats[i.cat].name : '');
/* مبيعات كل مادة بفترة: الكمية والإيراد والربح (المرتجع بينطرح) */
const aiByItem = L => {
  const m = {};
  for (const i of L) {
    const g = i.ret ? -1 : 1;
    for (const l of i.lines || []) {
      const k = l.id || 'n:' + l.n,
        x = (m[k] = m[k] || { id: l.id, name: (D.items[l.id] || {}).name || l.n, q: 0, rev: 0, prof: 0, noCost: 0 });
      x.q += g * l.q;
      x.rev += g * l.p * l.q;
      x.prof += g * (l.p - (l.c || 0)) * l.q;
      if (!(l.c > 0)) x.noCost += g * l.q;
    }
  }
  return Object.values(m);
};
const AIT = {
  sales_summary: {
    d: 'ملخص المبيعات لفترة: عدد الفواتير، المبيعات بعد المرتجعات، المرتجعات، الربح، طرق الدفع، ومتوسط الفاتورة. ممكن تقسيم حسب اليوم أو الشهر أو الصنف أو ساعة اليوم أو يوم الأسبوع.',
    p: {
      from: ['string', 'من تاريخ YYYY-MM-DD'],
      to: ['string', 'إلى تاريخ YYYY-MM-DD (ضمناً)'],
      group_by: ['string', 'none | day | month | category | hour | weekday']
    },
    f: a => {
      const L = aiInvs(a),
        sum = S => {
          const r = { invoices: 0, returns_count: 0, sales: 0, returns: 0, profit: 0, cash: 0, visa: 0, click: 0, debt: 0 };
          for (const i of S) {
            const g = i.ret ? -1 : 1,
              p = pm(i);
            if (i.ret) {
              r.returns_count++;
              r.returns += i.total;
            } else r.invoices++;
            r.sales += g * i.total;
            for (const k in p) if (k in r) r[k] += g * p[k];
            r.profit += g * (i.lines || []).reduce((s, l) => s + (l.p - (l.c || 0)) * l.q, 0);
          }
          for (const k in r) r[k] = aiR3(r[k]);
          r.avg_invoice = r.invoices ? aiR3((r.sales + r.returns) / r.invoices) : 0;
          return r;
        },
        out = { from: a.from || 'البداية', to: a.to || tdy(), total: sum(L) },
        g = a.group_by;
      if (g == 'category') {
        const m = {};
        aiByItem(L).forEach(x => {
          const c = aiCat(D.items[x.id]) || 'بدون صنف',
            y = (m[c] = m[c] || { category: c, qty: 0, sales: 0, profit: 0 });
          y.qty += x.q;
          y.sales += x.rev;
          y.profit += x.prof;
        });
        out.groups = Object.values(m)
          .map(y => ({ ...y, sales: aiR3(y.sales), profit: aiR3(y.profit) }))
          .sort((a, b) => b.sales - a.sales);
      } else if (g && g != 'none') {
        const W = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
          key = i => {
            const d = new Date(i.ts);
            return g == 'month' ? dkey(i.ts).slice(0, 7) : g == 'hour' ? d.getHours() : g == 'weekday' ? W[d.getDay()] : dkey(i.ts);
          },
          m = {};
        L.forEach(i => (m[key(i)] = m[key(i)] || []).push(i));
        out.groups = Object.entries(m)
          .map(([k, S]) => {
            const r = sum(S);
            return { key: k, invoices: r.invoices, sales: r.sales, profit: r.profit, returns: r.returns };
          })
          .sort((a, b) => (g == 'hour' ? a.key - b.key : g == 'weekday' ? W.indexOf(a.key) - W.indexOf(b.key) : String(a.key).localeCompare(String(b.key))));
        if (out.groups.length > 400) out.groups = out.groups.slice(-400);
      }
      return out;
    }
  },
  top_items: {
    d: 'ترتيب المواد بفترة حسب الكمية المباعة أو الإيراد أو الربح (الأكثر أو الأقل)، مع المخزون الحالي.',
    p: {
      from: ['string', 'من تاريخ YYYY-MM-DD'],
      to: ['string', 'إلى تاريخ YYYY-MM-DD'],
      sort: ['string', 'qty | revenue | profit'],
      order: ['string', 'desc (الأكثر) | asc (الأقل)'],
      category: ['string', 'اسم صنف (اختياري)'],
      limit: ['number', 'عدد النتائج (افتراضي 20، أقصى 200)']
    },
    f: a => {
      const k = { revenue: 'rev', profit: 'prof' }[a.sort] || 'q',
        c = (a.category || '').trim();
      let R = aiByItem(aiInvs(a)).filter(x => !c || aiCat(D.items[x.id]).includes(c));
      R.sort((x, y) => (a.order == 'asc' ? x[k] - y[k] : y[k] - x[k]));
      return R.slice(0, Math.min(+a.limit || 20, 200)).map(x => ({
        item: x.name,
        tag: (D.items[x.id] || {}).tag || '',
        category: aiCat(D.items[x.id]),
        sold_qty: x.q,
        revenue: aiR3(x.rev),
        profit: aiR3(x.prof),
        sold_without_cost: x.noCost || undefined,
        stock_now: x.id && D.items[x.id] ? D.items[x.id].qty || 0 : null
      }));
    }
  },
  stock_report: {
    d: 'تقرير المخزون: كل المواد أو حسب فلتر (سالب، منتهي، تحت الحد، بدون تكلفة، راكد ما انباع من عدد أيام)، مع قيمة المخزون بالتكلفة وبسعر البيع.',
    p: {
      filter: ['string', 'all | negative | zero | low | no_cost | dead'],
      days: ['number', 'للراكد: عدد الأيام بدون بيع (افتراضي 90)'],
      category: ['string', 'اسم صنف (اختياري)'],
      limit: ['number', 'عدد المواد بالقائمة (افتراضي 30، أقصى 300)']
    },
    f: a => {
      const c = (a.category || '').trim(),
        last = {};
      for (const i of Object.values(D.invs))
          if (!i.ret && !i.void) for (const l of i.lines || []) if (l.id && !(last[l.id] >= i.ts)) last[l.id] = i.ts;
      const lim = Date.now() - (+a.days || 90) * 864e5,
        ok = {
          negative: i => (i.qty || 0) < 0,
          zero: i => (i.qty || 0) == 0,
          low: i => (i.qty || 0) > 0 && (i.qty || 0) <= (i.min || 0),
          no_cost: i => !(i.cost > 0),
          dead: (i, id) => (i.qty || 0) > 0 && !(last[id] > lim)
        }[a.filter] || (() => true),
        L = Object.entries(D.items).filter(([id, i]) => (!c || aiCat(i).includes(c)) && ok(i, id)),
        pos = L.filter(([, i]) => (i.qty || 0) > 0);
      return {
        count: L.length,
        pieces: L.reduce((s, [, i]) => s + (i.qty || 0), 0),
        value_at_cost: aiR3(pos.reduce((s, [, i]) => s + (i.qty || 0) * (i.cost || 0), 0)),
        value_at_price: aiR3(pos.reduce((s, [, i]) => s + (i.qty || 0) * (i.price || 0), 0)),
        items: L.sort((x, y) => (x[1].qty || 0) - (y[1].qty || 0))
          .slice(0, Math.min(+a.limit || 30, 300))
          .map(([id, i]) => ({
            item: i.name,
            tag: i.tag || '',
            category: aiCat(i),
            qty: i.qty || 0,
            min: i.min || 0,
            cost: i.cost || 0,
            price: i.price || 0,
            last_sale: last[id] ? dkey(last[id]) : undefined
          }))
      };
    }
  },
  item_details: {
    d: 'تفاصيل مادة (بالاسم أو جزء منه أو رمز البطاقة أو الباركود): السعر والتكلفة والمخزون، ومبيعاتها آخر 30 و90 و365 يوم، وآخر بيع، وفواتير المشتريات اللي فيها.',
    p: { query: ['string', 'اسم المادة أو رمز البطاقة أو الباركود'] },
    f: a => {
      const q = String(a.query || '').trim().toLowerCase(),
        M0 = Object.entries(D.items).filter(([, i]) =>
          [i.name, i.tag, i.code].some(v => v != null && String(v).toLowerCase() == q)
        ),
        L = (M0.length ? M0 : Object.entries(D.items).filter(([, i]) => (i.name + ' ' + (i.tag || '') + ' ' + (i.code || '')).toLowerCase().includes(q))).slice(0, 5),
        now = Date.now();
      return L.map(([id, i]) => {
        const sold = d => {
          let n = 0;
          for (const v of Object.values(D.invs))
            if (!v.void && v.ts >= now - d * 864e5) for (const l of v.lines || []) if (l.id == id) n += (v.ret ? -1 : 1) * l.q;
          return n;
        };
        let ls = 0;
        for (const v of Object.values(D.invs)) if (!v.ret && !v.void && v.ts > ls && (v.lines || []).some(l => l.id == id)) ls = v.ts;
        return {
          item: i.name,
          tag: i.tag || '',
          barcode: i.code || '',
          category: aiCat(i),
          price: i.price || 0,
          cost: i.cost || 0,
          qty: i.qty || 0,
          min: i.min || 0,
          sold_30d: sold(30),
          sold_90d: sold(90),
          sold_365d: sold(365),
          last_sale: ls ? dkey(ls) : null,
          purchases: Object.values(D.purchases)
            .filter(p => (p.lines || []).some(l => l.id == id))
            .map(p => ({ no: p.no, date: dkey(p.ts), qty: p.lines.filter(l => l.id == id).reduce((s, l) => s + l.q, 0), cost: (p.lines.find(l => l.id == id) || {}).p }))
        };
      });
    }
  },
  purchases_report: {
    d: 'فواتير المشتريات بفترة: الرقم والتاريخ والمورد وعدد المواد والإجمالي، ومجموع المشتريات. ممكن طلب مواد فاتورة معيّنة برقمها.',
    p: {
      from: ['string', 'من تاريخ YYYY-MM-DD'],
      to: ['string', 'إلى تاريخ YYYY-MM-DD'],
      supplier: ['string', 'اسم المورد (اختياري)'],
      invoice_no: ['number', 'رقم فاتورة لعرض موادها (اختياري)']
    },
    f: a => {
      if (a.invoice_no) {
        const p = Object.values(D.purchases).find(x => x.no == a.invoice_no);
        return p ? { no: p.no, date: dkey(p.ts), supplier: p.sup || '', total: p.total, lines: (p.lines || []).map(l => ({ item: l.n, qty: l.q, cost: l.p })) } : { error: 'ما في فاتورة بهالرقم' };
      }
      const [f, t] = aiRange(a),
        s = (a.supplier || '').trim(),
        L = Object.values(D.purchases).filter(p => p.ts >= f && p.ts < t && (!s || (p.sup || '').includes(s)));
      return {
        count: L.length,
        total: aiR3(L.reduce((x, p) => x + (p.total || 0), 0)),
        invoices: L.sort((a, b) => b.ts - a.ts).map(p => ({ no: p.no, date: dkey(p.ts), supplier: p.sup || '', items: (p.lines || []).length, pieces: (p.lines || []).reduce((x, l) => x + l.q, 0), total: p.total }))
      };
    }
  },
  expenses_and_shifts: {
    d: 'المصاريف وإغلاقات الصندوق بفترة: مجموع المصاريف وتفاصيلها، وكل وردية (الكاش المتوقع والمعدود والفرق).',
    p: { from: ['string', 'من تاريخ YYYY-MM-DD'], to: ['string', 'إلى تاريخ YYYY-MM-DD'] },
    f: a => {
      const [f, t] = aiRange(a),
        E = Object.values(D.expenses || {}).filter(x => x.ts >= f && x.ts < t),
        S = Object.values(D.shifts || {}).filter(x => x.close && x.close >= f && x.close < t);
      return {
        expenses_total: aiR3(E.reduce((s, x) => s + (+x.amt || 0), 0)),
        expenses: E.slice(0, 100).map(x => ({ date: dkey(x.ts), amount: +x.amt || 0, category: x.cat || '', note: x.note || '' })),
        shifts: S.sort((a, b) => b.close - a.close)
          .slice(0, 60)
          .map(x => ({ closed: dkey(x.close), sales: (x.sum || {}).total, cash_expected: x.exp, cash_counted: x.cnt, diff: aiR3((x.cnt || 0) - (x.exp || 0)) }))
      };
    }
  },
  customers: {
    d: 'الزبائن: الديون المستحقة (الذمم) لكل زبون، وعدد الزبائن المسجلين وأكثرهم شراءً.',
    p: { limit: ['number', 'عدد النتائج (افتراضي 20)'] },
    f: a => {
      const n = Math.min(+a.limit || 20, 100),
        st = {};
      for (const i of Object.values(D.invs)) if (i.cp && !i.void) (st[i.cp] = st[i.cp] || { n: 0, t: 0 }), st[i.cp].n++, (st[i.cp].t += (i.ret ? -1 : 1) * i.total);
      return {
        debts_total: aiR3(Object.values(D.custs).reduce((s, c) => s + Math.max(0, c.bal || 0), 0)),
        debts: Object.values(D.custs).filter(c => (c.bal || 0) > 0).sort((a, b) => b.bal - a.bal).slice(0, n).map(c => ({ name: c.name, balance: c.bal })),
        registered_clients: Object.keys(D.clients).length,
        top_clients: Object.entries(st).sort((a, b) => b[1].t - a[1].t).slice(0, n).map(([p, r]) => ({ name: (D.clients[p] || {}).name || '—', invoices: r.n, total: aiR3(r.t) }))
      };
    }
  },
  remember: {
    d: 'احفظ معلومة دائمة تعلّمتها عن إياد أو المحل أو طريقة شغله أو تفضيلاته (مثلاً: الموسم، الموردين، كيف بحب التقارير). بتنحفظ وبتتذكرها بكل المحادثات الجاية.',
    p: { fact: ['string', 'المعلومة بجملة قصيرة واضحة'] },
    f: a => {
      const t = String(a.fact || '').trim().slice(0, 300),
        L = (D.meta.aimem || {}).list || [];
      if (!t) return { error: 'فاضية' };
      if (L.some(x => x.t == t)) return { ok: true, note: 'محفوظة من قبل' };
      put('meta', 'aimem', { list: [...L, { t, ts: Date.now() }].slice(-80) });
      return { ok: true, saved: t };
    }
  },
  forget: {
    d: 'احذف معلومة محفوظة بالذاكرة (لما إياد يصحّحها أو يطلب تنساها). اكتب جزء من نصها.',
    p: { fact: ['string', 'جزء من نص المعلومة'] },
    f: a => {
      const q = String(a.fact || '').trim(),
        L = (D.meta.aimem || {}).list || [],
        N0 = L.filter(x => !q || !x.t.includes(q));
      if (N0.length == L.length) return { error: 'ما لقيتها' };
      put('meta', 'aimem', { list: N0 });
      return { ok: true, removed: L.length - N0.length };
    }
  },
  overview: {
    d: 'نظرة عامة سريعة على البرنامج والبيانات: عدد المواد والأصناف والفواتير، أول وآخر فاتورة، مشاكل البيانات (مواد بدون تكلفة، مخزون سالب، باركود مكرر، أسماء مكررة).',
    p: {},
    f: () => {
      const I = Object.values(D.items),
        V0 = Object.values(D.invs).filter(i => !i.void),
        dup = k => {
          const m = {};
          I.forEach(i => i[k] && (m[i[k]] = (m[i[k]] || 0) + 1));
          return Object.values(m).filter(n => n > 1).length;
        },
        ts = V0.map(i => i.ts);
      return {
        today: tdy(),
        items: I.length,
        categories: Object.keys(D.cats).length,
        sales_invoices: V0.filter(i => !i.ret).length,
        return_invoices: V0.filter(i => i.ret).length,
        purchase_invoices: Object.keys(D.purchases).length,
        first_invoice: ts.length ? dkey(Math.min(...ts)) : null,
        last_invoice: ts.length ? dkey(Math.max(...ts)) : null,
        items_without_cost: I.filter(i => !(i.cost > 0)).length,
        items_negative_stock: I.filter(i => (i.qty || 0) < 0).length,
        negative_pieces: I.reduce((s, i) => s + Math.min(0, i.qty || 0), 0),
        duplicate_barcodes: dup('code'),
        duplicate_names: dup('name'),
        items_without_purchase: pPend().length
      };
    }
  }
};
/* مادة من اسمها أو رمز البطاقة أو الباركود: مطابقة تامة أول، وبعدين جزء من الاسم (لازم تكون وحدة بس) */
const aiFind = q => {
  const t = String(q == null ? '' : q).trim().toLowerCase();
  if (!t) return { err: 'اسم المادة فاضي' };
  const E = Object.entries(D.items),
    X = E.filter(([, i]) => [i.name, i.tag, i.code].some(v => v != null && String(v).toLowerCase() == t));
  if (X.length == 1) return { id: X[0][0], i: X[0][1] };
  const C = X.length ? X : E.filter(([, i]) => (i.name + ' ' + (i.tag || '') + ' ' + (i.code || '')).toLowerCase().includes(t));
  if (C.length == 1) return { id: C[0][0], i: C[0][1] };
  return { err: C.length ? 'في أكثر من مادة: ' + C.slice(0, 8).map(([, i]) => (i.tag ? '#' + i.tag + ' ' : '') + i.name).join('، ') + ' — حدّد برمز البطاقة' : 'ما لقيت مادة اسمها «' + q + '»' };
};
const aiLines = (L, cost) => {
  const ok = [],
    bad = [];
  for (const l of Array.isArray(L) ? L : []) {
    const f = aiFind(l.item);
    if (f.err) bad.push(f.err);
    else if (!(+l.qty > 0) && !(cost === 0 && +l.qty >= 0)) bad.push('كمية غير صحيحة لـ ' + f.i.name);
    else ok.push({ id: f.id, n: f.i.name, tg: f.i.tag || 0, q: +l.qty, p: cost ? +l.cost || f.i.cost || 0 : undefined });
  }
  return { ok, bad };
};
const SCR = { home: 'الرئيسية', pos: 'شاشة البيع', inv: 'فواتير اليوم', items: 'المجموعات والأصناف', buy: 'فواتير المشتريات', stock: 'جرد المواد', stk: 'التصفية الجردية', rep: 'التقارير', acc: 'المحاسبة', box: 'إغلاق الصندوق', cl: 'الزبائن', debt: 'الديون', imp: 'استيراد البيانات', lbl: 'تنسيق الملصق', set: 'الإعدادات' };
/* أدوات التنفيذ: كل وحدة بترجع «اقتراح» بيتنفّذ بس بكبسة من المدير */
const AIX = {
  prepare_purchase_invoice: {
    d: 'تجهيز فاتورة مشتريات جديدة (المورد والتاريخ والمواد بالكمية والتكلفة). بتنفتح بشاشة المشتريات ليراجعها المدير ويحفظها بإيده.',
    p: {
      supplier: ['string', 'اسم المورد (اختياري)'],
      date: ['string', 'تاريخ الفاتورة YYYY-MM-DD (افتراضي اليوم)'],
      lines: ['array', 'المواد', { item: ['string', 'اسم المادة أو رمز البطاقة'], qty: ['number', 'الكمية'], cost: ['number', 'تكلفة القطعة (افتراضي آخر تكلفة)'] }]
    },
    mk: a => {
      const r = aiLines(a.lines, 1);
      if (!r.ok.length) return { error: r.bad.join(' | ') || 'ما في مواد' };
      return { t: 'فاتورة مشتريات جديدة — ' + r.ok.length + ' مادة بقيمة ' + M(r.ok.reduce((s, l) => s + l.q * l.p, 0)), rows: r.ok.map(l => [l.n, N(l.q) + ' × ' + M(l.p)]), b: 'افتح الفاتورة للمراجعة', x: { sup: a.supplier || '', d: String(a.date || tdy()).slice(0, 10), L: r.ok }, warn: r.bad };
    },
    run: x => {
      A.tab({ id: 'buy' });
      A.pnewi();
      V.pc = x.L.map(l => ({ id: l.id, tg: l.tg, n: l.n, q: l.q, p: l.p }));
      V.pp = {};
      V.pc.forEach(l => (V.pp[l.id] = String(l.p)));
      V.ps = x.sup;
      V.pd = x.d;
      render(true);
      return 'فُتحت الفاتورة — راجعها واضغط حفظ';
    }
  },
  update_item: {
    d: 'تعديل مادة: سعر البيع، التكلفة، حد التنبيه، أو الاسم. بيطلع للمدير القيم القديمة والجديدة ليوافق.',
    p: { item: ['string', 'اسم المادة أو رمز البطاقة'], price: ['number', 'سعر البيع الجديد'], cost: ['number', 'التكلفة الجديدة'], min: ['number', 'حد التنبيه الجديد'], name: ['string', 'الاسم الجديد'] },
    mk: a => {
      const f = aiFind(a.item);
      if (f.err) return { error: f.err };
      const ch = {},
        rows = [];
      for (const [k, l, mon] of [['price', 'سعر البيع', 1], ['cost', 'التكلفة', 1], ['min', 'حد التنبيه'], ['name', 'الاسم']])
        if (a[k] != null && a[k] !== '' && a[k] !== f.i[k]) {
          if (k != 'name' && !(+a[k] >= 0)) return { error: l + ' غير صحيح' };
          ch[k] = k == 'name' ? String(a[k]).trim() : +a[k];
          rows.push([l, (mon ? M(f.i[k] || 0) : e(String(f.i[k] ?? ''))) + ' ← ' + (mon ? M(ch[k]) : e(String(ch[k])))]);
        }
      if (!rows.length) return { error: 'ما في تغيير' };
      return { t: 'تعديل مادة: ' + f.i.name, rows, b: 'تطبيق التعديل', x: { id: f.id, ch } };
    },
    run: x => {
      if (!D.items[x.id]) return 'المادة لم تعد موجودة';
      put('items', x.id, { ...D.items[x.id], ...x.ch });
      return 'تم التعديل ✓';
    }
  },
  add_stock_count: {
    d: 'إضافة كميات معدودة لجلسة «مساعد الجرد الذكي» بشاشة جرد المواد (المادة والعدد). المدير بيوافق، وبعدين بيكمّل الجرد من الشاشة.',
    p: { lines: ['array', 'المواد المعدودة', { item: ['string', 'اسم المادة أو رمز البطاقة'], qty: ['number', 'العدد'] }] },
    mk: a => {
      const r = aiLines(a.lines, 0);
      if (!r.ok.length) return { error: r.bad.join(' | ') || 'ما في مواد' };
      return { t: 'إضافة ' + r.ok.length + ' سطر لجلسة الجرد', rows: r.ok.map(l => [l.n, N(l.q)]), b: 'أضف للجرد', x: { L: r.ok }, warn: r.bad };
    },
    run: x => {
      V.quiet = true;
      try {
        x.L.forEach(l => put('meta', 'js_' + uid(), { t: 'المساعد الذكي', rest: l.n, q: l.q, id: l.id, c: [l.id], how: 'المساعد', ts: Date.now(), by: V.staff ? V.staff.name : '' }));
      } finally {
        V.quiet = false;
      }
      A.tab({ id: 'stock' });
      return 'أُضيفت إلى جلسة الجرد ✓';
    }
  },
  open_screen: {
    d: 'فتح شاشة بالبرنامج: ' + Object.entries(SCR).map(([k, v]) => k + '=' + v).join('، '),
    p: { screen: ['string', 'اسم الشاشة (المفتاح)'] },
    mk: a => (SCR[a.screen] ? { t: 'فتح شاشة: ' + SCR[a.screen], rows: [], b: 'افتح', x: { s: a.screen } } : { error: 'ما في شاشة هيك' }),
    run: x => {
      A.tab({ id: x.s });
      return 'فُتحت الشاشة';
    }
  }
};
const aiDP = p =>
  Object.fromEntries(
    Object.entries(p).map(([k, [ty, d, sub]]) => [
      k,
      ty == 'array' ? { type: 'ARRAY', description: d, items: { type: 'OBJECT', properties: aiDP(sub) } } : { type: ty.toUpperCase(), description: d }
    ])
  );
const aiDecl = () =>
  Object.entries({ ...AIT, ...AIX }).map(([name, t]) =>
    /* أداة بدون مدخلات: من غير parameters (Gemini ما بيقبل OBJECT فاضي) */
    Object.keys(t.p).length ? { name, description: t.d, parameters: { type: 'OBJECT', properties: aiDP(t.p) } } : { name, description: t.d }
  );
const aiSys = () =>
  `أنت «مساعد POS»، مساعد ذكي جوّا برنامج POS لمحل ملابس رجالي (طبربور، عمّان، الأردن). صاحب المحل اسمه إياد.
اليوم ${tdy()}. العملة دينار أردني (JD) بثلاث خانات عشرية. احكي بالعربي باللهجة الأردنية، ببساطة ووضوح ومن غير مصطلحات تقنية.
قواعد:
- أي رقم أو تقرير لازم يجي من الأدوات (اطلبها، وممكن أكثر من أداة). لا تخترع أرقام أبداً، وإذا ما في أداة بتجيب المعلومة احكي هيك.
- بتقدر تجهّز تنفيذ (فاتورة مشتريات، تعديل مادة، إضافة للجرد، فتح شاشة) بأدوات التنفيذ: كل وحدة بتطلع كرت بالمحادثة وإياد بيكبس الزر لينفّذ — ما في إشي بيتنفّذ لحاله. احكيله إنه الكرت جاهز.
- الحذف والأشياء الحساسة (حذف فواتير، تصفير، إعدادات الدخول) ما بتعملها: دلّه على الشاشة والخطوات.
- لما تعرض أرقام كثيرة استعمل جدول (Markdown) قصير وواضح، وبعده خلاصة بنقطتين أو ثلاث: شو يعني هالرقم وشو بنصح.
- الربح محسوب من تكلفة المادة وقت البيع؛ في مواد بدون تكلفة فالربح بيطلع أعلى من الحقيقي — نبّه إذا أثّرت.
- لما يطلب دراسة أو اقتراحات: حلّل البيانات بالأدوات (المواسم، الأصناف الرابحة، الراكد، أوقات الذروة، الهوامش) واقترح خطوات عملية للمحل، وتحسينات للبرنامج نفسه إذا لزم.
عن البرنامج (القائمة الجانبية): الرئيسية؛ شاشة البيع (باركود، خصم، مرتجع، كاش/فيزا/CliQ/دين)؛ فواتير اليوم؛ المرتجعات وفواتير المبيعات وسجل الفواتير؛ الأرشيف؛
المجموعات والأصناف (المواد والأسعار)؛ فواتير المشتريات (فاتورة جديدة بتزيد المخزون وبتحدّث متوسط التكلفة، تعديل، استرجاع نسخة قبل التعديل، نموذج واستيراد وتصدير Excel)؛
جرد المواد (مساعد جرد بالصوت أو الكتابة) والتصفية الجردية (جرد فعلي كامل)؛ ملصقات الباركود؛ استيراد البيانات؛ التقارير (ملخص المبيعات، حركة المادة، الحركة اليومية)؛
المحاسبة (أرباح وخسائر، مصاريف، مخزون وذمم)؛ مؤشر المبيعات؛ إغلاق الصندوق؛ الزبائن والديون؛ الإعدادات (الثيمات، المستخدمين والصلاحيات، رموز الدخول، النسخ الاحتياطي، الربط مع Supabase وFirebase).
الخصم بيتوزّع على أسعار الأسطر. البيانات بتتزامن مع السحابة وبتنحفظ نسخة احتياطية عند إغلاق الصندوق.
إنت مساعد إياد الرئيسي وبتتعلّم معه: لما يحكيلك معلومة دائمة عنه أو عن المحل أو تفضيلاته أو يصحّحلك إشي، احفظها بأداة remember (أو احذفها بـ forget) من غير ما تسأل، واستعمل اللي بتعرفه بإجاباتك.
لما توصلك رسالة صوتية: ابدأ ردّك بسطر «🎤 فهمت:» وبعده ملخص قصير لشو انحكى، وبعدين جاوب. إذا التسجيل مش واضح احكي هيك.
ردودك ممكن تنقرأ بصوت، فخلّي الكلام طبيعي ومباشر.
${(() => {
  const L = (D.meta.aimem || {}).list || [];
  return L.length ? 'اللي بتعرفه عن إياد والمحل (ذاكرتك):\n' + L.map(x => '- ' + x.t).join('\n') : 'ذاكرتك لسا فاضية.';
})()}`;
/* ── الاتصال مع Gemini ── */
const aiCfg = () => D.meta.ai || {};
async function aiPost(path, body) {
  const r = await fetch(AIU + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': aiCfg().k },
    body: body ? JSON.stringify(body) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = (j.error && j.error.message) || 'HTTP ' + r.status;
    throw Object.assign(new Error(m), { code: r.status });
  }
  return j;
}
/* أفضل نموذج Flash مجاني متاح بالحساب (الأسماء بتتغيّر مع الوقت، فبنسأل Google) */
async function aiPick() {
  const j = await aiPost('models?pageSize=200'),
    L = (j.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /flash/.test(m.name) && !/image|tts|audio|live|embed|thinking-exp/.test(m.name))
      .map(m => m.name.replace('models/', ''));
  const sc = n => (/lite/.test(n) ? 0 : 2) + (/preview|exp/.test(n) ? 0 : 1) + parseFloat((n.match(/(\d+(\.\d+)?)/) || [0, 0])[1]) * 10;
  L.sort((a, b) => sc(b) - sc(a));
  return L;
}
async function aiAsk(q, au) {
  const H = V.aiH;
  H.push({ role: 'user', parts: au ? [{ text: q }, { inlineData: { mimeType: 'audio/wav', data: au } }] : [{ text: q }] });
  aiStore();
  /* v306: إذا النموذج مضغوط عند Google (503 «high demand») بنجرّب النموذج اللي بعده بالقائمة، ونعيد السؤال من أوله
     (عشان ما نخلط خطوات نموذجين). النموذج اللي زبط بيضل لباقي الجلسة (V.aiM) */
  const h0 = H.length,
    c0 = aiCfg();
  let ML = [...new Set([V.aiM, c0.m, ...(c0.ms || [])].filter(Boolean))],
    mi = 0,
    busy = 0;
  if (!ML.length) ML = ['gemini-flash-latest'];
  for (let k = 0; k < 10; k++) {
    let j;
    try {
      j = await aiPost('models/' + ML[mi] + ':generateContent', {
        systemInstruction: { parts: [{ text: aiSys() }] },
        contents: H.slice(-40),
        tools: [{ functionDeclarations: aiDecl() }],
        generationConfig: { temperature: 0.3 }
      });
    } catch (x) {
      if ([500, 502, 503, 504].includes(x.code) || /high demand|overloaded|unavailable/i.test(x.message)) {
        if (ML.length < 2 && !busy) ML = [...new Set([...ML, ...(await aiPick().catch(() => []))])];
        busy++;
        if (busy > ML.length + 1) throw Object.assign(new Error('خوادم Google مشغولة حالياً — حاول بعد دقائق'), { code: 503 });
        mi = (mi + 1) % ML.length;
        H.splice(h0);
        V.aiSt = 'النموذج مشغول — جارٍ تجربة نموذج آخر…';
        aiDraw();
        await new Promise(r => setTimeout(r, busy > ML.length - 1 ? 8000 : 1200));
        continue;
      }
      if (x.code == 429 && k < 2) {
        V.aiSt = 'الخطة المجانية مشغولة — إعادة المحاولة بعد قليل…';
        aiDraw();
        await new Promise(r => setTimeout(r, 15000));
        continue;
      }
      throw x;
    }
    const c = (j.candidates || [])[0],
      parts = (c && c.content && c.content.parts) || [];
    if (!parts.length) throw new Error(c && c.finishReason ? 'لا يوجد رد (' + c.finishReason + ')' : 'لا يوجد رد');
    H.push({ role: 'model', parts });
    V.aiM = ML[mi];
    const calls = parts.filter(p => p.functionCall);
    if (!calls.length) {
      /* الصوت ما بنبعثه مرة ثانية (حجمه كبير): بعد ما انفهم بيضل مكانه علامة */
      H.forEach(m => (m.parts = m.parts.filter(p => !p.inlineData)));
      aiStore();
      aiSay(parts.map(p => p.text || '').join(' '));
      return;
    }
    V.aiSt = 'جارٍ الحساب: ' + calls.map(p => p.functionCall.name).join('، ') + '…';
    aiDraw();
    H.push({
      role: 'user',
      parts: calls.map(p => {
        const n = p.functionCall.name,
          t = AIT[n],
          x = AIX[n];
        let r;
        try {
          if (x) {
            const o = x.mk(p.functionCall.args || {});
            if (o.error) r = o;
            else {
              const pid = uid();
              V.aiP[pid] = { k: n, ...o };
              r = { status: 'proposed_waiting_for_user_button', pid, summary: o.t, skipped: o.warn && o.warn.length ? o.warn : undefined };
            }
          } else r = t ? t.f(p.functionCall.args || {}) : { error: 'أداة غير معروفة' };
        } catch (x) {
          r = { error: String(x.message || x) };
        }
        return { functionResponse: { name: p.functionCall.name, response: { result: r } } };
      })
    });
  }
  throw new Error('استغرق المساعد وقتاً طويلاً — جرّب سؤالاً أبسط');
}
/* المحادثة على الجهاز (النصوص بس، آخر 60 رسالة) */
function aiStore() {
  try {
    localStorage.setItem('aich', JSON.stringify(V.aiH.slice(-60).map(m => ({ ...m, parts: m.parts.filter(p => !p.inlineData) }))));
    localStorage.setItem('aicp', JSON.stringify(V.aiP));
  } catch (x) {}
}
function aiLoad() {
  if (V.aiH) return;
  try {
    V.aiH = JSON.parse(localStorage.getItem('aich') || '[]');
    V.aiP = JSON.parse(localStorage.getItem('aicp') || '{}');
  } catch (x) {
    V.aiH = [];
    V.aiP = {};
  }
  /* المحادثة لازم تبدأ برسالة من المستخدم */
  while (V.aiH.length && !(V.aiH[0].role == 'user' && V.aiH[0].parts.some(p => p.text))) V.aiH.shift();
}
/* Markdown بسيط وآمن: النص بينهرب أول، وبعدين جداول وعناوين وقوائم وغامق */
const aiMd = s => {
  const out = [],
    L = e(s).split('\n');
  let tb = null,
    ul = null;
  const fl = () => {
    if (tb) out.push('<div class=aitw><table class=ptb>' + tb.map((r, k) => '<tr>' + r.map(c => (k ? '<td>' : '<th>') + c + (k ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table></div>');
    if (ul) out.push('<ul>' + ul.map(x => '<li>' + x + '</li>').join('') + '</ul>');
    tb = ul = null;
  };
  for (const r of L) {
    const t = r.trim();
    if (/^\|.*\|$/.test(t)) {
      if (ul) fl();
      if (/^\|[\s:|-]+\|$/.test(t)) continue;
      (tb = tb || []).push(t.slice(1, -1).split('|').map(c => c.trim()));
    } else if (/^([-*•]|\d+[.)])\s+/.test(t)) {
      if (tb) fl();
      (ul = ul || []).push(t.replace(/^([-*•]|\d+[.)])\s+/, ''));
    } else {
      fl();
      if (/^#{1,4}\s/.test(t)) out.push('<h4>' + t.replace(/^#+\s/, '') + '</h4>');
      else if (t) out.push('<p>' + t + '</p>');
    }
  }
  fl();
  return out.join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
};
/* ── الصوت: تسجيل أو ملف ← WAV أحادي 16kHz (Gemini بيقبل WAV؛ المتصفح بيسجّل webm) ── */
async function aiWav(blob) {
  const C = new (window.AudioContext || window.webkitAudioContext)(),
    b = await C.decodeAudioData(await blob.arrayBuffer());
  C.close && C.close();
  const R0 = 16000,
    n = Math.min(Math.floor(b.duration * R0), R0 * 600),
    O = new OfflineAudioContext(1, Math.max(n, 1), R0),
    src = O.createBufferSource();
  src.buffer = b;
  src.connect(O.destination);
  src.start();
  const d = (await O.startRendering()).getChannelData(0),
    v = new DataView(new ArrayBuffer(44 + d.length * 2)),
    w = (o, t) => [...t].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
  w(0, 'RIFF');
  v.setUint32(4, 36 + d.length * 2, true);
  w(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, R0, true);
  v.setUint32(28, R0 * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, d.length * 2, true);
  for (let k = 0; k < d.length; k++) v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, d[k])) * 0x7fff, true);
  const u = new Uint8Array(v.buffer);
  let s = '';
  for (let k = 0; k < u.length; k += 0x8000) s += String.fromCharCode.apply(null, u.subarray(k, k + 0x8000));
  return [btoa(s), b.duration];
}
async function aiVoice(blob, nm) {
  if (V.aiBusy) return;
  let au, dur;
  try {
    [au, dur] = await aiWav(blob);
  } catch (x) {
    return toast('تعذّرت قراءة الملف الصوتي');
  }
  A.aisend({ au, q: '🎤 ' + (nm || 'رسالة صوتية') + ' (' + Math.round(dur) + ' ث)' });
}
/* قراءة الرد بصوت المتصفح (عربي)؛ بيشتغل إذا مفعّل على هالجهاز */
function aiSay(t) {
  if (localStorage.getItem('aitts') != '1' || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const x = String(t || '')
    .replace(/^\s*\|.*$/gm, '')
    .replace(/[*#`|>_-]{1,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1500);
  if (!x) return;
  const u = new SpeechSynthesisUtterance(x),
    vs = speechSynthesis.getVoices().filter(v => /^ar/i.test(v.lang));
  u.lang = 'ar-JO';
  if (vs.length) u.voice = vs.find(v => /JO|Natural|Online/i.test(v.lang + v.name)) || vs[0];
  u.rate = 1;
  speechSynthesis.speak(u);
}
const AIQ = ['ملخص مبيعات هذا الشهر مقارنة بالشهر الماضي', 'ما أكثر 10 مواد مبيعاً في آخر 3 أشهر؟', 'ما المواد الراكدة التي لم تُبع منذ أكثر من 90 يوماً؟', 'ادرس وضع المحل واقترح تحسينات'];
function aiMsgs() {
  const H = V.aiH || [];
  const L = [];
  for (const m of H) {
    if (m.parts.some(p => p.text))
      L.push(`<div data-noi18n class="aim ${m.role == 'user' ? 'me' : 'bot'}">${m.role == 'user' ? e(m.parts.map(p => p.text || '').join('')) : aiMd(m.parts.map(p => p.text || '').join(''))}</div>`);
    for (const p of m.parts) {
      const pid = p.functionResponse && ((p.functionResponse.response || {}).result || {}).pid,
        c = pid && V.aiP[pid];
      if (c)
        L.push(
          `<div data-noi18n class="aim bot aicd"><b>${e(c.t)}</b>${c.rows.length ? '<div class=aitw><table class=ptb>' + c.rows.map(r => '<tr><td>' + e(r[0]) + '</td><td>' + r[1] + '</td></tr>').join('') + '</table></div>' : ''}` +
            `${c.warn && c.warn.length ? '<p class=bad>لم يُضف: ' + e(c.warn.join(' | ')) + '</p>' : ''}` +
            (c.done ? `<p class=ok>✓ ${e(c.done)}</p>` : `<div class=btns><button class=pri data-a=aido data-id=${pid}>${e(c.b)}</button><button data-a=aino data-id=${pid}>إلغاء</button></div>`) +
            `</div>`
        );
    }
  }
  if (!L.length)
    L.push(
      `<div class=aie><p>مرحباً! أنا مساعد البرنامج. اسألني عن المبيعات والمشتريات والمخزون والجرد، أو اطلب دراسة واقتراحات.</p><div class=aiqs>${AIQ.map(q => `<button data-a=aiqk data-q="${e(q)}">${e(q)}</button>`).join('')}</div></div>`
    );
  if (V.aiBusy) L.push(`<div data-noi18n class="aim bot aiw"><span class=aidot></span>${e(V.aiSt || 'جارٍ التفكير…')}</div>`);
  return L.join('');
}
function aiDraw() {
  const b = $('#ail');
  if (!b) return;
  b.innerHTML = aiMsgs();
  b.scrollTop = b.scrollHeight;
  const s = $('#aisend');
  if (s) s.disabled = !!V.aiBusy;
}
function ai() {
  if (!V.admOk)
    return `<div class=card><h3>المساعد الذكي</h3><p class=mut>يطّلع المساعد على الأرباح والتكاليف، لذلك يتطلب الدخول للإعدادات أولاً.</p><div class=btns><button class=pri data-a=tab data-id=set>الدخول للإعدادات</button></div></div>`;
  aiLoad();
  const c = aiCfg();
  if (!c.k || V.aiSet)
    return (
      `<div class="card aiset"><h3>إعداد المساعد الذكي</h3><p>يعمل المساعد على Gemini من Google بالخطة المجانية. للإعداد:</p>` +
      `<ol><li>افتح <b dir=ltr>aistudio.google.com/apikey</b> وسجّل الدخول بحساب Google.</li><li>اضغط <b>Create API key</b> وانسخ المفتاح.</li><li>الصقه هنا واضغط «حفظ وتجربة».</li></ol>` +
      `<p class=bad>تنبيه: في الخطة المجانية قد تستخدم Google الأسئلة والأرقام المرسلة لتحسين خدماتها. لا تُرسل أرقام هواتف الزبائن.</p>` +
      `<input id=aik type=password autocomplete=off placeholder="مفتاح Gemini API" value="${e(c.k || '')}">` +
      `<div class=btns><button class=pri data-a=aisave>حفظ وتجربة</button>${c.k ? '<button data-a=aisetx>رجوع للمحادثة</button><button class=bad data-a=aidel>حذف المفتاح</button>' : ''}</div>` +
      `${V.aiErr ? '<p class=bad>' + e(V.aiErr) + '</p>' : ''}</div>` +
      (() => {
        const L = (D.meta.aimem || {}).list || [];
        return (
          `<div class="card aiset"><h3>ما تعلّمه المساعد (${L.length})</h3><p class=mut>يحفظ المساعد المعلومات الدائمة التي تخبره بها، ويستخدمها في كل محادثة. يمكنك حذف أي منها.</p>` +
          (L.length ? `<div data-noi18n>${L.map((x, k) => `<div class=kv><span>${e(x.t)}</span><button class=bad data-a=aimdel data-i=${k}>حذف</button></div>`).join('')}</div>` : '<p class=mut>لا شيء بعد.</p>') +
          `</div>`
        );
      })()
    );
  return (
    `<div class="card aic"><div class=aih><h3>المساعد الذكي</h3><span class=mut dir=ltr>${e(V.aiM || c.m || '')}</span><span style="flex:1"></span>` +
    `<button data-a=aitts class="${localStorage.getItem('aitts') == '1' ? 'on' : ''}" title="قراءة الردود بصوت">🔊 قراءة الردود</button><button data-a=aiclr>محادثة جديدة</button><button data-a=aiseto>الإعدادات</button></div>` +
    `<div id=ail class=ail>${aiMsgs()}</div>${V.aiErr ? '<p class=bad>' + e(V.aiErr) + '</p>' : ''}` +
    `<div class=aiin><textarea id=aiq rows=2 placeholder="اكتب سؤالك… (Enter للإرسال، Shift+Enter لسطر جديد)">${e(V.aiQ || '')}</textarea>` +
    `<button id=aimic class="${V.aiRec ? 'bad' : ''}" data-a=aimic title="تسجيل صوتي">${V.aiRec ? '⏹ إيقاف وإرسال' : '🎙 تسجيل'}</button>` +
    `<label class=aifl title="إرسال ملف صوتي (مثل تسجيل واتساب)">📎 ملف صوتي<input id=aiaf type=file accept="audio/*" hidden></label>` +
    `<button class=pri id=aisend${V.aiBusy ? ' disabled' : ''} data-a=aisend>إرسال</button></div></div>`
  );
}
Object.assign(A, {
  aisend: async d => {
    const t = $('#aiq'),
      au = d && d.au,
      q = au ? d.q : ((t && t.value) || '').trim();
    if (!q || V.aiBusy) return;
    if (!au) {
      V.aiQ = '';
      if (t) t.value = '';
    }
    if (window.speechSynthesis) speechSynthesis.cancel();
    V.aiErr = '';
    V.aiBusy = true;
    V.aiSt = '';
    aiDraw();
    try {
      await aiAsk(q, au);
    } catch (x) {
      V.aiErr =
        x.code == 400 || x.code == 403
          ? 'المفتاح غير صالح أو غير مسموح — راجعه من «الإعدادات» (' + x.message + ')'
          : x.code == 503
            ? 'خوادم Google مشغولة حالياً — حاول بعد دقائق.'
            : x.code == 429
            ? 'تم بلوغ حد الخطة المجانية — حاول بعد دقيقة، أو غداً إذا انتهى حد اليوم.'
            : 'حدث خطأ: ' + (x.message || x);
      /* السؤال اللي ما انجاوب بيرجع للخانة، والمحادثة بترجع زي ما كانت قبله */
      const k = V.aiH.map(m => m.parts.some(p => p.text == q) && m.role == 'user').lastIndexOf(true);
      if (k >= 0) V.aiH.splice(k);
      if (!au) V.aiQ = q;
      aiStore();
    }
    V.aiBusy = false;
    if (V.tab == 'ai') render(true);
    const n = $('#aiq');
    if (n) n.focus();
    aiDraw();
  },
  aido: d => {
    const c = V.aiP[d.id];
    if (!c || c.done) return;
    c.done = AIX[c.k].run(c.x);
    aiStore();
    render(true);
  },
  aino: d => {
    const c = V.aiP[d.id];
    if (!c || c.done) return;
    c.done = 'أُلغي';
    aiStore();
    render(true);
  },
  aimic: async () => {
    if (V.aiRec) return V.aiRec.stop();
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('التسجيل غير مدعوم في هذا المتصفح');
    let st;
    try {
      st = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (x) {
      return toast('لم يُسمح باستخدام الميكروفون');
    }
    const ch = [],
      r = new MediaRecorder(st);
    r.ondataavailable = ev => ev.data.size && ch.push(ev.data);
    r.onstop = () => {
      st.getTracks().forEach(t => t.stop());
      clearTimeout(V.aiRecT);
      V.aiRec = null;
      render(true);
      if (ch.length) aiVoice(new Blob(ch, { type: r.mimeType }), 'رسالة صوتية');
    };
    r.start();
    V.aiRec = r;
    /* حد 5 دقائق للتسجيل */
    V.aiRecT = setTimeout(() => r.state == 'recording' && r.stop(), 300000);
    render(true);
  },
  aitts: () => {
    const on = localStorage.getItem('aitts') != '1';
    localStorage.setItem('aitts', on ? '1' : '');
    if (!on && window.speechSynthesis) speechSynthesis.cancel();
    if (on && window.speechSynthesis && !speechSynthesis.getVoices().some(v => /^ar/i.test(v.lang)))
      toast('لا يوجد صوت عربي مثبّت في الجهاز — أضِفه من إعدادات ويندوز (الوقت واللغة ← الكلام)');
    render(true);
  },
  aimdel: d => {
    const L = [...((D.meta.aimem || {}).list || [])];
    L.splice(+d.i, 1);
    put('meta', 'aimem', { list: L });
    render(true);
  },
  aiqk: d => {
    const t = $('#aiq');
    if (t) t.value = d.q;
    A.aisend();
  },
  aiclr: () => {
    V.aiH = [];
    V.aiP = {};
    V.aiErr = '';
    aiStore();
    render(true);
  },
  aiseto: () => {
    V.aiSet = true;
    V.aiErr = '';
    render(true);
  },
  aisetx: () => {
    V.aiSet = false;
    V.aiErr = '';
    render(true);
  },
  aisave: async () => {
    const k = (($('#aik') || {}).value || '').trim();
    if (!k) return toast('الصق المفتاح أولاً');
    const old = aiCfg();
    D.meta.ai = { ...old, k };
    try {
      const L = await aiPick();
      if (!L.length) throw new Error('لا يوجد نموذج Flash متاح في هذا الحساب');
      put('meta', 'ai', { k, m: L[0], ms: L.slice(0, 6) });
      V.aiSet = false;
      V.aiErr = '';
      toast('المساعد جاهز ✓');
    } catch (x) {
      D.meta.ai = old;
      V.aiErr = 'تعذّر الحفظ: ' + (x.message || x);
    }
    render(true);
  },
  aidel: () =>
    sure('حذف مفتاح المساعد', 'هل تريد حذف مفتاح Gemini؟ سيتوقف المساعد حتى تضيف مفتاحاً جديداً.', 'نعم، احذف', () => {
      put('meta', 'ai', {});
      V.aiSet = false;
      render(true);
    })
});
document.addEventListener('keydown', ev => {
  if (ev.target && ev.target.id == 'aiq' && ev.key == 'Enter' && !ev.shiftKey && !ev.isComposing) {
    ev.preventDefault();
    A.aisend();
  }
});
document.addEventListener('input', ev => {
  if (ev.target && ev.target.id == 'aiq') V.aiQ = ev.target.value;
});
document.addEventListener('change', ev => {
  const f = ev.target && ev.target.id == 'aiaf' && ev.target.files[0];
  if (!f) return;
  ev.target.value = '';
  if (f.size > 25e6) return toast('الملف كبير — الحد 25 ميغابايت');
  aiVoice(f, f.name);
});
