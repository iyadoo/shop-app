/* ===== كتلة 41 ===== */
/* v221: مراجعة محاسبية — مصاريف الصندوق، إلغاء الفاتورة بدل حذفها، قفل الصناديق المسكّرة، متوسط التكلفة المرجّح، تنبيهات البيع */
(function () {
  /* ١) مصاريف من الصندوق */
  window.bxE = id => {
    let t = 0;
    for (const x of Object.values(D.expenses || {})) if (x && x.box && x.sh == id) t += +x.amt || 0;
    return Math.round(t * 1000) / 1000;
  };
  A.bxexp = () => {
    const c = curShift();
    if (!c) return toast('الصندوق مغلق');
    ask(
      'مصروف من الصندوق',
      [
        ['c', 'البند (توصيل، ضيافة، أغراض…)', 'text', ''],
        ['a', 'المبلغ (' + CUR + ')', 'number', ''],
        ['n', 'ملاحظة (اختياري)', 'text', '']
      ],
      o => {
        if (!o.c || !(o.a > 0)) return toast('اكتب البند والمبلغ');
        put('expenses', uid(), {
          ts: Date.now(),
          cat: o.c.trim(),
          amt: +o.a,
          note: (o.n || '').trim(),
          sh: c[0],
          box: 1,
          ...(V.staff ? { by: V.staff.name } : {})
        });
        toast('خُصم ' + M(+o.a) + ' من الصندوق');
      }
    );
  };
  /* ٢) إلغاء الفاتورة بدل الحذف — الرقم بيضل محجوز */
  /* isClosed صار بـ js-04-core.js */
  function voidInv(id, after) {
    const i = D.invs[id];
    if (!i) return toast('الفاتورة غير موجودة');
    if (i.void) return toast('هذه الفاتورة ملغاة مسبقاً');
    /* v374: فاتورة رصيد انصرف منها ما بتنلغي (الزبون أخذ بضاعة عليها) */
    const vx = i.vc && vGet(id);
    if (vx && vx.used > 0) return toast('لا يمكن إلغاء فاتورة الرصيد: الزبون استخدم منها ' + M(vx.used));
    const kind = i.ret ? 'المرتجع' : 'الفاتورة';
    cdel(
      'إلغاء ' +
        kind +
        ' رقم ' +
        i.no +
        ' (' +
        M(i.total) +
        ')؟ ستعود المواد إلى المخزون' +
        (isClosed(i) ? '، ولا يتغيّر تقرير إغلاق الصندوق المغلق' : ' ويُخصم المبلغ من الصندوق الحالي') +
        '. يبقى الرقم محجوزاً وتُكتب عليها "ملغاة". لا يمكن التراجع.',
      () => {
        V.quiet = true;
        try {
          const g = i.ret ? -1 : 1;
          for (const l of i.lines || []) {
            const it = D.items[l.id];
            if (it) put('items', l.id, { ...it, qty: (it.qty || 0) + g * (+l.q || 0) });
          }
          const lg = (D.meta.dlog || {}).list || [];
          put('meta', 'dlog', {
            list: [{ at: Date.now(), by: V.staff ? V.staff.name : '', id, inv: i, void: 1 }, ...lg].slice(0, 50)
          });
          put('invs', id, {
            ...i,
            void: 1,
            vt: Date.now(),
            vby: V.staff ? V.staff.name : '',
            vo: { lines: i.lines, total: i.total, pay: i.pay, disc: i.disc || 0, cust: i.cust || '' },
            lines: [],
            total: 0,
            pay: {},
            disc: 0,
            cust: ''
          });
        } finally {
          V.quiet = false;
        }
        if (V.pe == id) {
          V.pe = null;
          V.cart = [];
        }
        toast('تم إلغاء ' + kind + ' رقم ' + i.no);
        if (after) after();
        else render(true);
      }
    );
  }
  window.voidInv = voidInv;
  A.ivdelf = () => {
    const F = V.F;
    if (!F || !F.id || F.k == 'pur') return;
    if (typeof can == 'function' && !can('edit')) return noPerm();
    const id = F.id;
    voidInv(id, () => {
      try {
        ivOpen(F.k, id);
      } catch (x) {
        render(true);
      }
    });
  };
  /* ٣ و٤ و٥: مدموجين بالأصل (A.invdel/iedit بـ js-04-invoices.js، A.psave بـ js-04-buy.js، A.add/addq/inc بـ js-04-pos.js، A.ivsave بـ js-11، و put بـ js-04-save.js) */
  /* ٦) شكل الفاتورة الملغاة + إخفاء الديون */
  const css = `.vban{margin:0 0 10px;padding:10px 14px;border-radius:14px;background:rgba(255,59,48,.1);color:#d70015;font-weight:600}`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
  /* render مدموج بـ js-04-core.js */
})();
