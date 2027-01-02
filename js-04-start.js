/* ════════════════════════════════════════════════════════════
   js-04-start.js — تشغيل البرنامج
   جدول الشاشات T، أحداث الصفحة (كبس، كتابة، لوحة المفاتيح)، وأول رسم.
   لازم ينحمّل بعد ملفات الشاشات، لأنه بيأشر عليهم وبيرسم أول شاشة.
   ════════════════════════════════════════════════════════════ */

/* ── جدول الشاشات T (كل تبويب والدالة اللي بترسمه) ── */
const T = [
  ['home', 'الرئيسية', home],
  ['pos', 'بيع', pos],
  ['inv', 'الفواتير', invs],
  ['box', 'الصندوق', box],
  ['items', 'المواد', items],
  ['stock', 'جرد المواد', stock],
  ['buy', 'فواتير المشتريات', buy],
  ['rep', 'التقارير', rep],
  ['debt', 'الديون', debt],
  ['cl', 'العملاء', cl],
  ['gv', 'Gift Voucher', gv],
  ['crd', 'رصيد', crd],
  ['imp', 'استيراد البيانات', imp],
  ['acc', 'المحاسبة', acc],
  ['arv', 'الأرشيف', arv],
  ['ai', 'المساعد الذكي', ai],
  ['set', 'الإعدادات', settings]
];

/* ── أحداث الصفحة (كبس، كتابة، لوحة المفاتيح) وأول رسم ── */
/* v363: زر ملء الشاشة بيتغيّر لما تدخل أو تطلع (حتى من F11/Esc) */
document.addEventListener('fullscreenchange', () => snDraw());
document.addEventListener('click', ev => {
  /* v311: الكبس على السلة بيشغّل تحكّم الكيبورد فيها (↑ ↓ وDelete)، والكبس برّاها بيوقفه (النوافذ زي تغيير السعر ما بتأثر) */
  if (V.tab == 'pos' && !ev.target.closest('#m')) ckSet(!!ev.target.closest('#main .lines'));
  if (ev.target.closest('.sbr .sb')) sbSpin(true);
  const b = ev.target.closest('[data-a]');
  if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset);
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id == 'q') {
    if (t.value) ckSet(false);
    V.q = t.value;
    const qq = t.value.trim().toLowerCase();
    V.si = (R => {
      let k = R.findIndex(x => String(x[1].code || '').toLowerCase() == qq);
      if (k < 0) k = R.findIndex(x => String(x[1].tag || '') == qq);
      return Math.max(0, k);
    })(spRes(qq));
    sp();
  } else if (t.id == 'snq') snFilter(t.value);
  else if (t.id == 'cu') V.cust = t.value.trim();
  else if (t.id == 'rq') {
    V.rq = t.value;
    $('#rl').innerHTML = invList();
  } else if (t.id == 'sq') {
    V.sqq = t.value;
    $('#sl').innerHTML = sRows();
  } else if (t.id == 'plq') {
    V.plq = t.value;
    $('#pll').innerHTML = pList();
  } else if (t.id == 'mq') {
    V.mq = t.value;
    $('#ml').innerHTML = mvList();
  } else if (t.id == 'mvg') {
    V.mvg = t.value;
    V.mv = null;
    render(true);
  } else if (t.id == 'iq') {
    V.iq = t.value;
    $('#il').innerHTML = itemsList();
  } else if (t.id == 'af' || t.id == 'at') {
    V[t.id] = t.value;
    $('#acr').innerHTML = accBody();
  } else if (t.id == 'cq') {
    V.cq = t.value;
    $('#cll').innerHTML = clList();
  } else if (t.id == 'vq') {
    V.vq = t.value;
    $('#vql').innerHTML = vRows(V.tab);
  } else if (t.id == 'dq') {
    V.dq = t.value;
    $('#dl').innerHTML = debtList();
  } else if (t.id == 'idt' || t.id == 'idt2') {
    V[t.id] = t.value;
    $('#rl').innerHTML = invList();
  } else if (t.id == 'ed') V.ec.d = t.value;
  else if (t.id == 'et') V.ec.t = t.value;
  else if (t.id == 'eq') {
    V.eq = t.value;
    $('#er').innerHTML = eRes();
  } else if (t.id == 'rf' || t.id == 'rt') {
    V[t.id] = t.value;
    [
      ['#rr', repRes],
      ['#mr', mvRes],
      ['#dr', dayRes]
    ].forEach(([q, fn]) => {
      const x = $(q);
      if (x) x.innerHTML = fn();
    });
  }
});
document.addEventListener('keydown', ev => {
  if (window.__kp) {
    window.__kp(ev);
    return;
  }
  if (!V.li) return;
  if (V.pt) {
    const b = [...document.querySelectorAll('#m [data-pt]')];
    /* v373: مسحة باركود والنافذة مفتوحة: ما بتغيّر طريقة الدفع ولا بتأكدها */
    if (KB.scan) {
      ev.preventDefault();
      toast(KBM);
      return;
    }
    if (ev.key.length == 1 && !ev.repeat) {
      if (KB.n == 1) KB.p = V.psel;
      else {
        ev.preventDefault();
        const x = b.find(z => z.dataset.pt == KB.p);
        if (x) x.click();
        return;
      }
    }
    if (ev.key >= '1' && ev.key <= '5') {
      ev.preventDefault();
      const x = b[+ev.key - 1];
      if (x) x.click();
      return;
    }
    if (ev.key == 'Enter') {
      ev.preventDefault();
      const p = $('#pok');
      if (p) p.click();
      return;
    }
    if (ev.key == 'Escape') {
      ev.preventDefault();
      $('#no').click();
      return;
    }
    if (ev.key == 'ArrowDown' || ev.key == 'ArrowUp') {
      ev.preventDefault();
      const i = b.indexOf(document.activeElement),
        n = ev.key == 'ArrowDown' ? (i + 1) % b.length : (i - 1 + b.length) % b.length;
      b[n].click();
    }
    return;
  }
  const mo0 = $('#m').style.display == 'flex';
  if (ev.key == 'Escape' && mo0) {
    const n = $('#no');
    if (n) n.click();
    else $('#m').style.display = 'none';
    return;
  }
  if (mo0) return;
  if (ev.key == 'Escape' && snOpen()) {
    ev.preventDefault();
    snSet(false);
    return;
  }
  if (V.tab == 'buy' && V.pn && pKey(ev)) return; /* v368: F4 F6 F8 Ctrl+Del Esc بفاتورة المشتريات */
  if (ev.key == 'F1') {
    ev.preventDefault();
    A.keys();
    return;
  }
  if (ev.altKey && ev.key == 'ArrowLeft' && !document.querySelector('#pp.show,#pp[style*=flex]')) {
    ev.preventDefault();
    goBack();
    return;
  }
  if (ev.altKey && /^Digit[1-4]$/.test(ev.code)) {
    ev.preventDefault();
    A.tab({ id: NAV[+ev.code.slice(5) - 1] });
    return;
  }
  if (V.tab == 'pos' && (ev.key == 'F2' || ev.key == 'F3')) {
    ev.preventDefault();
    if (ev.key == 'F2') A.save();
    else A.wait();
    return;
  }
  if (ev.key == 'F4') {
    ev.preventDefault();
    V.tab = 'pos';
    V.pv = null;
    V.inv = null;
    V.stm = null;
    V.ck = false;
    V.sa = true;
    V.bg = null;
    V.bc = '';
    V.si = 0;
    render(true);
    const f = $('#q');
    if (f) {
      f.focus();
      f.select();
    }
    return;
  }
  const nv = ev.target.dataset && ev.target.dataset.nav;
  if (nv) {
    const rows = [...document.querySelectorAll('[data-nr="' + nv + '"]')],
      kk = ev.key;
    let i = rows.findIndex(r => r.classList.contains('act'));
    if (kk == 'ArrowDown' || kk == 'ArrowUp') {
      if (!rows.length) return;
      ev.preventDefault();
      i = kk == 'ArrowDown' ? Math.min(i + 1, rows.length - 1) : Math.max(i - 1, 0);
      rows.forEach((r, j) => r.classList.toggle('act', j == i));
      rows[i].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (kk == 'Enter') {
      ev.preventDefault();
      if (rows[i]) rows[i].click();
      return;
    }
    if (kk == 'Escape') {
      ev.target.value = '';
      ev.target.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    return;
  }
  const k = ev.key,
    inq = ev.target.id == 'q',
    on = () => V.q.trim() || V.sa,
    mo = $('#m').style.display == 'flex',
    fld = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
  if (mo || V.tab != 'pos' || (fld && !inq)) return;
  /* v311: بعد الكبس على السلة: الأسهم بتتنقّل بين بنودها وDelete بيمسح البند المختار، حتى لو البحث مفتوح. Esc بيوقف التحكّم */
  if (V.ck && V.cart.length) {
    if (k == 'ArrowDown' || k == 'ArrowUp') {
      ev.preventDefault();
      lnMove(k);
      return;
    }
    if (k == 'Delete') {
      ev.preventDefault();
      if (V.cart[V.sel]) A.rm({ i: V.sel, k: 1 });
      return;
    }
    if (k == 'Escape') {
      ckSet(false);
      return;
    }
  }
  if (inq && k == 'Escape' && V.sa && V.bg != null) {
    A.spgb();
    return;
  }
  if (inq && k == 'Escape') {
    V.q = '';
    V.sa = false;
    ev.target.value = '';
    sp();
    return;
  }
  if (inq && on()) {
    const gv = V.sa && V.bg == null && !V.q.trim();
    if (k == 'ArrowDown' || k == 'ArrowUp') {
      const n = (gv ? spNodes() : spRes(V.q.trim())).length;
      if (!n) return;
      ev.preventDefault();
      V.si = k == 'ArrowDown' ? Math.min((V.si || 0) + 1, n - 1) : Math.max((V.si || 0) - 1, 0);
      sp();
      return;
    }
    if (k == 'Enter') {
      ev.preventDefault();
      if (gv) {
        const g = spNodes()[V.si || 0];
        if (g) A.spg({ id: g[0] });
        return;
      }
      const r = spRes(V.q.trim());
      if (!r.length) return toast('لا توجد مادة مطابقة');
      const x = r[Math.min(V.si || 0, r.length - 1)];
      V.q = '';
      V.sa = false;
      V.si = 0;
      A.add({ id: x[0] });
      const f = $('#q');
      if (f) f.focus();
    }
    return;
  }
  if (k == 'ArrowDown' || k == 'ArrowUp') {
    if (!V.cart.length) return;
    ev.preventDefault();
    lnMove(k);
    return;
  }
  if (k == 'Tab' && !ev.shiftKey && V.cart[V.sel]) {
    ev.preventDefault();
    A.chg();
  }
});
document.addEventListener('mousemove', ev => {
  if (ev.clientX === V.mx && ev.clientY === V.my) return;
  V.mx = ev.clientX;
  V.my = ev.clientY;
  const nr = ev.target.closest && ev.target.closest('[data-nr]');
  if (nr && !nr.classList.contains('act')) {
    document.querySelectorAll('[data-nr="' + nr.dataset.nr + '"].act').forEach(x => x.classList.remove('act'));
    nr.classList.add('act');
  }
  const r = ev.target.closest && ev.target.closest('#pt .irow[data-n]');
  if (!r) return;
  const n = +r.dataset.n;
  if (V.si === n) return;
  V.si = n;
  document.querySelectorAll('#pt .irow[data-n]').forEach(x => x.classList.toggle('act', x === r));
});
/* v287: القائمة الجانبية بتنفتح لما يمرّ عليها الماوس، وبتتسكّر بعد ما يطلع منها بلحظة (المثبّتة بزر الشعار ما بتتأثر) */
let snHT = 0;
document.addEventListener('pointerover', ev => {
  if (ev.pointerType != 'mouse' || snPin()) return;
  const inS = ev.target.closest && ev.target.closest('.snv-rail,.snv-panel');
  clearTimeout(snHT);
  if (inS && !V.snHov) snHT = setTimeout(() => snSet(true, 1), 70);
  else if (!inS && V.snHov) snHT = setTimeout(() => snSet(false, 1), 200);
});
document.addEventListener('input', ev => {
  if (ev.target.id == 'isz') document.documentElement.style.setProperty('--is', ev.target.value);
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id == 'isz') saveUI({ is: +t.value });
  if (t.id == 'co') saveUI({ co: t.value.trim() });
});
document.addEventListener(
  'toggle',
  ev => {
    const d = ev.target;
    if (d.dataset && d.dataset.k && !(V.iq || '').trim()) {
      (V.op = V.op || {})[d.dataset.k] = d.open;
    }
  },
  true
);
document.addEventListener('focusout', () => afterPress(() => render(), 80));
new MutationObserver(navSync).observe(document.body, { childList: true, subtree: true });
render(true);
/* v294: تمرير ناعم للصفحة (Lenis، من lib/ — مبني من مصدره الرسمي). بس على الكمبيوتر بالماوس؛ الجوال تمريره الأصلي ناعم أصلاً.
   القوائم اللي إلها تمرير لحالها (جدول الفاتورة، الجداول) بتضل تمريرها الأصلي (allowNestedScroll)، وكمان النوافذ والقائمة الجانبية
   وشاشة الدخول (prevent). اللي مفعّل «تقليل الحركة» بالجهاز بيضل تمريره عادي (Lenis بيحترمه). */
if (matchMedia('(pointer:fine)').matches)
  libLoad(['lib/lenis.min.js'], null, () => window.Lenis)
    .then(() => {
      window.LNS = new window.Lenis({
        autoRaf: true,
        lerp: 0.12,
        allowNestedScroll: true,
        prevent: n => ['m', 'pp', 'lg', 'snv'].includes(n.id)
      });
    })
    .catch(() => {});
