/* ===== كتلة 38 ===== */
/* v215: مساعد الجرد بالصوت — فهم أسماء الحروف الإنجليزية (اكس، دبليو…) وربطها بالأرقام ككود */
(function () {
  if (!window.AST) return;
  const nz = x =>
    String(x == null ? '' : x)
      .toLowerCase()
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  const MAP = {
    'ايه': ['a'],
    'اي': ['e', 'i', 'a'],
    'ئي': ['e', 'i'],
    'بي': ['b', 'p'],
    'بيه': ['b'],
    'سي': ['c'],
    'سيه': ['c'],
    'دي': ['d'],
    'ديه': ['d'],
    'اف': ['f'],
    'ايف': ['f'],
    'جي': ['g', 'j'],
    'جيه': ['g'],
    'اتش': ['h'],
    'اتشي': ['h'],
    'اتشه': ['h'],
    'هاش': ['h'],
    'ايتش': ['h'],
    'جاي': ['j'],
    'كي': ['k'],
    'كيه': ['k'],
    'كاي': ['k'],
    'ال': ['l'],
    'ايل': ['l'],
    'ام': ['m'],
    'ايم': ['m'],
    'ان': ['n'],
    'اين': ['n'],
    'او': ['o'],
    'اوه': ['o'],
    'كيو': ['q'],
    'ار': ['r'],
    'اار': ['r'],
    'اس': ['s'],
    'ايس': ['s'],
    'تي': ['t'],
    'تيه': ['t'],
    'يو': ['u'],
    'في': ['v'],
    'فيه': ['v'],
    'دبليو': ['w'],
    'دابليو': ['w'],
    'دبليوو': ['w'],
    'دبلو': ['w'],
    'ضبليو': ['w'],
    'اكس': ['x'],
    'اكسس': ['x'],
    'ايكس': ['x'],
    'واي': ['y'],
    'زد': ['z'],
    'زيد': ['z'],
    'زي': ['z']
  };
  const codes = () => {
    const S = new Set();
    try {
      for (const i of Object.values(D.items)) {
        if (i.code) S.add(nz(i.code).replace(/\s+/g, ''));
        if (i.tag) S.add(String(i.tag).toLowerCase());
      }
    } catch (x) {}
    return S;
  };
  const isN = t => /^\d+(\.\d+)?$/.test(t) || /^\d+$/.test(String((window.__arNum || (x => x))(t)));
  function pre(raw) {
    let s = nz(raw);
    if (!s) return s;
    s = s
      .replace(/دبل\s+يو/g, 'دبليو')
      .replace(/([a-z])\s*-\s*(\d)/g, '$1$2')
      .replace(/([^\s\da-z.])(\d)/g, '$1 $2');
    const C = codes(),
      T = s.split(' '),
      o = [];
    for (let i = 0; i < T.length; i++) {
      const t = T[i],
        n = T[i + 1];
      if (n && /^\d+$/.test(n)) {
        let L = null,
          w = false;
        if (MAP[t]) L = MAP[t];
        else if (/^[a-z]{1,2}$/.test(t)) L = [t];
        else if (t.length > 1 && t[0] == 'و') {
          const r = t.slice(1);
          if (MAP[r]) {
            L = MAP[r];
            w = true;
          } else if (/^[a-z]{1,2}$/.test(r)) {
            L = [r];
            w = true;
          }
        }
        if (L) {
          const pick = L.find(l => C.has(l + n)) || L[0];
          o.push(pick + n);
          i++;
          continue;
        }
      }
      o.push(t);
    }
    for (let j = 0; j < o.length; j++) {
      if (/^[a-z]+\d+$/.test(o[j]) && C.has(o[j])) {
        let k = j - 1;
        while (k >= 0 && !isN(o[k]) && !/^[a-z]+\d+$/.test(o[k])) k--;
        if (k < j - 1) {
          o.splice(k + 1, j - 1 - k);
          j = k + 1;
        }
      }
    }
    s = o.join(' ');
    s = s
      .replace(/(^|\s)و\s+(?=[a-z]+\d)/g, ' ')
      .replace(/(^|\s)و(?=[a-z]+\d)/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return s;
  }
  window.__astPre = pre;
  const add0 = AST.add,
    bulk0 = AST.bulk;
  AST.add = t => add0(pre(t));
  AST.bulk = txt =>
    bulk0(
      String(txt || '')
        .split(/(\r?\n)/)
        .map(x => (/\n/.test(x) ? x : pre(x)))
        .join('')
    );
  const score = t => {
    const p = pre(t),
      C = codes();
    let s = 0;
    for (const m of p.match(/[a-z]+\d+/g) || []) s += C.has(m) ? 3 : 1;
    return s;
  };
  function mic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('الصوت غير مدعوم هنا');
    const r = new SR();
    r.lang = 'ar-JO';
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 5;
    r.onresult = ev => {
      let live = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const x = ev.results[i];
        if (x.isFinal) {
          let best = x[0].transcript,
            bs = score(best);
          for (let k = 1; k < x.length; k++) {
            const sc = score(x[k].transcript);
            if (sc > bs) {
              bs = sc;
              best = x[k].transcript;
            }
          }
          AST.add(best);
        } else live += x[0].transcript;
      }
      AST.live = live;
      const p = document.getElementById('jslive');
      if (p) p.textContent = '🔴 جارٍ الاستماع… ' + live + (live ? '  ←  ' + pre(live) : '');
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
  A.jsmic = () => {
    if (AST.on) {
      AST.on = false;
      try {
        AST.rec && AST.rec.stop();
      } catch (x) {}
      AST.live = '';
      render(true);
    } else mic();
  };
})();
