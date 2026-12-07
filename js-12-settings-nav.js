/* ===== كتلة 21 ===== */
/* v195: شاشة الإعدادات بشكل شريط (Ribbon): المحاسبة والفواتير + إعدادات النظام */
(function () {
  const I = (body, vb) => `<svg viewBox="0 0 32 32" width=34 height=34 aria-hidden=true>${body}</svg>`;
  const ic = {
    inv: I(
      '<rect x="7" y="3" width="18" height="26" rx="2" fill="#fde68a" stroke="#b45309"/><rect x="10" y="9" width="12" height="2" fill="#b45309"/><rect x="10" y="14" width="12" height="2" fill="#b45309"/><rect x="10" y="19" width="8" height="2" fill="#b45309"/><circle cx="23" cy="24" r="6" fill="#16a34a"/><path d="M20.5 24l2 2 3.5-4" stroke="#fff" stroke-width="2" fill="none"/>'
    ),
    ret: I(
      '<rect x="7" y="3" width="18" height="26" rx="2" fill="#fecaca" stroke="#b91c1c"/><rect x="10" y="9" width="12" height="2" fill="#b91c1c"/><rect x="10" y="14" width="12" height="2" fill="#b91c1c"/><circle cx="23" cy="24" r="6" fill="#dc2626"/><path d="M26 24h-5m2-2.5L20.5 24l2.5 2.5" stroke="#fff" stroke-width="2" fill="none"/>'
    ),
    pur: I(
      '<path d="M4 6h4l3 14h14l3-10H10" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-linejoin="round"/><rect x="12" y="9" width="13" height="8" rx="1.5" fill="#93c5fd"/><circle cx="13" cy="25" r="2.5" fill="#1d4ed8"/><circle cx="23" cy="25" r="2.5" fill="#1d4ed8"/>'
    ),
    pos: I(
      '<rect x="4" y="6" width="24" height="15" rx="2" fill="#0ea5e9"/><rect x="7" y="9" width="18" height="9" rx="1" fill="#e0f2fe"/><rect x="10" y="22" width="12" height="5" rx="1" fill="#0369a1"/><rect x="11" y="11" width="9" height="2" fill="#0369a1"/>'
    ),
    list: I(
      '<rect x="5" y="4" width="22" height="24" rx="2" fill="#e5e7eb" stroke="#4b5563"/><circle cx="9.5" cy="10" r="1.8" fill="#16a34a"/><circle cx="9.5" cy="16" r="1.8" fill="#16a34a"/><circle cx="9.5" cy="22" r="1.8" fill="#dc2626"/><rect x="13" y="9" width="10" height="2" fill="#4b5563"/><rect x="13" y="15" width="10" height="2" fill="#4b5563"/><rect x="13" y="21" width="10" height="2" fill="#4b5563"/>'
    ),
    items: I(
      '<circle cx="11" cy="20" r="6.5" fill="#ef4444"/><circle cx="21" cy="20" r="6.5" fill="#22c55e"/><circle cx="16" cy="11" r="6.5" fill="#facc15"/><circle cx="14" cy="9" r="2" fill="#fff" opacity=".7"/>'
    ),
    cust: I(
      '<circle cx="12" cy="11" r="5" fill="#60a5fa"/><path d="M3 27a9 9 0 0118 0z" fill="#2563eb"/><circle cx="22" cy="12" r="4" fill="#34d399"/><path d="M15 27a7.5 7.5 0 0114.5-1v1z" fill="#059669"/>'
    ),
    debt: I(
      '<rect x="4" y="8" width="24" height="17" rx="3" fill="#a78bfa"/><rect x="4" y="12" width="24" height="3" fill="#5b21b6"/><rect x="8" y="19" width="8" height="2.5" fill="#ede9fe"/><circle cx="24" cy="22" r="5" fill="#f59e0b"/><text x="24" y="25" font-size="7" text-anchor="middle" fill="#fff" font-weight="bold">JD</text>'
    ),
    box: I(
      '<rect x="3" y="12" width="26" height="14" rx="2" fill="#16a34a"/><rect x="6" y="6" width="20" height="8" rx="1.5" fill="#bbf7d0" stroke="#15803d"/><circle cx="16" cy="19" r="3.5" fill="#dcfce7"/><rect x="12" y="8.5" width="8" height="2" fill="#15803d"/>'
    ),
    stock: I(
      '<rect x="6" y="4" width="20" height="25" rx="2" fill="#fff7ed" stroke="#c2410c"/><rect x="11" y="2" width="10" height="5" rx="1.5" fill="#fb923c"/><path d="M10 13l2 2 3-3M10 20l2 2 3-3" stroke="#16a34a" stroke-width="2" fill="none"/><rect x="17" y="13" width="6" height="2" fill="#c2410c"/><rect x="17" y="20" width="6" height="2" fill="#c2410c"/>'
    ),
    stk: I(
      '<rect x="4" y="15" width="11" height="12" fill="#b45309"/><rect x="17" y="15" width="11" height="12" fill="#d97706"/><rect x="10" y="4" width="12" height="11" fill="#f59e0b"/><circle cx="24" cy="9" r="5" fill="#fff" stroke="#1f2937" stroke-width="2"/><path d="M27.5 12.5L30 15" stroke="#1f2937" stroke-width="2.4"/>'
    ),
    bar: I(
      '<rect x="3" y="6" width="26" height="20" fill="#fff" stroke="#374151"/><g fill="#111827"><rect x="6" y="9" width="2" height="12"/><rect x="9.5" y="9" width="1" height="12"/><rect x="12" y="9" width="2.5" height="12"/><rect x="16" y="9" width="1" height="12"/><rect x="18.5" y="9" width="2" height="12"/><rect x="22" y="9" width="1" height="12"/><rect x="24" y="9" width="2" height="12"/></g><rect x="6" y="22" width="20" height="2" fill="#dc2626"/>'
    ),
    lbl: I(
      '<path d="M4 6h14l10 10-12 12L4 16z" fill="#c4b5fd" stroke="#6d28d9"/><circle cx="10" cy="12" r="2.5" fill="#fff" stroke="#6d28d9"/><path d="M14 21l6-6" stroke="#6d28d9" stroke-width="2"/>'
    ),
    imp: I(
      '<rect x="5" y="14" width="22" height="13" rx="2" fill="#16a34a"/><text x="16" y="24" font-size="8" text-anchor="middle" fill="#fff" font-weight="bold">XLS</text><path d="M16 3v11m-5-5l5 5 5-5" stroke="#15803d" stroke-width="2.6" fill="none"/>'
    ),
    acc: I(
      '<rect x="6" y="3" width="20" height="26" rx="2" fill="#1e3a8a"/><rect x="9" y="6" width="14" height="6" rx="1" fill="#bfdbfe"/><g fill="#93c5fd"><rect x="9" y="15" width="4" height="3"/><rect x="14" y="15" width="4" height="3"/><rect x="19" y="15" width="4" height="3"/><rect x="9" y="20" width="4" height="3"/><rect x="14" y="20" width="4" height="3"/></g><rect x="19" y="20" width="4" height="7" fill="#f59e0b"/><rect x="9" y="24" width="9" height="3" fill="#93c5fd"/>'
    ),
    rep: I(
      '<rect x="4" y="4" width="24" height="24" rx="2" fill="#f8fafc" stroke="#475569"/><rect x="8" y="17" width="4" height="8" fill="#22c55e"/><rect x="14" y="11" width="4" height="14" fill="#3b82f6"/><rect x="20" y="14" width="4" height="11" fill="#f59e0b"/><path d="M7 13l6-5 5 3 7-5" stroke="#dc2626" stroke-width="1.8" fill="none"/>'
    ),
    kpi: I(
      '<path d="M4 24a12 12 0 0124 0z" fill="#e5e7eb"/><path d="M4 24a12 12 0 016-10.4L16 24z" fill="#ef4444"/><path d="M10 13.6a12 12 0 0112 0L16 24z" fill="#facc15"/><path d="M22 13.6A12 12 0 0128 24H16z" fill="#22c55e"/><path d="M16 24l6-9" stroke="#111827" stroke-width="2.2"/><circle cx="16" cy="24" r="2" fill="#111827"/>'
    ),
    arch: I(
      '<rect x="4" y="5" width="24" height="7" rx="1.5" fill="#a16207"/><rect x="6" y="12" width="20" height="15" fill="#ca8a04"/><rect x="12" y="15" width="8" height="3" rx="1" fill="#fef3c7"/>'
    ),
    key: I(
      '<circle cx="11" cy="16" r="7" fill="#f59e0b" stroke="#92400e"/><circle cx="11" cy="16" r="2.5" fill="#fff"/><path d="M17 16h12v4h-3v-2h-3v3h-3v-5" fill="#f59e0b" stroke="#92400e"/>'
    ),
    lock: I(
      '<rect x="6" y="14" width="20" height="14" rx="2.5" fill="#2563eb"/><path d="M10 14v-4a6 6 0 0112 0v4" stroke="#1e3a8a" stroke-width="3" fill="none"/><circle cx="16" cy="20" r="2.5" fill="#fff"/><rect x="15" y="21" width="2" height="4" fill="#fff"/>'
    ),
    staff: I(
      '<circle cx="16" cy="10" r="5.5" fill="#f9a8d4"/><path d="M5 28a11 11 0 0122 0z" fill="#be185d"/><rect x="13" y="17" width="6" height="7" fill="#fdf2f8"/><path d="M16 17l-1.5 4 1.5 2 1.5-2z" fill="#1f2937"/>'
    ),
    theme: I(
      '<path d="M16 3a13 13 0 100 26c2 0 2.5-1.5 1.5-3s0-3.5 2-3.5H24a5 5 0 005-5C29 9.5 23 3 16 3z" fill="#fde68a" stroke="#a16207"/><circle cx="10" cy="13" r="2.3" fill="#ef4444"/><circle cx="15" cy="8.5" r="2.3" fill="#3b82f6"/><circle cx="21.5" cy="10" r="2.3" fill="#22c55e"/><circle cx="9.5" cy="20" r="2.3" fill="#a855f7"/>'
    ),
    db: I(
      '<ellipse cx="16" cy="7" rx="10" ry="4" fill="#34d399"/><path d="M6 7v18c0 2.2 4.5 4 10 4s10-1.8 10-4V7" fill="#10b981"/><path d="M6 13c0 2.2 4.5 4 10 4s10-1.8 10-4M6 19c0 2.2 4.5 4 10 4s10-1.8 10-4" stroke="#065f46" fill="none"/>'
    ),
    fire: I(
      '<path d="M16 3c1 5 7 7 7 15a7 7 0 01-14 0c0-4 2-6 3-8 0 3 2 4 2 4 0-5 1-8 2-11z" fill="#f97316"/><path d="M16 14c.5 3 4 4 4 8a4 4 0 01-8 0c0-2 1-3 2-4 0 2 1 2 1 2 0-2 .5-4 1-6z" fill="#fde047"/>'
    ),
    sync: I(
      '<path d="M26 12A11 11 0 006 10" stroke="#2563eb" stroke-width="3" fill="none"/><path d="M6 4v6h6" stroke="#2563eb" stroke-width="3" fill="none"/><path d="M6 20a11 11 0 0020 2" stroke="#16a34a" stroke-width="3" fill="none"/><path d="M26 28v-6h-6" stroke="#16a34a" stroke-width="3" fill="none"/>'
    ),
    bkp: I(
      '<path d="M8 24a6 6 0 01-.5-12A9 9 0 0125 11a6.5 6.5 0 01-1 13z" fill="#93c5fd" stroke="#1d4ed8"/><path d="M16 23v-9m-4 4l4-4 4 4" stroke="#1d4ed8" stroke-width="2.4" fill="none"/>'
    ),
    upd: I(
      '<circle cx="16" cy="16" r="13" fill="#22c55e"/><path d="M16 8v12m-5-5l5 5 5-5" stroke="#fff" stroke-width="3" fill="none"/><rect x="10" y="22" width="12" height="2.5" fill="#fff"/>'
    ),
    diag: I(
      '<rect x="4" y="5" width="24" height="17" rx="2" fill="#1f2937"/><path d="M7 15h4l2-5 3 9 2-4h7" stroke="#22c55e" stroke-width="2" fill="none"/><rect x="12" y="23" width="8" height="3" fill="#6b7280"/><rect x="9" y="26" width="14" height="2" fill="#6b7280"/>'
    ),
    setup: I(
      '<circle cx="16" cy="16" r="6" fill="#e5e7eb" stroke="#374151" stroke-width="2"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M6.8 6.8l3.5 3.5M21.7 21.7l3.5 3.5M6.8 25.2l3.5-3.5M21.7 10.3l3.5-3.5" stroke="#374151" stroke-width="3"/>'
    ),
    zero: I(
      '<rect x="7" y="8" width="18" height="20" rx="2" fill="#fee2e2" stroke="#b91c1c"/><rect x="5" y="5" width="22" height="4" rx="1" fill="#dc2626"/><rect x="13" y="2" width="6" height="4" rx="1" fill="#991b1b"/><path d="M12 13v11M16 13v11M20 13v11" stroke="#b91c1c" stroke-width="2"/>'
    ),
    home: I(
      '<path d="M4 15L16 4l12 11" stroke="#1d4ed8" stroke-width="2.6" fill="none"/><rect x="8" y="14" width="16" height="13" fill="#bfdbfe" stroke="#1d4ed8"/><rect x="14" y="19" width="4" height="8" fill="#1d4ed8"/>'
    ),
    sales: I(
      '<rect x="3" y="18" width="5" height="9" fill="#22c55e"/><rect x="10" y="13" width="5" height="14" fill="#16a34a"/><rect x="17" y="8" width="5" height="19" fill="#15803d"/><path d="M4 12l7-5 5 3 9-7" stroke="#f59e0b" stroke-width="2.4" fill="none"/><path d="M22 3h3v3" stroke="#f59e0b" stroke-width="2.4" fill="none"/>'
    )
  };
  const LC = () => !!window.LOCAL;
  function groups(t) {
    if (t == 'lst')
      return [
        [
          'الأدلة',
          [
            ['=items', 'دليل المواد', 'items'],
            ['=cl', 'دليل العملاء', 'cust']
          ]
        ],
        [
          'الأرشيف',
          [
            ['@rbarch', 'أرشفة سنة', 'arch'],
            ['arv', 'عرض الأرشيف', 'list']
          ]
        ]
      ];
    if (t == 'sys')
      return [
        [
          'الحماية',
          [
            ['@chlp', 'رمز دخول البرنامج', 'key'],
            ['@chpw', 'رمز الأقسام والإعدادات', 'lock'],
            ['@admchg', 'حساب الإعدادات', 'key'],
            ['@staffpg', 'الموظفون والصلاحيات', 'staff']
          ]
        ],
        ['المظهر', [['@pgset', 'الثيم وإعدادات الصفحة', 'theme']]],
        [
          'قواعد البيانات',
          [
            ['@sbpg', 'الربط مع Supabase', 'db'],
            ['#fb', 'نسخة Firebase', 'fire'],
            ['#xs', 'المطابقة بين الخادمين', 'sync'],
            ['@rbbk', 'نسخة احتياطية سحابية', 'bkp'],
            ['@bkp', 'تنزيل نسخة احتياطية', 'bkp']
          ]
        ],
        [
          'التحديثات والصيانة',
          [
            ['@updpg', 'التحديثات', 'upd'],
            ['@diag', 'فحص النظام', 'diag'],
            ['@setupwiz', 'شاشة التثبيت', 'setup'],
            ['@zerosales', 'تصفير المبيعات', 'zero']
          ]
        ]
      ];
    return [
      [
        'الفواتير',
        [
          ['=sal', 'فواتير المبيعات', 'inv'],
          ['=ret', 'مرتجعات المبيعات', 'ret'],
          ['=pur', 'فواتير المشتريات', 'pur'],
          ['pos', 'شاشة البيع', 'pos'],
          ['@invr', 'سجل الفواتير', 'list']
        ]
      ],
      ['الحسابات', [['box', 'الصندوق والإغلاقات', 'box']]],
      [
        'المخزون',
        [
          ['stock', 'جرد المواد', 'stock'],
          ['stk', 'التصفية الجردية', 'stk'],
          ['@rbnw', 'المواد الجديدة وطباعة الباركود', 'bar'],
          ['lbl', 'تنسيق الملصق', 'lbl'],
          ['imp', 'استيراد البيانات', 'imp']
        ]
      ],
      [
        'المحاسبة والتقارير',
        [
          ['acc', 'المحاسبة', 'acc'],
          ['rep', 'التقارير', 'rep'],
          ['@kpipg', 'مؤشر المبيعات', 'kpi']
        ]
      ]
    ];
  }
  function btn([k, l, i]) {
    let a, id;
    if (k[0] == '@') {
      a = k.slice(1);
      id = '';
    } else if (k[0] == '=') {
      a = 'ivbar';
      id = k.slice(1);
    } else if (k[0] == '#') {
      a = 'rbgo';
      id = k.slice(1);
    } else {
      a = 'tab';
      id = k;
    }
    /* v251: كل زر بيمر من A.rbx: الشاشة بتنفتح تحت الشريط، والزر المفتوح بيضل معلّم */
    return `<button class="rbi${V.rbk == k && (V.rbon || V.sv || V.tab != 'set') ? ' on' : ''}" data-a=rbx data-x=${a} data-k="${e(k)}" ${id ? `data-id=${id}` : ''} title="${e(l)}">${ic[i] || ic.list}<span>${e(l)}</span></button>`;
  }
  /* v252: الشريط بنفس الشكل والحجم بكل مكان (صفحة الإعدادات والشاشات اللي بتنفتح تحته) */
  function ribbon() {
    const t = V.rbt || 'acc';
    return `<div class="rbw rbmini"><div class=rbt><button data-a=rbt data-id=acc class="${t == 'acc' ? 'on' : ''}">المحاسبة والفواتير</button><button data-a=rbt data-id=sys class="${t == 'sys' ? 'on' : ''}">إعدادات النظام</button><button data-a=rbt data-id=lst class="${t == 'lst' ? 'on' : ''}">قوائم ثابتة</button><span style="flex:1"></span><button data-a=admout style="font-weight:normal;font-size:12.5px">خروج من الإعدادات</button></div>
<div class=rbn>${groups(t)
      .map(([g, L]) => `<div class=rbg><div class=rbr>${L.map(btn).join('')}</div><div class=rbc>${e(g)}</div></div>`)
      .join('')}</div></div>`;
  }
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
  st.textContent = `.rbw{margin:-2px 0 12px;border:1px solid var(--bd);border-radius:14px;overflow:hidden;background:var(--card);box-shadow:0 1px 3px rgba(0,0,0,.06)}
.rbt{display:flex;gap:4px;padding:6px 8px 0;background:color-mix(in srgb,var(--pri) 9%,var(--card));border-bottom:1px solid var(--bd)}
.rbt button{border:1px solid transparent;border-bottom:0;border-radius:10px 10px 0 0;background:transparent!important;color:var(--mut)!important;padding:8px 18px;font-weight:600;font-size:14px;cursor:pointer;margin-bottom:-1px;box-shadow:none}
.rbt button.on{background:var(--card)!important;border-color:var(--bd);color:var(--pri)!important;box-shadow:inset 0 3px 0 var(--pri)}
.rbn{display:flex;overflow-x:auto;background:var(--card);padding:8px 4px 0}
.rbg{display:flex;flex-direction:column;flex:none;border-inline-end:1px solid var(--bd);padding:0 5px}
.rbg:last-child{border-inline-end:0}.rbr{display:flex;gap:3px;flex:1}
.rbc{text-align:center;font-size:11.5px;color:var(--mut);padding:4px 0 6px;border-top:1px solid var(--bd);margin-top:4px;font-weight:600}
.rbi{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;width:80px;min-height:80px;padding:6px 3px;border:1px solid transparent;border-radius:10px;background:transparent!important;color:var(--fg)!important;cursor:pointer;font-size:11.5px;line-height:1.25;text-align:center;box-shadow:none;transition:background .15s,border-color .15s}
.rbi:hover{background:color-mix(in srgb,var(--pri) 12%,transparent)!important;border-color:color-mix(in srgb,var(--pri) 40%,transparent)}
.rbi svg{filter:drop-shadow(0 1px 1px rgba(0,0,0,.15))}
.rbi span{display:block;white-space:normal;color:var(--fg)!important}
.rbp{border:1px solid var(--bd);border-radius:12px;background:var(--card);overflow:hidden;max-width:920px;margin:0 auto 10px}
.rbph{display:flex;justify-content:space-between;align-items:center;padding:9px 14px;background:color-mix(in srgb,var(--pri) 9%,var(--card));border-bottom:1px solid var(--bd);font-weight:bold;color:var(--fg)}
.rbpb{padding:12px 16px;display:flex;flex-direction:column;gap:8px}.rbpb a{color:var(--pri);text-decoration:underline;font-weight:600;width:max-content}
.rbst{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:6px;padding-top:10px;border-top:1px dashed var(--bd);color:var(--mut);font-size:13.5px}.rbst b{color:var(--fg)}`;
  document.head.appendChild(st);
  A.rbt = d => {
    V.rbt = d.id;
    V.rbk = null;
    if (V.tab != 'set' || V.sv) return A.tab({ id: 'set' });
    render(true);
  };
  /* v251: زر من شريط الإعدادات: الشاشة بتنفتح تحت الشريط. صفحات الإعدادات والنوافذ بتنفتح من صفحة الإعدادات */
  window.rbHead = () => (V.admOk && MODE != 'pos' ? ribbon() : '');
  A.rbx = d => {
    const f = A[d.x];
    if (!f) return;
    V.rbk = d.k;
    if (d.x != 'tab' && d.x != 'ivbar' && (V.tab != 'set' || V.sv)) A.tab({ id: 'set' });
    const r = f({ ...d, a: d.x, rb: 1 });
    const done = () => {
      V.rbon = V.tab != 'set' && V.admOk;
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
    V.rbt = 'sys';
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
        if (!V.admOk) return h;
        if (V.sv) return ribbon() + h;
        return ribbon() + (V.rbt == 'sys' ? sysBody(h) : accHome());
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
