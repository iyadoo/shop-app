/* ===== كتلة 8 ===== */
/* v163: مساعد الجرد الذكي (صوت + تعلّم + قوائم) */
(function () {
  const AST = (window.AST = { on: false, rec: null, live: '', pick: {} });
  const FILL = /(^|\s)(الكميه|كميه|عدد|حبات|حبه|حبتين|قطعه|قطع|الجرد|جرد|رمز|كود|المادة|ماده|بطاقه)(?=\s|$)/g;
  const W = {
    'صفر': 0,
    'واحد': 1,
    'وحده': 1,
    'وحد': 1,
    'اثنين': 2,
    'اتنين': 2,
    'ثنتين': 2,
    'تنتين': 2,
    'اثنتين': 2,
    'اثنان': 2,
    'ثلاث': 3,
    'ثلاثه': 3,
    'تلات': 3,
    'تلاته': 3,
    'اربع': 4,
    'اربعه': 4,
    'خمس': 5,
    'خمسه': 5,
    'ست': 6,
    'سته': 6,
    'سبع': 7,
    'سبعه': 7,
    'ثمان': 8,
    'ثماني': 8,
    'ثمانيه': 8,
    'تمن': 8,
    'تمنه': 8,
    'تمانيه': 8,
    'ثمنيه': 8,
    'تسع': 9,
    'تسعه': 9,
    'عشر': 10,
    'عشره': 10,
    'حدعش': 11,
    'احدعش': 11,
    'اطنعش': 12,
    'طنعش': 12,
    'اثنعش': 12,
    'ثلطعش': 13,
    'تلطعش': 13,
    'اربعطعش': 14,
    'خمسطعش': 15,
    'ستطعش': 16,
    'سبعطعش': 17,
    'ثمنطعش': 18,
    'تمنطعش': 18,
    'تسعطعش': 19,
    'عشرين': 20,
    'ثلاثين': 30,
    'تلاتين': 30,
    'اربعين': 40,
    'خمسين': 50,
    'ستين': 60,
    'سبعين': 70,
    'ثمانين': 80,
    'تمانين': 80,
    'تسعين': 90,
    'ميه': 100,
    'مئه': 100,
    'ميتين': 200,
    'تنين': 2,
    'ثنين': 2,
    'زوج': 2,
    'تلت': 3,
    'تلاث': 3,
    'تمانه': 8,
    'ثمانه': 8,
    'تمان': 8,
    'حداش': 11,
    'حداعش': 11,
    'احداش': 11,
    'اتناش': 12,
    'اتنعش': 12,
    'اطناش': 12,
    'تلتاش': 13,
    'تلتعش': 13,
    'تلطاش': 13,
    'اربعتاش': 14,
    'اربعتعش': 14,
    'اربعطاش': 14,
    'خمستاش': 15,
    'خمستعش': 15,
    'خمسطاش': 15,
    'ستاش': 16,
    'ستعش': 16,
    'سطاش': 16,
    'سبعتاش': 17,
    'سبعتعش': 17,
    'سبعطاش': 17,
    'تمنتاش': 18,
    'تمنتعش': 18,
    'تمنطاش': 18,
    'تسعتاش': 19,
    'تسعتعش': 19,
    'تسعطاش': 19,
    'عشرينه': 20,
    'مية': 100,
    'ميت': 100
  };
  function arNum(s) {
    const t = s.split(' '),
      o = [];
    let g = null;
    const v = w => (W[w] != null ? W[w] : w.length > 2 && w[0] == 'و' && W[w.slice(1)] != null ? W[w.slice(1)] : null);
    for (let i = 0; i < t.length; i++) {
      const w = t[i],
        n = v(w);
      if (n != null && (g == null || w[0] == 'و' || t[i - 1] == 'و')) {
        g = (g || 0) + n;
        continue;
      }
      if (w == 'و' && g != null && i + 1 < t.length && v(t[i + 1]) != null) continue;
      if (g != null) {
        o.push(String(g));
        g = null;
      }
      if (n != null) {
        g = n;
        continue;
      }
      o.push(w);
    }
    if (g != null) o.push(String(g));
    return o.join(' ');
  }
  const jal = () => (D.meta.jal && D.meta.jal.m) || {};
  const lines = () =>
    Object.entries(D.meta)
      .filter(([k]) => k.startsWith('js_'))
      .map(([k, v]) => ({ k, ...v }))
      .sort((a, b) => a.ts - b.ts);
  const learn = (rest, id) => {
    if (!rest || !id) return;
    const m = { ...jal(), [rest]: id },
      ks = Object.keys(m);
    if (ks.length > 600) ks.slice(0, ks.length - 600).forEach(k => delete m[k]);
    put('meta', 'jal', { m });
  };
  function resolve(rest) {
    const A = jal();
    if (A[rest] && D.items[A[rest]]) return { id: A[rest], c: [A[rest]], how: 'تعلّم' };
    for (const [id, i] of Object.entries(D.items)) {
      if (String(i.tag || '') == rest || (i.code && jNz(i.code) == rest)) return { id, c: [id], how: 'رمز' };
    }
    const c = jCands(rest),
      ok = c.length && c[0][1] >= 50 && (c.length == 1 || c[0][1] > c[1][1]);
    return { id: ok ? c[0][0] : null, c: c.slice(0, 6).map(x => x[0]), how: ok ? 'مطابقة' : '' };
  }
  function beep(ok) {
    try {
      const C = window.__ac || (window.__ac = new (window.AudioContext || window.webkitAudioContext)()),
        o = C.createOscillator(),
        g = C.createGain(),
        t = C.currentTime;
      o.frequency.value = ok ? 1046 : 330;
      o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.12 : 0.3));
      o.connect(g);
      g.connect(C.destination);
      o.start(t);
      o.stop(t + 0.35);
    } catch (x) {}
  }
  function addText(raw, bulk) {
    let s = arNum(jNz(raw));
    if (!s) return 0;
    if (/^(تراجع|امسح|الغي|الغاء|احذف)( اخر| الاخير| اخر وحده| اخر سطر)?$/.test(s)) {
      const L = lines();
      if (L.length) {
        del('meta', L[L.length - 1].k);
        if (!bulk) toast('تم حذف آخر سطر');
      }
      if (!bulk) render(true);
      return 0;
    }
    s = s
      .replace(FILL, ' ')
      .replace(/[=:×]/g, ' ')
      .replace(/(^|\s)x(?=\s|$)/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const segs = s
      .split(/(?<=\d)\s+(?=[^\d\s%.])/)
      .map(x => x.trim())
      .filter(Boolean);
    let okAll = true,
      nOk = 0,
      nUn = 0;
    V.quiet = true;
    try {
      for (const seg of segs) {
        const nums = seg.match(/\d+(?:\.\d+)?/g) || [];
        let q = 1,
          rest = seg;
        if (nums.length && resolve(seg).how != 'رمز') {
          const last = nums[nums.length - 1];
          if (nums.length > 1 || seg.replace(last, '').trim()) {
            const p = seg.lastIndexOf(last);
            q = +last;
            rest = (seg.slice(0, p) + ' ' + seg.slice(p + last.length)).replace(/\s+/g, ' ').trim();
          }
        }
        if (!rest) continue;
        const r = resolve(rest);
        if (!r.id) {
          okAll = false;
          nUn++;
        } else nOk++;
        put('meta', 'js_' + uid(), {
          t: raw.length > 80 ? raw.slice(0, 80) : raw,
          rest,
          q,
          id: r.id,
          c: r.c,
          how: r.how,
          ts: Date.now(),
          by: V.staff ? V.staff.name : ''
        });
      }
    } finally {
      V.quiet = false;
    }
    if (bulk) return [nOk, nUn];
    beep(okAll);
    render(true);
    const f = document.getElementById('jsi');
    if (f) f.focus();
    return [nOk, nUn];
  }
  window.astCard = function () {
    const L = lines(),
      un = L.filter(l => !l.id || !D.items[l.id]),
      agg = {};
    for (const l of L)
      if (l.id && D.items[l.id]) {
        const a = agg[l.id] || (agg[l.id] = { q: 0, n: 0 });
        a.q += +l.q || 0;
        a.n++;
      }
    const G = grpOf(),
      cats = {};
    for (const id of Object.keys(agg)) {
      const c = D.items[id].cat || '';
      (cats[c] = cats[c] || []).push(id);
    }
    if (V.jsU)
      for (const c of Object.keys(cats))
        for (const [id, i] of Object.entries(D.items)) if ((i.cat || '') == c && !agg[id]) cats[c].push(id);
    const cn = c =>
        c && D.cats[c] ? D.cats[c].name + (D.cats[c].code ? ' (' + D.cats[c].code + ')' : '') : 'بدون صنف',
      gnm = c => {
        const g = c && D.cats[c] && D.cats[c].grp;
        return g && G[g] ? gN(G[g]) : '';
      };
    const ord = Object.keys(cats).sort((a, b) => (gnm(a) + cn(a)).localeCompare(gnm(b) + cn(b), 'ar'));
    const SR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    let tc = 0,
      ti = 0;
    const catT = ord
      .map(c => {
        const ids = cats[c].sort((a, b) => (+D.items[a].tag || 0) - (+D.items[b].tag || 0));
        let sq = 0,
          sr = 0;
        const rows = ids
          .map(id => {
            const i = D.items[id],
              a = agg[id],
              q = a ? a.q : null,
              df = q == null ? null : q - (i.qty || 0);
            if (q != null) {
              sq += q;
              ti++;
            }
            sr += i.qty || 0;
            return `<tr class="${q == null ? 'mut' : ''}"><td>${i.tag ? '#' + e(i.tag) : ''}</td><td class=nm>${e(i.name)}</td><td>${N(i.qty || 0)}</td><td>${q == null ? '—' : N(q)}</td><td class="${df == null ? '' : df < 0 ? 'bad' : df > 0 ? 'ok' : ''}">${df == null ? '—' : (df > 0 ? '+' : '') + N(df)}</td></tr>`;
          })
          .join('');
        tc += sq;
        return `<h4 style="margin:14px 0 4px">${gnm(c) ? e(gnm(c)) + ' ← ' : ''}${e(cn(c))} <small class=mut>(${ids.filter(id => agg[id]).length} مادة معدودة)</small></h4><div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>المسجّل</th><th>المعدود</th><th>الفرق</th></tr></thead><tbody>${rows}<tr><th></th><th>مجموع الصنف</th><th>${N(sr)}</th><th>${N(sq)}</th><th>${N(sq - sr)}</th></tr></tbody></table></div>`;
      })
      .join('');
    const dl = `<datalist id=jsdl>${Object.entries(D.items)
      .map(([id, i]) => `<option value="${i.tag ? '#' + e(i.tag) + ' ' : ''}${e(i.name)}">`)
      .join('')}</datalist>`;
    const unT = un.length
      ? `<h4 style="margin:14px 0 4px" class=bad>⚠ يحتاج تأكيد (${un.length})</h4><div class=ptw><table class=ptb><thead><tr><th>ما قيل/كُتب</th><th>الكمية</th><th>اختر المادة الصحيحة</th><th></th></tr></thead><tbody>${un
          .map(
            l =>
              `<tr><td title="${e(l.t)}"><b>${e(l.rest || l.t)}</b></td><td>${N(l.q)}</td><td>${
                (l.c || []).filter(id => D.items[id]).length
                  ? `<select onchange="AST.set('${l.k}',this.value)"><option value="">— اختر —</option>${l.c
                      .filter(id => D.items[id])
                      .map(
                        id =>
                          `<option value="${id}">${D.items[id].tag ? '#' + e(D.items[id].tag) + ' ' : ''}${e(D.items[id].name)}</option>`
                      )
                      .join('')}</select>`
                  : ''
              }<input list=jsdl placeholder="أو ابحث عن المادة…" onchange="AST.setN('${l.k}',this.value)" style="margin-top:4px"></td><td><button data-a=jsdel data-id=${l.k}>حذف</button></td></tr>`
          )
          .join('')}</tbody></table></div>`
      : '';
    const last = L.slice(-8)
      .reverse()
      .map(l => {
        const it = l.id && D.items[l.id];
        return `<div class=kv><span>${it ? '✅' : '⚠️'} <b>${N(l.q)}</b> × ${it ? (it.tag ? '#' + e(it.tag) + ' ' : '') + e(it.name) : '<span class=bad>' + e(l.rest || l.t) + '</span>'}${l.how ? ` <small class=mut>(${e(l.how)})</small>` : ''}</span><span><button data-a=jsdel data-id=${l.k} title="حذف">✕</button></span></div>`;
      })
      .join('');
    return `<div class=card><div class=top><h3 style="margin:0">مساعد الجرد الذكي</h3><small class=mut>${Object.keys(jal()).length} اسم متعلَّم</small></div>
<p class=mut style="margin:4px 0 8px">انطق أو اكتب اسم المادة أو جزءاً منه أو رمز البطاقة أو الباركود، ثم العدد. مثال: <b data-noi18n>قميص جروان خمسة</b> · <b data-noi18n>1005 ثلاثة</b> · <b data-noi18n>بدلة جراند 2 بنطلون جينز 4</b>. إذا لم تذكر عدداً يُحتسب 1 (مفيد مع قارئ الباركود). قل <b data-noi18n>تراجع</b> لحذف آخر سطر.</p>
<div class=btns style="align-items:stretch"><button class="${AST.on ? 'bad' : 'pri'}" data-a=jsmic ${SR ? '' : 'disabled title="المتصفح لا يدعم الصوت"'} style="flex:0 0 auto;min-width:130px">${AST.on ? '⏹ إيقاف الاستماع' : 'ابدأ بالصوت'}</button><input id=jsi placeholder="اكتب هنا واضغط Enter — أو امسح الباركود" autocomplete=off onkeydown="if(event.key=='Enter'){AST.add(this.value);this.value=''}" style="flex:1;margin:0"></div>
<p id=jslive class=mut style="min-height:18px;margin:4px 0">${AST.on ? '🔴 جارٍ الاستماع… ' + e(AST.live || '') : SR ? '' : 'الصوت غير مدعوم في هذا المتصفح — استخدم Edge أو Chrome، وتأكد من وجود ميكروفون.'}</p>
<details ${V.jsP ? 'open' : ''} style="margin:6px 0" ontoggle="V.jsP=this.open"><summary style="cursor:pointer;font-weight:700">لصق نص جرد كامل أو رفع ملف نصي</summary><p class=mut style="margin:6px 0">كل مادة بسطر أو افصل بفاصلة. مثال: <b data-noi18n>x212 عدد خمسة</b> · <b data-noi18n>قميص جروان 3 حبات</b> · <b data-noi18n>1005 تنين</b>. إذا تكررت المادة نفسها يُجمع العدد.</p><textarea id=jsta data-noi18n rows=6 style="width:100%;box-sizing:border-box" placeholder="x212 عدد خمسة&#10;قميص جروان 3&#10;x212 عدد 2" oninput="V.jsT=this.value">${e(V.jsT || '')}</textarea><div class=btns><button class=pri onclick="AST.bulk(document.getElementById('jsta').value)">تحليل وإضافة</button><label class=pri style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:8px 12px;border-radius:10px;border:1px solid var(--bd)">رفع ملف نصي (.txt)<input type=file accept=".txt,.csv,text/plain" style="display:none" onchange="AST.file(this)"></label></div></details>
<div class=btns><button data-a=jsai>مطابقة ذكية لما لم يتطابق</button><button data-a=jsu class="${V.jsU ? 'on' : ''}">${V.jsU ? '✓ ' : ''}إظهار غير المعدودة في الأصناف نفسها</button><button data-a=jsx>Excel</button><button data-a=jsnew>جلسة جديدة</button></div>
<div class=kv><span>سطور الجلسة</span><b>${L.length}</b></div><div class=kv><span>مواد معدودة</span><b>${ti}</b></div><div class=kv><span>مجموع القطع المعدودة</span><b>${N(tc)}</b></div>
${last ? `<h4 style="margin:12px 0 4px">آخر ما أُضيف</h4>${last}` : ''}${unT}${catT}${dl}</div>`;
  };
  AST.add = t => addText(t);
  AST.bulk = txt => {
    const L = String(txt || '')
      .split(/[\n\r،,;؛]+/)
      .map(x => x.trim())
      .filter(Boolean);
    if (!L.length) return toast('الصق نص الجرد أولاً');
    let a = 0,
      b = 0;
    for (const x of L) {
      const r = addText(x, true) || [0, 0];
      a += r[0];
      b += r[1];
    }
    V.jsT = '';
    beep(!b);
    render(true);
    toast('أُضيف ' + (a + b) + ' سطر — ' + a + ' متطابق' + (b ? ' و ' + b + ' يحتاج إلى تأكيد' : ''));
  };
  AST.file = inp => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      V.jsT = String(r.result || '');
      V.jsP = true;
      render(true);
      toast('قُرئ الملف — راجع النص واضغط تحليل وإضافة');
    };
    r.readAsText(f, 'utf-8');
    inp.value = '';
  };
  AST.set = (k, id) => {
    const l = D.meta[k];
    if (!l || !id || !D.items[id]) return;
    put('meta', k, { ...l, id, how: 'يدوي' });
    learn(l.rest, id);
    beep(true);
    render(true);
  };
  AST.setN = (k, v) => {
    v = String(v || '').trim();
    const m = v.match(/^#(\S+)\s/),
      id = Object.keys(D.items).find(id => (m ? String(D.items[id].tag) == m[1] : D.items[id].name == v));
    if (id) AST.set(k, id);
    else toast('لم أجد هذه المادة');
  };
  function micStart() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('الصوت غير مدعوم هنا');
    const r = new SR();
    r.lang = 'ar-JO';
    r.continuous = true;
    r.interimResults = true;
    r.onresult = ev => {
      let live = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const x = ev.results[i];
        if (x.isFinal) addText(x[0].transcript);
        else live += x[0].transcript;
      }
      AST.live = live;
      const p = document.getElementById('jslive');
      if (p) p.textContent = '🔴 جارٍ الاستماع… ' + live;
    };
    r.onerror = ev => {
      if (ev.error == 'not-allowed' || ev.error == 'service-not-allowed') {
        AST.on = false;
        toast('اسمح للبرنامج باستخدام الميكروفون');
        render(true);
      } else if (ev.error == 'audio-capture') {
        AST.on = false;
        toast('لا يوجد ميكروفون موصول');
        render(true);
      } else if (ev.error == 'network') {
        toast('الصوت يحتاج إلى إنترنت');
      }
    };
    r.onend = () => {
      if (AST.on)
        try {
          r.start();
        } catch (x) {}
    };
    AST.rec = r;
    AST.on = true;
    try {
      r.start();
    } catch (x) {}
    render(true);
  }
  Object.assign(A, {
    jsmic: () => {
      if (AST.on) {
        AST.on = false;
        try {
          AST.rec && AST.rec.stop();
        } catch (x) {}
        AST.live = '';
        render(true);
      } else micStart();
    },
    jsdel: d => {
      del('meta', d.id);
      render(true);
    },
    jsu: () => {
      V.jsU = !V.jsU;
      render(true);
    },
    jsnew: () =>
      ask(
        'جلسة جرد جديدة',
        [
          [
            'x',
            'سيُمسح كل ما عُدّ في الجلسة الحالية (' +
              lines().length +
              ' سطر). تبقى الأسماء التي تعلّمها المساعد محفوظة. تأكيد؟',
            'ro',
            'نعم'
          ]
        ],
        () => {
          V.quiet = true;
          try {
            lines().forEach(l => del('meta', l.k));
          } finally {
            V.quiet = false;
          }
          render(true);
        }
      ),
    jsai: async () => {
      const un = lines().filter(l => !l.id || !D.items[l.id]);
      if (!un.length) return toast('كل السطور متطابقة');
      const rows = un.map(l => ({ t: l.rest + ' ' + l.q, c: l.c || [] }));
      toast('جاري المطابقة بالذكاء…');
      let r = null;
      try {
        r = await jAi(rows);
      } catch (x) {}
      if (!r) return toast('الذكاء الاصطناعي متاح في نسخة الويب (رابط Claude) — هنا تعمل المطابقة العادية والتعلّم');
      let n = 0;
      r.forEach(a => {
        const l = un[+a.i];
        if (l && a.id && D.items[a.id]) {
          put('meta', l.k, { ...D.meta[l.k], id: a.id, how: 'ذكاء' });
          learn(l.rest, a.id);
          n++;
        }
      });
      toast('الذكاء طابق ' + n + ' من ' + un.length);
      render(true);
    },
    jsx: async () => {
      if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
      const L = lines(),
        agg = {};
      L.forEach(l => {
        if (l.id && D.items[l.id]) agg[l.id] = (agg[l.id] || 0) + (+l.q || 0);
      });
      const wb = XLSX.utils.book_new(),
        add = (n, a, w) => {
          const x = XLSX.utils.aoa_to_sheet(a);
          x['!cols'] = w.map(c => ({ wch: c }));
          XLSX.utils.book_append_sheet(wb, x, n);
        },
        cn = id => {
          const c = D.cats[D.items[id].cat];
          return c ? c.name : 'بدون صنف';
        };
      const ids = Object.keys(agg).sort(
        (a, b) => cn(a).localeCompare(cn(b), 'ar') || (+D.items[a].tag || 0) - (+D.items[b].tag || 0)
      );
      add(
        'الجرد حسب الصنف',
        [
          ['الصنف', 'رمز البطاقة', 'الباركود', 'المادة', 'المسجّل', 'المعدود', 'الفرق', '✓ تمت المطابقة'],
          ...ids.map(id => {
            const i = D.items[id];
            return [cn(id), i.tag || '', i.code || '', i.name, i.qty || 0, agg[id], agg[id] - (i.qty || 0), ''];
          })
        ],
        [16, 12, 16, 34, 10, 10, 10, 14]
      );
      add(
        'يحتاج تأكيد',
        [['النص', 'الكمية'], ...L.filter(l => !l.id || !D.items[l.id]).map(l => [l.t, l.q])],
        [40, 10]
      );
      add(
        'سجل الجلسة',
        [
          ['الوقت', 'النص', 'الكمية', 'المادة', 'الطريقة', 'الموظف'],
          ...L.map(l => [fd(l.ts), l.t, l.q, l.id && D.items[l.id] ? D.items[l.id].name : '', l.how || '', l.by || ''])
        ],
        [20, 36, 10, 30, 10, 14]
      );
      const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      try {
        const x = await claude.use('downloads');
        if (!x) return toast('الحفظ غير متاح هنا');
        await x.save({
          filename: 'jard-' + tdy() + '.xlsx',
          data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        });
      } catch (x) {
        toast('لم يتم الحفظ');
      }
    }
  });
  window.__arNum = arNum;
  window.__astResolve = resolve;
})();

/* ===== كتلة 9 ===== */
/* v169: مطابقة المخزون مع الفواتير */
(function () {
  function recon() {
    const R = {};
    const g = id => R[id] || (R[id] = { p: 0, s: 0, r: 0 });
    for (const p of Object.values(D.purchases)) for (const l of p.lines || []) if (l.id) g(l.id).p += +l.q || 0;
    for (const i of Object.values(D.invs))
      for (const l of i.lines || [])
        if (l.id) {
          if (i.ret) g(l.id).r += +l.q || 0;
          else g(l.id).s += +l.q || 0;
        }
    return Object.entries(D.items).map(([id, it]) => {
      const x = R[id] || { p: 0, s: 0, r: 0 },
        calc = x.p - x.s + x.r,
        rec = +it.qty || 0;
      return { id, it, ...x, calc, rec, df: Math.round((rec - calc) * 1000) / 1000 };
    });
  }
  window.reconHtml = function () {
    const L = recon(),
      q = (V.rcq || '').trim().toLowerCase();
    let A = L.filter(
      x => !q || (x.it.name + ' ' + (x.it.tag || '') + ' ' + (x.it.code || '')).toLowerCase().includes(q)
    );
    const neg = L.filter(x => x.rec < 0).length,
      dif = L.filter(x => x.df != 0).length,
      ok = L.length - dif;
    if (V.rcf == 'neg') A = A.filter(x => x.rec < 0);
    else if (V.rcf == 'dif') A = A.filter(x => x.df != 0);
    A.sort((a, b) =>
      (a.rec < 0) - (b.rec < 0)
        ? (b.rec < 0) - (a.rec < 0)
        : Math.abs(b.df) - Math.abs(a.df) || (+a.it.tag || 0) - (+b.it.tag || 0)
    );
    return `<div class=card><div class=top><h3 style="margin:0">مطابقة المخزون مع الفواتير</h3><button data-a=rcx>Excel</button></div>
<p class=mut style="margin:6px 0">المحسوب = كل المشتريات − كل المبيعات + كل المرتجعات (من أول فاتورة في البرنامج). إذا اختلف المسجّل عن المحسوب، فهذا يعني أن للمادة رصيداً افتتاحياً، أو أنها جُردت وعُدّلت يدوياً، أو أن هناك فاتورة ناقصة أو زائدة.</p>
<div class=btns><button class="${!V.rcf ? 'on' : ''}" data-a=rcf data-id="">الكل (${L.length})</button><button class="${V.rcf == 'dif' ? 'on' : ''}" data-a=rcf data-id=dif>⚠ يوجد فرق (${dif})</button><button class="${V.rcf == 'neg' ? 'on' : ''} bad" data-a=rcf data-id=neg>رصيد سالب (${neg})</button></div>
<div class=kv><span>مواد مطابقة تماماً</span><b class=ok>${ok}</b></div>
<div class=sb><span class=sbi>🔎</span><input id=rcq placeholder="بحث باسم المادة أو الرمز أو الكود" value="${e(V.rcq || '')}" oninput="V.rcq=this.value;clearTimeout(window.__rct);window.__rct=setTimeout(()=>{const b=document.getElementById('rcb');if(b)b.innerHTML=reconRows()},200)"></div>
<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>مشتريات</th><th>مبيعات</th><th>مرتجعات</th><th>المحسوب</th><th>المسجّل</th><th>الفرق</th></tr></thead><tbody id=rcb>${rows(A)}</tbody></table></div></div>`;
  };
  function rows(A) {
    return (
      A.slice(0, 600)
        .map(
          x =>
            `<tr class="${x.rec < 0 ? 'pw' : ''}"><td>${x.it.tag ? '#' + e(x.it.tag) : ''}</td><td class=nm>${e(x.it.name)}</td><td>${N(x.p)}</td><td>${N(x.s)}</td><td>${N(x.r)}</td><td>${N(x.calc)}</td><td class="${x.rec < 0 ? 'bad' : ''}">${N(x.rec)}</td><td class="${x.df ? 'bad' : 'ok'}">${x.df ? (x.df > 0 ? '+' : '') + N(x.df) : '✓'}</td></tr>`
        )
        .join('') || '<tr><td colspan=8 class=mut>لا يوجد</td></tr>'
    );
  }
  window.reconRows = () => {
    const L = recon(),
      q = (V.rcq || '').trim().toLowerCase();
    let A = L.filter(
      x => !q || (x.it.name + ' ' + (x.it.tag || '') + ' ' + (x.it.code || '')).toLowerCase().includes(q)
    );
    if (V.rcf == 'neg') A = A.filter(x => x.rec < 0);
    else if (V.rcf == 'dif') A = A.filter(x => x.df != 0);
    A.sort((a, b) => Math.abs(b.df) - Math.abs(a.df));
    return rows(A);
  };
  Object.assign(A, {
    rcon: () => {
      V.rcon = !V.rcon;
      render(true);
    },
    rcf: d => {
      V.rcf = d.id || '';
      render(true);
    },
    rcx: async () => {
      if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
      const L = recon().sort((a, b) => Math.abs(b.df) - Math.abs(a.df));
      const ws = XLSX.utils.aoa_to_sheet([
        ['رمز البطاقة', 'الباركود', 'المادة', 'مشتريات', 'مبيعات', 'مرتجعات', 'المحسوب', 'المسجّل', 'الفرق'],
        ...L.map(x => [x.it.tag || '', x.it.code || '', x.it.name, x.p, x.s, x.r, x.calc, x.rec, x.df])
      ]);
      ws['!cols'] = [12, 16, 34, 10, 10, 10, 10, 10, 10].map(w => ({ wch: w }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'مطابقة المخزون');
      const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      try {
        const x = await claude.use('downloads');
        if (!x) return toast('الحفظ غير متاح هنا');
        await x.save({
          filename: 'stock-recon-' + tdy() + '.xlsx',
          data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        });
      } catch (x) {
        toast('لم يتم الحفظ');
      }
    }
  });
})();

/* ===== كتلة 10 ===== */
/* v172: تصفية جردية (جرد فعلي كامل للمحل) */
(function () {
  const SK = 'stk';
  const S = () => {
    const s = D.meta && D.meta[SK];
    return s && s.lines ? s : null;
  };
  const sv = o => {
    V.quiet = true;
    try {
      put('meta', SK, o);
    } finally {
      V.quiet = false;
    }
  };
  const nn = x => Math.round((+x || 0) * 1000) / 1000;
  const dt = t => {
    try {
      return new Date(t).toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (x) {
      return '';
    }
  };
  const tg = i => (i && i.tag ? '#' + e(String(i.tag)) : '');
  const big = x => Math.abs(x.df) >= 5 || (x.s > 0 && Math.abs(x.df) / x.s >= 0.5);
  function hist() {
    return Object.entries(D.meta || {})
      .filter(([k, v]) => k.indexOf('stkh_') == 0 && v && v.end)
      .sort((a, b) => b[1].end - a[1].end);
  }
  function calc() {
    const s = S(),
      L = [];
    for (const [id, l] of Object.entries(s.lines)) {
      const i = D.items[id];
      if (!i) continue;
      const now = +i.qty || 0;
      L.push({
        id,
        i,
        s: +l.s || 0,
        c: +l.c || 0,
        now,
        nw: nn((+l.c || 0) + (now - (+l.s || 0))),
        df: nn((+l.c || 0) - (+l.s || 0)),
        cost: +i.cost || 0
      });
    }
    const U = Object.entries(D.items)
      .filter(([id, i]) => !s.lines[id] && (+i.qty || 0) != 0)
      .map(([id, i]) => ({ id, i, now: +i.qty || 0, cost: +i.cost || 0 }));
    return { L, U };
  }
  function res() {
    const s = S();
    const q = (V.stq || '').trim();
    if (!q)
      return '<p class=mut style="margin:6px 2px">اكتب اسم المادة أو رمز البطاقة، أو امسح الباركود — ثم Enter</p>';
    const R = spRes(q).slice(0, 30);
    if (!R.length) return '<p class=bad style="margin:6px 2px">لا توجد مادة بهذا الاسم أو الرمز</p>';
    V.stsi = Math.max(0, Math.min(V.stsi || 0, R.length - 1));
    return R.map(
      ([id, i], k) =>
        `<div class=kv data-a=stkpick data-id="${id}" style="cursor:pointer;border-radius:8px;padding:6px 8px;${k == V.stsi ? 'background:rgba(15,118,110,.14);outline:1px solid rgba(15,118,110,.45)' : ''}"><span>${e(i.name)}<br><small class=mut>${tg(i)} ${e(i.code || '')}</small></span><span>${s && s.lines[id] ? '<b class=ok>✓ معدود ' + N(s.lines[id].c) + '</b>' : ''}</span></div>`
    ).join('');
  }
  function startCard() {
    return `<div class=card><h3 style="margin:0 0 6px">تصفية جردية</h3><p class=mut style="margin:4px 0 10px">عُدّ كل البضاعة الموجودة فعلياً في المحل، وسيطابق البرنامج المخزون عليها.</p><ol style="margin:0 0 12px;padding-inline-start:20px;line-height:1.9"><li>اضغط "بدء تصفية جردية جديدة".</li><li>ابحث عن المادة أو امسح الباركود واضغط <b>Enter</b>.</li><li>تُفتح نافذة <b>الكمية الحالية</b>: اكتب العدد الموجود فعلياً واضغط Enter.</li><li>أكمل لجميع المواد. يُحفظ الجرد أولاً بأول، ويمكنك إكماله على أكثر من يوم.</li><li>عند الانتهاء اضغط <b>إنهاء الجرد</b> وراجع الفروقات، ثم <b>اعتمد التصفية</b>.</li></ol><button class=pri data-a=stkgo>بدء تصفية جردية جديدة</button></div>`;
  }
  function histCard() {
    const H = hist();
    if (!H.length) return '';
    return `<div class=card><h3>سجل التصفيات الجردية</h3>${H.map(([k, h]) => `<div class=kv><span>${dt(h.end)}<br><small class=mut>${h.tot ? `معدود ${h.tot.n} مادة · نقص ${N(h.tot.sp)} قطعة (${M(h.tot.sv)}) · زيادة ${N(h.tot.pp)} قطعة (${M(h.tot.pv)})` : ''}</small></span><span><button data-a=stkhx data-id="${k}">Excel</button></span></div>`).join('')}</div>`;
  }
  function countView() {
    const s = S();
    const L = Object.entries(s.lines)
      .filter(([id]) => D.items[id])
      .sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
    const pcs = L.reduce((t, [, l]) => t + (+l.c || 0), 0);
    return `<div class=card><div class=top><h3 style="margin:0">تصفية جردية — قيد العد</h3><span class=mut>بدأت ${dt(s.start)}</span></div>
<div class=kv><span>مواد معدودة</span><b>${L.length} من ${Object.keys(D.items).length}</b></div><div class=kv><span>مجموع القطع المعدودة</span><b>${N(pcs)}</b></div>
<div class=sb><span class=sbi>🔎</span><input id=stq placeholder="ابحث باسم المادة أو رمز البطاقة أو امسح الباركود ثم Enter" autocomplete=off value="${e(V.stq || '')}"></div><div id=stres>${res()}</div>
<div class=btns style="margin-top:10px"><button class=pri data-a=stkrev>✔ إنهاء الجرد ومراجعة الفروقات</button><button data-a=stkblind>${s.blind ? '👁 إظهار الكمية المسجّلة' : '🙈 إخفاء الكمية المسجّلة'}</button><button class=bad data-a=stkcancel>إلغاء الجرد</button></div>
<p class=mut style="margin:8px 2px 0">العدّ الأعمى (إخفاء الكمية المسجّلة) أدق، لأنك تعدّ ما أمامك دون أن يؤثر عليك الرقم.</p></div>
<div class=card><h3>المواد المعدودة (${L.length})</h3><div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>المعدود</th>${s.blind ? '' : '<th>المسجّل</th>'}<th></th></tr></thead><tbody>${
      L.slice(0, 800)
        .map(([id, l]) => {
          const i = D.items[id];
          return `<tr><td>${tg(i)}</td><td class=nm>${e(i.name)}</td><td><b>${N(l.c)}</b></td>${s.blind ? '' : `<td>${N(i.qty)}</td>`}<td><button data-a=stkedit data-id="${id}">تعديل</button> <button data-a=stkdel data-id="${id}">حذف</button></td></tr>`;
        })
        .join('') || '<tr><td colspan=5 class=mut>لم تُعَدّ أي مادة بعد</td></tr>'
    }</tbody></table></div></div>`;
  }
  function review() {
    const { L, U } = calc(),
      md = V.stku || 'zero';
    const sh = L.filter(x => x.df < 0),
      pl = L.filter(x => x.df > 0),
      ok = L.length - sh.length - pl.length,
      bg = L.filter(big);
    const sp = -sh.reduce((t, x) => t + x.df, 0),
      sv2 = -sh.reduce((t, x) => t + x.df * x.cost, 0),
      pp = pl.reduce((t, x) => t + x.df, 0),
      pv = pl.reduce((t, x) => t + x.df * x.cost, 0),
      up = U.reduce((t, x) => t + x.now, 0),
      uv = U.reduce((t, x) => t + x.now * x.cost, 0);
    const A2 = [...L].sort((a, b) => Math.abs(b.df) - Math.abs(a.df));
    return `<div class=card><div class=top><h3 style="margin:0">📊 مراجعة الفروقات قبل الاعتماد</h3><button data-a=stkx>Excel</button></div>
<div class=kv><span>مواد معدودة</span><b>${L.length}</b></div><div class=kv><span>مطابقة تماماً</span><b class=ok>${ok}</b></div>
<div class=kv><span>نقص (${sh.length} مادة)</span><b class=bad>${N(sp)} قطعة · ${M(sv2)}</b></div><div class=kv><span>زيادة (${pl.length} مادة)</span><b>${N(pp)} قطعة · ${M(pv)}</b></div>
${bg.length ? `<p class=bad style="margin:8px 2px">⚠ ${bg.length} مادة فرقها كبير (5 قطع أو أكثر، أو نصف الكمية). يُفضَّل إعادة عدّها قبل الاعتماد.</p>` : ''}
<p class=mut style="margin:6px 2px">إذا بيعت مادة بعد عدّها، يحتسب البرنامج البيع تلقائياً، فلا حاجة لإعادة عدّها.</p></div>
<div class=card><h3>المواد التي لم تُعَدّ (${U.length} مادة · ${N(up)} قطعة · ${M(uv)})</h3><p class=mut style="margin:2px">ماذا تريد أن يحدث لها عند الاعتماد؟</p>
<div class=btns><button class="${md == 'zero' ? 'on' : ''}" data-a=stku data-id=zero>تُصفَّر (غير موجودة في المحل)</button><button class="${md == 'keep' ? 'on' : ''}" data-a=stku data-id=keep>تبقى كما هي</button></div>
${
  U.length
    ? `<div class=ptw style="max-height:260px;overflow:auto"><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>المسجّل</th><th></th></tr></thead><tbody>${U.slice(
        0,
        400
      )
        .map(
          x =>
            `<tr><td>${tg(x.i)}</td><td class=nm>${e(x.i.name)}</td><td class="${x.now < 0 ? 'bad' : ''}">${N(x.now)}</td><td><button data-a=stkedit data-id="${x.id}">عدّها</button></td></tr>`
        )
        .join('')}</tbody></table></div>`
    : ''
}</div>
<div class=card><h3>الفروقات</h3><div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>المسجّل وقت العد</th><th>المعدود</th><th>الفرق</th><th>قيمة الفرق</th><th></th></tr></thead><tbody>${
      A2.slice(0, 800)
        .map(
          x =>
            `<tr class="${big(x) ? 'pw' : ''}"><td>${tg(x.i)}</td><td class=nm>${e(x.i.name)}</td><td>${N(x.s)}</td><td><b>${N(x.c)}</b></td><td class="${x.df < 0 ? 'bad' : x.df > 0 ? '' : 'ok'}">${x.df ? (x.df > 0 ? '+' : '') + N(x.df) : '✓'}</td><td>${x.df ? M(x.df * x.cost) : ''}</td><td>${big(x) ? `<button data-a=stkre data-id="${x.id}">أعد العد</button>` : ''}</td></tr>`
        )
        .join('') || '<tr><td colspan=7 class=mut>لا توجد مواد معدودة</td></tr>'
    }</tbody></table></div>
<div class=btns style="margin-top:10px"><button data-a=stkback>↩ رجوع للعد</button><button class=pri data-a=stkok>✅ اعتمد التصفية الجردية</button></div></div>`;
  }
  function qty(id, mode) {
    const s = S(),
      i = D.items[id];
    if (!s || !i) return;
    const l = s.lines[id],
      m = $('#m');
    m.innerHTML = `<div class=box><h3>الكمية الحالية</h3><p style="margin:4px 0"><b>${e(i.name)}</b><br><span class=mut>${tg(i)} ${e(i.code || '')}</span></p>${s.blind ? '' : `<p class=mut style="margin:4px 0">المسجّل بالبرنامج: ${N(i.qty)}</p>`}${l ? `<p style="margin:4px 0">معدود سابقاً: <b>${N(l.c)}</b></p><label>ماذا تريد أن تفعل؟<select id=stmode><option value=add ${mode != 'set' ? 'selected' : ''}>إضافة إلى المعدود (المادة نفسها في مكان آخر)</option><option value=set ${mode == 'set' ? 'selected' : ''}>استبدال المعدود بالرقم الجديد</option></select></label>` : ''}<label>الكمية الموجودة فعلياً<input id=stqty type=number step=any min=0 inputmode=decimal></label><p id=sterr class=bad style="margin:4px 0;min-height:1em"></p><div class=row><button class=pri id=stok>حفظ (Enter)</button><button id=stno>إلغاء (Esc)</button></div></div>`;
    m.style.display = 'flex';
    const inp = $('#stqty'),
      close = () => {
        m.style.display = 'none';
        m.innerHTML = '';
        setTimeout(() => {
          const q = $('#stq');
          if (q) q.focus();
        }, 30);
      };
    const ok = () => {
      const raw = inp.value.trim(),
        v = parseFloat(raw);
      if (raw === '' || isNaN(v) || v < 0) {
        $('#sterr').textContent = 'اكتب الكمية (صفر أو أكثر)';
        inp.focus();
        return;
      }
      const s2 = S();
      if (!s2) return close();
      const o = JSON.parse(JSON.stringify(s2)),
        old = o.lines[id],
        md = old ? ($('#stmode') || {}).value || 'add' : 'set',
        now = +D.items[id].qty || 0;
      o.lines[id] = old
        ? md == 'add'
          ? { ...old, c: nn(old.c + v), t: Date.now() }
          : { ...old, c: nn(v), s: now, t: Date.now() }
        : { c: nn(v), s: now, t: Date.now(), n: i.name };
      sv(o);
      V.stq = '';
      V.stsi = 0;
      toast('✓ ' + i.name + ' = ' + N(o.lines[id].c));
      close();
      render(true);
      setTimeout(() => {
        const q = $('#stq');
        if (q) q.focus();
      }, 40);
    };
    inp.addEventListener('keydown', ev => {
      if (ev.key == 'Enter') {
        ev.preventDefault();
        ev.stopPropagation();
        ok();
      } else if (ev.key == 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        close();
      }
    });
    $('#stok').onclick = ok;
    $('#stno').onclick = close;
    setTimeout(() => inp.focus(), 20);
  }
  function pickSel() {
    const q = (V.stq || '').trim();
    if (!q) return;
    const R = spRes(q);
    if (!R.length) return toast('لا توجد مادة بهذا الاسم أو الرمز');
    const ex = R.find(([, i]) => String(i.code || '').toLowerCase() == q.toLowerCase() || String(i.tag || '') == q);
    qty((ex || R[Math.min(V.stsi || 0, R.length - 1)])[0]);
  }
  async function xl(name, rows) {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [12, 16, 34, 12, 12, 10, 10, 12, 14].map(w => ({ wch: w }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'التصفية الجردية');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: name,
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  }
  const HDR = [
    'رمز البطاقة',
    'الباركود',
    'المادة',
    'المسجّل وقت العد',
    'المعدود',
    'الفرق',
    'التكلفة',
    'قيمة الفرق',
    'ملاحظة'
  ];
  window.stkPage = function () {
    const s = S();
    if (!s) return startCard() + histCard();
    return V.stkr ? review() : countView();
  };
  document.addEventListener('input', ev => {
    if (ev.target && ev.target.id == 'stq') {
      V.stq = ev.target.value;
      V.stsi = 0;
      const b = $('#stres');
      if (b) b.innerHTML = res();
    }
  });
  document.addEventListener(
    'keydown',
    ev => {
      const t = ev.target;
      if (!t || t.id != 'stq') return;
      if (ev.key == 'Enter') {
        ev.preventDefault();
        ev.stopPropagation();
        pickSel();
      } else if (ev.key == 'ArrowDown' || ev.key == 'ArrowUp') {
        ev.preventDefault();
        ev.stopPropagation();
        V.stsi = Math.max(0, (V.stsi || 0) + (ev.key == 'ArrowDown' ? 1 : -1));
        const b = $('#stres');
        if (b) b.innerHTML = res();
      }
    },
    true
  );
  Object.assign(A, {
    stkgo: () => {
      sv({ id: uid(), start: Date.now(), blind: true, lines: {} });
      V.stkr = false;
      V.stq = '';
      render(true);
      setTimeout(() => {
        const q = $('#stq');
        if (q) q.focus();
      }, 40);
    },
    stkpick: d => qty(d.id),
    stkedit: d => qty(d.id, 'set'),
    stkre: d => qty(d.id, 'set'),
    stkdel: d => {
      const s = S(),
        i = D.items[d.id];
      if (!s || !s.lines[d.id]) return;
      ask('حذف ' + (i ? i.name : 'المادة') + ' من الجرد؟', [], () => {
        const o = JSON.parse(JSON.stringify(S()));
        delete o.lines[d.id];
        sv(o);
        render(true);
      });
    },
    stkblind: () => {
      const o = JSON.parse(JSON.stringify(S()));
      o.blind = !o.blind;
      sv(o);
      render(true);
    },
    stkcancel: () =>
      ask(
        'إلغاء التصفية الجردية',
        [['x', 'سيُمسح كل العدّ الذي أجريته، ولن يتغيّر المخزون. تأكيد؟', 'ro', 'نعم']],
        () => {
          V.stkr = false;
          del('meta', SK);
        }
      ),
    stkrev: () => {
      const s = S();
      if (!s || !Object.keys(s.lines).length) return toast('لم تعدّ أي مادة بعد');
      V.stkr = true;
      V.stku = V.stku || 'zero';
      render(true);
      window.scrollTo(0, 0);
    },
    stkback: () => {
      V.stkr = false;
      render(true);
    },
    stku: d => {
      V.stku = d.id;
      render(true);
    },
    stkx: () => {
      const { L, U } = calc(),
        md = V.stku || 'zero';
      xl('stocktake-review-' + tdy() + '.xlsx', [
        HDR,
        ...[...L]
          .sort((a, b) => Math.abs(b.df) - Math.abs(a.df))
          .map(x => [
            x.i.tag || '',
            x.i.code || '',
            x.i.name,
            x.s,
            x.c,
            x.df,
            x.cost,
            nn(x.df * x.cost),
            big(x) ? 'فرق كبير' : ''
          ]),
        ...U.map(x => [
          x.i.tag || '',
          x.i.code || '',
          x.i.name,
          x.now,
          '',
          md == 'zero' ? -x.now : 0,
          x.cost,
          md == 'zero' ? nn(-x.now * x.cost) : 0,
          'لم تُعَدّ'
        ])
      ]);
    },
    stkhx: d => {
      const h = D.meta[d.id];
      if (!h) return;
      xl('stocktake-' + new Date(h.end).toISOString().slice(0, 10) + '.xlsx', [
        HDR,
        ...(h.lines || []).map(r => [r[1], r[2], r[3], r[4], r[5], r[6], r[7], nn(r[6] * r[7]), '']),
        ...(h.unc || []).map(r => [
          r[1],
          r[2],
          r[3],
          r[4],
          '',
          h.mode == 'zero' ? -r[4] : 0,
          r[5],
          h.mode == 'zero' ? nn(-r[4] * r[5]) : 0,
          'لم تُعَدّ'
        ])
      ]);
    },
    stkok: () => {
      const { L, U } = calc(),
        md = V.stku || 'zero',
        n = L.filter(x => x.nw != x.now).length + (md == 'zero' ? U.length : 0);
      ask(
        'اعتماد التصفية الجردية',
        [
          [
            'x',
            'ستُعدَّل كمية ' +
              n +
              ' مادة لتطابق الجرد الفعلي' +
              (md == 'zero' ? ' (منها ' + U.length + ' مادة لم تُعَدّ ستُصفَّر)' : '') +
              '. لا يمكن التراجع عن هذه الخطوة. تأكيد؟',
            'ro',
            'نعم'
          ]
        ],
        () => {
          const s = S();
          if (!s) return;
          const c = calc(),
            sh = c.L.filter(x => x.df < 0),
            pl = c.L.filter(x => x.df > 0);
          const tot = {
            n: c.L.length,
            sp: -sh.reduce((t, x) => t + x.df, 0),
            sv: -sh.reduce((t, x) => t + x.df * x.cost, 0),
            pp: pl.reduce((t, x) => t + x.df, 0),
            pv: pl.reduce((t, x) => t + x.df * x.cost, 0),
            u: md == 'zero' ? c.U.length : 0
          };
          V.quiet = true;
          try {
            for (const x of c.L) if (x.nw != x.now) put('items', x.id, { ...D.items[x.id], qty: x.nw });
            if (md == 'zero') for (const u of c.U) put('items', u.id, { ...D.items[u.id], qty: 0 });
            put('meta', 'stkh_' + s.id, {
              start: s.start,
              end: Date.now(),
              mode: md,
              tot,
              lines: c.L.map(x => [x.id, x.i.tag || '', x.i.code || '', x.i.name, x.s, x.c, x.df, x.cost]),
              unc: c.U.map(u => [u.id, u.i.tag || '', u.i.code || '', u.i.name, u.now, u.cost])
            });
            del('meta', SK);
          } finally {
            V.quiet = false;
          }
          V.stkr = false;
          V.stq = '';
          toast('✅ تم اعتماد التصفية الجردية — أصبح المخزون مطابقاً للجرد الفعلي');
          render(true);
          if (typeof cloudBackup == 'function')
            try {
              cloudBackup('تصفية جردية');
            } catch (x) {}
        }
      );
    }
  });
  try {
    if (!T.find(t => t[0] == 'stk')) {
      T.push(['stk', 'تصفية جردية', () => stkPage()]);
      if (Array.isArray(SUB) && !SUB.includes('stk') && MODE != 'pos') SUB.push('stk');
      NI.stk = NI.stock;
      TABP.stk = 'stk';
      if (!LK.includes('stk')) LK.push('stk');
      const k = T.findIndex(t => t[0] == 'stock');
      if (k >= 0) {
        const f = T[k][2];
        T[k][2] = () =>
          `<div class=btns><button class=pri data-a=tab data-id=stk>تصفية جردية — جرد فعلي لكل المحل${S() ? ' (يوجد جرد مفتوح)' : ''}</button></div>` +
          f();
      }
    }
  } catch (x) {
    console.error('stk init', x);
  }
})();
