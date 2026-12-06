/* ===== كتلة 43 ===== */
/* v228: الدفعة 3 — سجل تدقيق دائم، فحص النسخ الاحتياطية، منع البيع تحت الصفر (اختياري)، رسالة خطأ واضحة للمزامنة */
(function () {
  const uid2 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const who = () => (V.staff ? V.staff.name : '');
  /* ١) سجل تدقيق دائم على Supabase (مجموعة _audit، ما بتنمسح ولا بتنقص) */
  let lastA = '',
    lastT = 0;
  window.auditLog = (type, o) => {
    try {
      if (!db) return;
      const key = type + '|' + (o && o.ref);
      if (key === lastA && Date.now() - lastT < 2000) return;
      lastA = key;
      lastT = Date.now();
      db.collection('_audit')
        .doc(uid2())
        .set({ at: Date.now(), by: who(), type, ...o });
    } catch (x) {
      console.warn('audit', x);
    }
  };
  /* put و del مدموجين بـ js-04-save.js (auditPut) */
  const TY = {
    inv_void: 'إلغاء فاتورة',
    inv_delete: 'حذف فاتورة',
    inv_edit: 'تعديل فاتورة',
    pur_edit: 'تعديل مشتريات',
    pur_delete: 'حذف مشتريات',
    item_edit: 'تعديل مادة',
    delete_items: 'حذف مادة',
    delete_invs: 'حذف فاتورة',
    delete_purchases: 'حذف مشتريات',
    delete_expenses: 'حذف مصروف',
    shift_reclose: 'إعادة إغلاق صندوق'
  };
  const desc = x => {
    if (x.type == 'item_edit')
      return (
        e(x.name || '') +
        ': ' +
        Object.entries(x.ch || {})
          .map(
            ([k, v]) =>
              (({ price: 'السعر', cost: 'التكلفة', name: 'الاسم', code: 'الكود' })[k] || k) +
              ' ' +
              e(String(v[0] ?? '')) +
              ' ← ' +
              e(String(v[1] ?? ''))
          )
          .join('، ')
      );
    const b = x.before || {};
    if (x.type == 'inv_edit')
      return 'فاتورة #' + e(String(x.no || '')) + ': ' + M(b.total || 0) + ' ← ' + M((x.after || {}).total || 0);
    if (b && b.no != null)
      return (b.ret ? 'مرتجع' : 'فاتورة') + ' #' + e(String(b.no)) + ' — ' + M(b.total || (b.vo || {}).total || 0);
    if (b && b.name) return e(b.name);
    return e(String(x.ref || ''));
  };
  A.audopen = async () => {
    const m = $('#m');
    m.innerHTML = '<div class="box wide"><h3>سجل التعديلات والإلغاءات</h3><p class=mut>جاري التحميل…</p></div>';
    m.style.display = 'flex';
    const cl = window.SBR && window.SBR.cl;
    if (!cl) {
      m.querySelector('.mut').textContent = 'يجب توفر الإنترنت';
      return;
    }
    const r = await cl
      .from('kv')
      .select('id,data')
      .eq('coll', '_audit')
      .order('updated_at', { ascending: false })
      .limit(300);
    const L = (r.data || [])
      .map(x => x.data)
      .filter(Boolean)
      .sort((a, b) => b.at - a.at);
    m.innerHTML = `<div class="box wide"><h3>سجل التعديلات والإلغاءات</h3><p class=mut>هذا السجل محفوظ على السحابة ولا يُمسح. معروض آخر ${L.length} عملية.</p><div class=ptw style="max-height:60vh;overflow:auto"><table class=ptb><thead><tr><th>الوقت</th><th>العملية</th><th>التفاصيل</th><th>الموظف</th></tr></thead><tbody>${L.map(x => `<tr><td>${fd(x.at)}</td><td>${TY[x.type] || e(x.type)}</td><td>${desc(x)}</td><td>${e(x.by || '')}</td></tr>`).join('') || '<tr><td colspan=4 class=mut>لا توجد عمليات مسجّلة بعد</td></tr>'}</tbody></table></div><div class=btns><button data-a=mclose>إغلاق</button></div></div>`;
  };
  /* ٢) فحص ملف نسخة احتياطية (بدون ما يغيّر أي شي) */
  A.bkverify = () => {
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = '.json,application/json';
    f.onchange = async () => {
      const fl = f.files[0];
      if (!fl) return;
      try {
        const j = JSON.parse(await fl.text());
        const d = j.data || j;
        const cnt = o => Object.keys(o || {}).length;
        const sum = o =>
          Object.values(o || {})
            .filter(i => !i.void && !i.ret)
            .reduce((a, i) => a + (+i.total || 0), 0);
        const rows = [
          ['المواد', cnt(d.items), cnt(D.items)],
          ['الفواتير', cnt(d.invs), cnt(D.invs)],
          ['فواتير المشتريات', cnt(d.purchases), cnt(D.purchases)],
          ['إغلاقات الصندوق', cnt(d.shifts), cnt(D.shifts)],
          ['مجموع المبيعات', M(sum(d.invs)), M(sum(D.invs))]
        ];
        const ok = cnt(d.items) > 0 && cnt(d.invs) > 0;
        const m = $('#m');
        m.innerHTML = `<div class=box><h3>${ok ? '✓ النسخة سليمة ويمكن قراءتها' : '⚠ النسخة ناقصة أو تالفة'}</h3><p class=mut>${e(fl.name)} — ${j.at ? fd(j.at) : ''}</p><table class=ptb><thead><tr><th></th><th>بالنسخة</th><th>في البرنامج الآن</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table><p class=mut>لم يغيّر الفحص أي شيء. للاسترجاع الفعلي من نسخة سحابية استخدم زر الاسترجاع في قائمة النسخ السحابية.</p><div class=btns><button data-a=mclose>حسناً</button></div></div>`;
        m.style.display = 'flex';
      } catch (x) {
        toast('الملف ليس نسخة احتياطية صالحة: ' + (x.message || x));
      }
    };
    f.click();
  };
  /* ٣) منع البيع تحت الصفر (بموافقة المدير) — مطفي افتراضياً */
  const negOn = () => !!(D.meta.neg && D.meta.neg.on);
  A.negtog = () => {
    const on = !negOn();
    const go = () => {
      put('meta', 'neg', { on, at: Date.now(), by: who() });
      auditLog('setting', { ref: 'neg', on });
      toast(on ? 'تم تفعيل منع البيع تحت الصفر' : 'تم إيقاف منع البيع تحت الصفر');
      render(true);
    };
    if (D.meta.pw && D.meta.pw.h)
      pinVerify('رمز المدير', D.meta.pw).then(ok => {
        if (ok) go();
      });
    else go();
  };
  /* الحماية مدموجة بـ A.add/addq/inc بـ js-04-pos.js (negGate) */
  /* ٤) الكرت بشاشة الصندوق */
  try {
    const k = T.findIndex(t => t[0] == 'box');
    if (k >= 0 && !T[k].v228) {
      const f = T[k][2];
      T[k][2] = function () {
        return (
          f.apply(this, arguments) +
          `<div class=card><h3>السجل والحماية</h3>
<div class=btns><button data-a=audopen>📜 سجل التعديلات والإلغاءات</button><button data-a=bkverify>🔎 فحص ملف نسخة احتياطية</button></div>
<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type=checkbox ${negOn() ? 'checked' : ''} data-a=negtog style="width:auto;margin:0"> منع البيع إذا كانت الكمية في المخزون لا تكفي، إلا برمز المدير <span class=mut>(فعّله بعد انتهاء الجرد)</span></label></div>`
        );
      };
      T[k].v228 = 1;
    }
  } catch (x) {
    console.error('v228 box', x);
  }
  /* ٥) رسالة المزامنة: سبب الخطأ الحقيقي بدل "غير متصل" */
  const S0 = window.sbStatus;
  if (typeof S0 == 'function') {
    const SW = function () {
      const r = S0.apply(this, arguments);
      try {
        const el = document.getElementById('sbs');
        const q = (typeof sbQ != 'undefined' && sbQ.q) || [];
        const err = q.length && q[0].err && navigator.onLine ? q[0].err : '';
        if (el && err && el.style.display != 'none') {
          el.style.background = '#b91c1c';
          el.textContent = '⚠ تعذر الحفظ على السحابة (' + q.length + ' بالانتظار): ' + err.slice(0, 80);
        }
      } catch (x) {}
      return r;
    };
    window.sbStatus = SW;
    try {
      sbStatus = SW;
    } catch (x) {}
  }
})();
