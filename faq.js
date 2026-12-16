/* سند — مساعد الرد (FAQ). إجابات جاهزة من faq.json، بحث بالكلمات المفتاحية محليًا.
   مفيش أي API مدفوع، ومفيش أي بيانات بتتبعت لأي جهة. */
(function () {
  'use strict';
  var DATA = null, loading = false, isOpen = false, built = false;
  var log = [];          // {who:'q',text} | {who:'a',id} | {who:'a',fallback:true} | {who:'a',text}
  var WA = '966509384995', WADISP = { ar: '٠٥٠٩٣٨٤٩٩٥', en: '+966 50 938 4995' };

  function L() { return (window.lang === 'en' || document.documentElement.lang === 'en') ? 'en' : 'ar'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A')
         .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
    s = s.replace(/[^\w\u0600-\u06FF\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }
  var STOP = {};
  ('من في على عن هل ازاي إزاي ايه إيه هو هي مع لو ولا او أو و ال ده دي كده فين امتى ليه يعني ممكن بس عشان بتاع اللي انا انت يا انا ' +
   'the a an is are am do does did how what can i my to of and for in on it its this that with me you your ').split(/\s+/).forEach(function (w) { if (w) STOP[w] = 1; });
  function variants(w) {
    var o = [w];
    if (w.length > 3 && w.slice(0, 2) === '\u0627\u0644') o.push(w.slice(2));
    var last = w.charAt(w.length - 1);
    if (w.length > 3 && (last === '\u0647' || last === '\u064A')) o.push(w.slice(0, -1));
    if (w.length > 4 && w.slice(-2) === '\u0627\u062A') o.push(w.slice(0, -2));
    return o;
  }
  function tokens(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (!w || w.length < 2 || STOP[w]) return;
      variants(w).forEach(function (v) { if (v.length >= 2 && !STOP[v]) out.push(v); });
    });
    return out;
  }
  function kwSet(item) {
    var set = {};
    (item.kw || []).forEach(function (k) {
      var n = norm(k);
      if (!n) return;
      if (n.indexOf(' ') >= 0) { set[n] = 1; return; }
      variants(n).forEach(function (v) { set[v] = 1; });
    });
    return set;
  }
  function score(item, qTokens, qNorm) {
    var ks = kwSet(item), s = 0, i;
    for (i = 0; i < qTokens.length; i++) if (ks[qTokens[i]]) s += 3;
    var qn = norm(item.q[L()] || item.q.ar || ''), an = norm(item.a[L()] || item.a.ar || '');
    for (i = 0; i < qTokens.length; i++) {
      if (qn.indexOf(qTokens[i]) >= 0) s += 2; else if (an.indexOf(qTokens[i]) >= 0) s += 1;
    }
    if (qNorm.length >= 4 && qn.indexOf(qNorm) >= 0) s += 4;
    return s;
  }
  function find(q) {
    if (!DATA || !q) return null;
    var qt = tokens(q), qn = norm(q), best = null, bestS = 0;
    DATA.items.forEach(function (it) {
      var s = score(it, qt, qn);
      if (s > bestS) { bestS = s; best = it; }
    });
    return bestS >= 3 ? best : null;
  }

  /* ---------- DOM ---------- */
  var CSS = '' +
    '#sfaq-btn{position:fixed;inset-inline-end:12px;bottom:var(--sfaq-b,84px);z-index:45;width:52px;height:52px;border-radius:50%;border:0;background:#0b2d5a;color:#fff;font-size:21px;line-height:1;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(11,45,90,.35);cursor:pointer}' +
    '#sfaq-btn:active{transform:scale(.96)}' +
    '#sfaq-panel{position:fixed;inset-inline-end:12px;bottom:var(--sfaq-b,84px);z-index:46;width:min(340px,calc(100vw - 24px));max-height:min(72vh,540px);background:#fff;border:1px solid #dfe7ef;border-radius:14px;box-shadow:0 12px 40px rgba(11,45,90,.28);display:flex;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;color:#0f1e2e}' +
    '#sfaq-panel[hidden]{display:none}' +
    '#sfaq-h{background:#0b2d5a;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700}' +
    '#sfaq-h .x{margin-inline-start:auto;background:transparent;border:0;color:#fff;font-size:17px;line-height:1;cursor:pointer;padding:4px 2px}' +
    '#sfaq-log{flex:1;overflow-y:auto;padding:10px 10px 2px;display:flex;flex-direction:column;-webkit-overflow-scrolling:touch}' +
    '.sfaq-m{max-width:88%;padding:8px 10px;border-radius:12px;font-size:12.8px;line-height:1.6;margin-bottom:8px;white-space:pre-line;word-break:break-word}' +
    '.sfaq-m.b{background:#eef4fa;align-self:flex-start;border-start-start-radius:4px}' +
    '.sfaq-m.u{background:#0b2d5a;color:#fff;align-self:flex-end;border-start-end-radius:4px}' +
    '.sfaq-m .sfaq-a{margin-top:6px;display:inline-flex;align-items:center;gap:5px;background:#25d366;color:#08331a;border-radius:8px;padding:7px 10px;font-size:12.5px;font-weight:700;text-decoration:none}' +
    '.sfaq-m .sfaq-l{margin-top:6px;display:inline-block;border:1px solid #0b2d5a;color:#0b2d5a;border-radius:8px;padding:6px 10px;font-size:12.5px;font-weight:700;text-decoration:none}' +
    '#sfaq-chips{display:flex;flex-wrap:wrap;gap:6px;padding:2px 10px 8px}' +
    '#sfaq-chips button{border:1px solid #dfe7ef;background:#f7fafc;color:#0b2d5a;border-radius:99px;padding:6px 10px;font:inherit;font-size:11.8px;cursor:pointer;text-align:start}' +
    '#sfaq-f{display:flex;gap:6px;border-top:1px solid #eef2f6;padding:8px}' +
    '#sfaq-q{flex:1;border:1px solid #c9d6e2;border-radius:10px;padding:9px 10px;font:inherit;font-size:13px;min-width:0}' +
    '#sfaq-f button{border:0;background:#0b2d5a;color:#fff;border-radius:10px;padding:0 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}' +
    '#sfaq-note{padding:0 10px 8px;font-size:10.5px;color:#5b7186;line-height:1.4}' +
    '@media print{#sfaq-btn,#sfaq-panel{display:none!important}}';

  function injectCss() {
    if (document.getElementById('sfaq-css')) return;
    var st = document.createElement('style'); st.id = 'sfaq-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function bottomOffset() {
    // فوق الشريط السفلي لو موجود
    return document.querySelector('nav.tabs') ? 84 : 16;
  }
  function build() {
    if (built) return; built = true;
    injectCss();
    document.documentElement.style.setProperty('--sfaq-b', bottomOffset() + 'px');
    var btn = document.createElement('button');
    btn.id = 'sfaq-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'مساعد سند');
    btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.8L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>';
    btn.onclick = function () { toggle(true); };
    var p = document.createElement('div');
    p.id = 'sfaq-panel'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'مساعد سند');
    p.innerHTML = '<div id="sfaq-h"><span>' + (L() === 'ar' ? 'مساعد سند' : 'Sanad assistant') + '</span>' +
      '<button class="x" type="button" aria-label="close">\u2715</button></div>' +
      '<div id="sfaq-log"></div><div id="sfaq-chips"></div>' +
      '<form id="sfaq-f"><input id="sfaq-q" autocomplete="off" placeholder="' + (L() === 'ar' ? 'اكتب سؤالك…' : 'Type your question…') + '">' +
      '<button type="submit">' + (L() === 'ar' ? 'إرسال' : 'Send') + '</button></form>' +
      '<div id="sfaq-note">' + (L() === 'ar' ? 'إجابات جاهزة من داخل الموقع — مفيش بيانات بتتبعت لأي جهة.' : 'Ready answers from inside the site — no data is sent anywhere.') + '</div>';
    document.body.appendChild(btn); document.body.appendChild(p);
    p.querySelector('.x').onclick = function () { toggle(false); };
    p.querySelector('#sfaq-f').onsubmit = function (e) {
      e.preventDefault();
      var inp = p.querySelector('#sfaq-q'), v = (inp.value || '').trim();
      if (!v) return;
      inp.value = ''; ask(v);
    };
    window.addEventListener('resize', function () {
      document.documentElement.style.setProperty('--sfaq-b', bottomOffset() + 'px');
    });
  }
  function renderLog() {
    var box = document.getElementById('sfaq-log');
    if (!box) return;
    var html = '';
    log.forEach(function (m) {
      if (m.who === 'q') { html += '<div class="sfaq-m u">' + esc(m.text) + '</div>'; return; }
      if (m.fallback) {
        html += '<div class="sfaq-m b">' + esc(L() === 'ar'
          ? 'مش لاقي إجابة واضحة للسؤال ده. كلّمنا على واتساب وهنساعدك على طول.'
          : "I don't have a clear answer for that. Message us on WhatsApp and we'll help right away.") +
          '<br><a class="sfaq-a" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' +
          encodeURIComponent(L() === 'ar' ? 'مرحبًا، عندي سؤال عن سند:' : 'Hello, I have a question about Sanad:') + '">' +
          (L() === 'ar' ? 'كلّمنا على واتساب' : 'Chat on WhatsApp') + '</a></div>';
        return;
      }
      if (m.id) {
        var it = item(m.id);
        if (!it) return;
        html += '<div class="sfaq-m b">' + esc(it.a[L()] || it.a.ar);
        if (it.link) html += '<br><a class="sfaq-l" href="' + esc(it.link.href) + '">' + esc(it.link[L()] || it.link.ar) + '</a>';
        if (it.wa) html += '<br><a class="sfaq-a" target="_blank" rel="noopener" href="https://wa.me/' + WA + '">' +
          (L() === 'ar' ? 'واتساب ' + WADISP.ar : 'WhatsApp ' + WADISP.en) + '</a>';
        html += '</div>';
        return;
      }
      html += '<div class="sfaq-m b">' + esc(m.text) + '</div>';
    });
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
    renderChips();
  }
  function renderChips() {
    var c = document.getElementById('sfaq-chips');
    if (!c) return;
    if (!DATA || log.length > 0) { c.innerHTML = ''; return; }
    var html = '';
    (DATA.starters || []).slice(0, 4).forEach(function (id) {
      var it = item(id);
      if (it) html += '<button type="button" data-id="' + esc(id) + '">' + esc(it.q[L()] || it.q.ar) + '</button>';
    });
    c.innerHTML = html;
    Array.prototype.forEach.call(c.querySelectorAll('button'), function (b) {
      b.onclick = function () { ask(item(b.getAttribute('data-id')).q[L()] || ''); };
    });
  }
  function item(id) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].id === id) return DATA.items[i];
    return null;
  }
  function ask(text) {
    log.push({ who: 'q', text: text });
    renderLog();
    var hit = find(text);
    setTimeout(function () {
      if (hit) log.push({ who: 'a', id: hit.id }); else log.push({ who: 'a', fallback: true });
      renderLog();
    }, 220);
  }
  function greet() {
    if (log.length) return;
    var g = DATA && DATA.greet ? (DATA.greet[L()] || DATA.greet.ar) :
      (L() === 'ar' ? 'أهلاً 👋 اسألني عن سند.' : 'Hi 👋 Ask me about Sanad.');
    log.push({ who: 'a', text: g });
    renderLog();
  }
  function toggle(on) {
    build();
    var p = document.getElementById('sfaq-panel'), b = document.getElementById('sfaq-btn');
    isOpen = on === undefined ? !isOpen : !!on;
    p.hidden = !isOpen;
    b.style.display = isOpen ? 'none' : 'flex';
    if (isOpen) {
      load();
      var inp = p.querySelector('#sfaq-q'); if (inp && window.innerWidth > 480) setTimeout(function () { inp.focus(); }, 60);
    }
  }
  function load() {
    if (DATA || loading) { if (DATA) greet(); return; }
    loading = true;
    fetch('faq.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        DATA = j || null; loading = false;
        if (DATA && DATA.support && DATA.support.whatsapp) WA = String(DATA.support.whatsapp).replace(/[^0-9]/g, '');
        if (DATA && DATA.support && DATA.support.display_ar) WADISP = { ar: DATA.support.display_ar, en: DATA.support.display_en || WADISP.en };
        renderLog(); greet();
      })
      .catch(function () { loading = false; renderLog(); greet(); });
  }
  function setLang() {
    if (!built) return;
    var p = document.getElementById('sfaq-panel');
    p.querySelector('#sfaq-h span').textContent = L() === 'ar' ? 'مساعد سند' : 'Sanad assistant';
    p.querySelector('#sfaq-q').placeholder = L() === 'ar' ? 'اكتب سؤالك…' : 'Type your question…';
    p.querySelector('#sfaq-f button').textContent = L() === 'ar' ? 'إرسال' : 'Send';
    p.querySelector('#sfaq-note').textContent = L() === 'ar'
      ? 'إجابات جاهزة من داخل الموقع — مفيش بيانات بتتبعت لأي جهة.'
      : 'Ready answers from inside the site — no data is sent anywhere.';
    renderLog();
  }
  window.SanadFaq = { open: function () { toggle(true); }, close: function () { toggle(false); }, setLang: setLang, find: find, ask: ask };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
