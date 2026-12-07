/* ===== كتلة 39 ===== */
/* v216: رسالة ترحيب واتساب + رابط تقييم جوجل لكل عميل جديد */
(function () {
  const RV = 'https://search.google.com/local/writereview?placeid=ChIJiY42PhVhGxUR_XUpfqNYr6w';
  const DEF =
    'أهلاً {الاسم} 👋\nشكراً لزيارتك {المحل}، نتمنى تكون مبسوط بمشترياتك 🤍\nرأيك بهمنا كثير، إذا بتحب تقيّمنا على جوجل من هون:\n{الرابط}';
  const css = `#wash{position:fixed;left:50%;bottom:96px;transform:translate(-50%,20px);opacity:0;z-index:9998;width:min(420px,calc(100vw - 24px));padding:14px 14px 12px;border-radius:22px;background:rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.95);box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 24px 50px -18px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);transition:transform .25s cubic-bezier(.2,.9,.3,1.2),opacity .2s;color:#1d1d1f;direction:rtl;pointer-events:none}
#wash.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}
#wash .wt{display:flex;align-items:center;gap:10px}
#wash .wi{width:42px;height:42px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#5be37a,#25d366);color:#fff}
#wash .wn{flex:1;min-width:0}#wash .wn b{display:block;font-size:15px}#wash .wn small{color:#8e8e93;font-size:12.5px;direction:ltr;display:inline-block}
#wash .wx{background:rgba(118,118,128,.14)!important;border:0!important;width:30px;height:30px;min-height:0!important;padding:0!important;border-radius:50%!important;color:#3a3a3c!important;font-size:15px;box-shadow:none!important;cursor:pointer}
#wash .wb{display:flex;gap:8px;margin-top:12px}
#wash .wb a,#wash .wb button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:46px;border-radius:23px;font-weight:600;font-size:15px;text-decoration:none;cursor:pointer;border:0;font-family:inherit}
#wash .wb a{background:linear-gradient(180deg,#38d86b,#1fb655);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 10px 22px -10px rgba(31,182,85,.8)}
#wash .wb button{flex:0 0 auto;padding:0 18px;background:rgba(118,118,128,.14);color:#1d1d1f}
#wash .wwarn{margin-top:8px;font-size:12.5px;color:#ff3b30}
.wabx textarea{width:100%;box-sizing:border-box;min-height:120px;font-family:inherit}
.wabx .wap{white-space:pre-wrap;margin-top:8px;padding:12px 14px;border-radius:16px 16px 4px 16px;background:#dcf8c6;color:#111;font-size:14px;line-height:1.5;max-width:420px}
.wacl{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(180deg,#38d86b,#1fb655)!important;color:#fff!important;border:0!important;border-radius:999px!important;padding:6px 14px!important;font-weight:600;text-decoration:none;font-size:13px}`;
  const st = document.createElement('style');
  st.id = 'wacss';
  st.textContent = css;
  document.head.appendChild(st);
  const WA =
    '<svg viewBox="0 0 24 24" width=22 height=22 fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z"/></svg>';
  const U = () => {
    try {
      return UI() || {};
    } catch (x) {
      return {};
    }
  };
  const ph = p => {
    let d = String(p || '')
      .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
      .replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0') && d.length == 10) d = '962' + d.slice(1);
    else if (d.length == 9 && d[0] == '7') d = '962' + d;
    return d;
  };
  const msg = (name, tx) => {
    const u = U();
    return String(tx != null ? tx : u.wam || DEF)
      .replace(/\{الاسم\}/g, (name || '').trim() || '')
      .replace(/\{المحل\}/g, u.co || 'محلنا')
      .replace(/\{الرابط\}/g, u.wrv || RV)
      .replace(/ +\n/g, '\n')
      .replace(/أهلاً  /, 'أهلاً ')
      .trim();
  };
  const link = (p, name) => 'https://wa.me/' + ph(p) + '?text=' + encodeURIComponent(msg(name));
  window.waLink = link;
  window.waPrev = t => {
    t.nextElementSibling.textContent = msg('أحمد', t.value);
  };
  let el = null,
    tm = null;
  function hide() {
    if (el) {
      el.classList.remove('on');
      clearTimeout(tm);
    }
  }
  function show(p, name, id) {
    if (U().waoff) return;
    if (!ph(p)) return;
    if (!el) {
      el = document.createElement('div');
      el.id = 'wash';
      document.body.appendChild(el);
    }
    const noR = false;
    el.innerHTML = `<div class=wt><span class=wi>${WA}</span><span class=wn><b>عميل جديد: ${e(name || 'بدون اسم')}</b><small>+${e(ph(p))}</small></span><button class=wx type=button title="إغلاق">✕</button></div>
<div class=wb><a href="${link(p, name)}" target=_blank rel=noopener>${WA} إرسال ترحيب واتساب</a><button type=button class=wl>لاحقاً</button></div>${noR ? '<div class=wwarn>⚠ لا يوجد رابط تقييم جوجل — أضفه من الإعدادات ← الثيم وإعدادات الصفحة</div>' : ''}`;
    el.querySelector('.wx').onclick = hide;
    el.querySelector('.wl').onclick = hide;
    el.querySelector('a').onclick = ev => {
      ev.preventDefault();
      openWA(p, name);
      try {
        const cid = id && D.clients[id] ? id : p,
          c = D.clients[cid];
        if (c) {
          const q = V.quiet;
          V.quiet = true;
          try {
            putBase('clients', cid, { ...c, wa: Date.now() });
          } finally {
            V.quiet = q;
          }
        }
      } catch (x) {}
      setTimeout(hide, 400);
    };
    setTimeout(() => el.classList.add('on'), 30);
    clearTimeout(tm);
    tm = setTimeout(hide, 45000);
  }
  window.waWelcome = show;
  const isDesk = () => !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  function openWA(p, n) {
    const num = ph(p),
      t = encodeURIComponent(msg(n));
    if (isDesk()) {
      if ((U().wamode || 'web') == 'app') {
        const a = document.createElement('a');
        a.href = 'whatsapp://send?phone=' + num + '&text=' + t;
        document.body.appendChild(a);
        a.click();
        a.remove();
        return {};
      }
      const W = Math.min(520, screen.availWidth - 40),
        H = Math.min(780, screen.availHeight - 60),
        L = Math.max(0, screen.availWidth - W - 30),
        T = Math.max(0, Math.round((screen.availHeight - H) / 2));
      return window.open(
        'https://web.whatsapp.com/send?phone=' + num + '&text=' + t,
        'grandwa',
        'popup=yes,width=' + W + ',height=' + H + ',left=' + L + ',top=' + T
      );
    }
    return window.open('https://wa.me/' + num + '?text=' + t, '_blank');
  }
  window.openWA = openWA;
  {
    const s2 = document.createElement('style');
    s2.textContent =
      '.clx{display:inline-flex;gap:6px;margin-inline-start:10px;vertical-align:middle}.clx button{width:34px;height:34px;min-height:0!important;padding:0!important;border-radius:50%!important;border:0!important;box-shadow:none!important;background:rgba(118,118,128,.12)!important;font-size:15px;cursor:pointer;line-height:1}.clx .cldb{background:rgba(255,59,48,.12)!important}.clx .clw{background:rgba(37,211,102,.16)!important}';
    document.head.appendChild(s2);
  }
  function auto(id, p, n) {
    if (U().waoff || !ph(p)) return;
    let w = null;
    try {
      w = openWA(p, n);
    } catch (x) {}
    if (w) {
      try {
        const c = D.clients[id];
        if (c) {
          const q = V.quiet;
          V.quiet = true;
          try {
            putBase('clients', id, { ...c, wa: Date.now() });
          } finally {
            V.quiet = q;
          }
        }
      } catch (x) {}
      setTimeout(() => {
        try {
          toast('📲 فُتح واتساب برسالة الترحيب — اضغط إرسال');
        } catch (x) {}
      }, 300);
    } else setTimeout(() => show(p, n, id), 700);
  }
  window.waWelcome = auto; /* بينادى من put */
  A.wasend = d => {
    const c = D.clients && D.clients[d.id];
    if (c) {
      const w = openWA(c.phone || d.id, c.name);
      if (!w) show(c.phone || d.id, c.name, d.id);
    }
  };
  /* إعدادات الرسالة */
  const box = () => {
    const u = U();
    return `<div class=wabx style="margin-top:14px"><label class=mut style="display:block">رسالة ترحيب واتساب للعملاء الجدد</label>
<label class=mut style="display:block;margin-top:8px;font-size:12.5px">رابط التقييم على جوجل</label><input dir=ltr placeholder="https://g.page/r/.../review" value="${e(u.wrv || RV)}" onchange="saveUI({wrv:this.value.trim()})" autocomplete=off>
<label class=mut style="display:block;margin-top:8px;font-size:12.5px">نص الرسالة — استخدم <b data-noi18n>{الاسم}</b> · <b data-noi18n>{المحل}</b> · <b data-noi18n>{الرابط}</b></label><textarea oninput="waPrev(this)" onchange="saveUI({wam:this.value})">${e(u.wam || DEF)}</textarea><div class=wap data-noi18n>${e(msg('أحمد'))}</div>
<label class=mut style="display:block;margin-top:8px;font-size:12.5px">طريقة الفتح على الكمبيوتر</label><select onchange="saveUI({wamode:this.value})"><option value=web ${(u.wamode || 'web') == 'web' ? 'selected' : ''}>نافذة صغيرة داخل الشاشة (واتساب ويب)</option><option value=app ${u.wamode == 'app' ? 'selected' : ''}>تطبيق واتساب بزنس على الكمبيوتر</option></select>
<label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13.5px"><input type=checkbox ${u.waoff ? '' : 'checked'} onchange="saveUI({waoff:!this.checked})" style="width:auto;margin:0"> افتح واتساب تلقائياً برسالة الترحيب عند إضافة عميل جديد</label>
<div class=btns style="margin-top:6px"><button data-a=wareset>↺ استعد النص الأصلي</button></div></div>`;
  };
  A.wareset = () => saveUI({ wam: '' });
  try {
    const P0 = window.pageSet;
    if (typeof P0 == 'function' && !P0.__wa) {
      const P = function () {
        let h = P0.apply(this, arguments);
        const k = h.indexOf('<label class=mut style="display:block;margin-top:12px">العملة</label>');
        if (k < 0) return h;
        return h.slice(0, k) + box() + h.slice(k);
      };
      P.__wa = 1;
      window.pageSet = P;
      try {
        pageSet = P;
      } catch (x) {}
    }
  } catch (x) {
    console.error('v216', x);
  }
})();
