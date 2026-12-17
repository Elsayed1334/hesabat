/* سند — طبقة الاشتراك: تجربة، أكواد تفعيل، لوحة مشتركين.
   ملاحظة صريحة: الحماية هنا على العميل (من غير سيرفر)، فهي تمنع الغلط العادي
   مش القرصنة المتعمدة — أي مستخدم يقدر تقنيًا يعدّل وثيقته. */
(function (g) {
  /* ---------- الأسعار في مكان واحد: تتغير من هنا بس ---------- */
  var PRICES = { month: 99, year: 990, life: 2490, trialDays: 14 };
  var TRIAL_DAYS = PRICES.trialDays;
  // مفيش مفتاح إدارة ثابت في الكود: المستخدم بيحدّده أول مرة، وبنخزن الهاش بس.
  /* الأسعار: باقة المؤسسين لأول ٢٠ عميل مفعّل، وبعدها السعر العادي.
     العدّاد بيقرا sanad_stats/global (عام للقراءة) وبيزيد مرة مع كل كود تفعيل. */
  var FOUNDING = {
    seats: 20,
    note: { ar: 'سعر المؤسسين — بيرتفع بعد أول ٢٠ عميل', en: 'Founding price — rises after the first 20 customers' }
  };
  var PLANS = [
    { id: 'free', ar: 'ضيف (مجاني)', en: 'Guest (free)', price: 0, priceF: 0, days: 0,
      arF: ['تجرّب البرنامج كله', 'بيانات تجريبية في الذاكرة', 'مفيش حفظ — بتتصفّر مع إعادة التحميل'], enF: ['Try the whole app', 'Demo data in memory', 'Nothing is saved — resets on reload'] },
    { id: 'month', ar: 'شهري', en: 'Monthly', price: PRICES.month, priceF: PRICES.month, days: 30,
      arF: ['شركة كاملة على حسابك', 'حفظ ومزامنة على كل الأجهزة', 'فواتير ومخزون وتقارير وضريبة', 'دعم على واتساب'], enF: ['Full company on your account', 'Saved and synced on all devices', 'Invoices, inventory, reports, VAT', 'WhatsApp support'] },
    { id: 'year', ar: 'سنوي', en: 'Yearly', price: PRICES.year, priceF: PRICES.year, days: 365,
      arF: ['كل اللي في الشهري', 'أرخص من الدفع الشهري', 'أولوية في الدعم'], enF: ['Everything in Monthly', 'Cheaper than paying monthly', 'Priority support'] },
    { id: 'life', ar: 'مدى الحياة', en: 'Lifetime', price: PRICES.life, priceF: PRICES.life, days: 0, forever: true,
      arF: ['دفعة واحدة بدون تجديد', 'كل اللي في السنوي', 'بدون تاريخ انتهاء'], enF: ['One payment, no renewals', 'Everything in Yearly', 'No end date'] }
  ];
  var FB_PROJ = 'itqan-ifrs', FB_KEY = 'AIzaSyCWFxI-jWaO6XjdHCC8AAb780wjeWThg8U';
  function seatsLeft(stats) {
    var used = stats && +stats.activated ? +stats.activated : 0;
    return Math.max(0, FOUNDING.seats - used);
  }
  function sha256(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('00' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function addDays(dateStr, n) {
    var d = dateStr ? new Date(dateStr) : new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function planById(id) { return PLANS.filter(function (p) { return p.id === id; })[0] || null; }
  function priceFor(p, stats) { return (seatsLeft(stats) > 0 || !stats) ? (p.priceF || p.price) : p.price; }
  async function getStats() {          /* قراءة عامة بدون تسجيل دخول (لصفحة الأسعار) */
    try {
      var r = await fetch('https://firestore.googleapis.com/v1/projects/' + FB_PROJ + '/databases/(default)/documents/sanad_stats/global?key=' + FB_KEY);
      if (!r.ok) return null;
      return parseDoc(await r.json());
    } catch (e) { return null; }
  }
  async function bumpActivated() {     /* +١ لكل شركة بتتفعّل — مرة واحدة بس لكل مستخدم (ماركر sanad_stat_once/{uid}) */
    try {
      var uid = (g.SanadAuth && g.SanadAuth.user && g.SanadAuth.user.uid) || '';
      if (uid) {
        var once = null;
        try { once = await SanadAuth.fs('GET', 'sanad_stat_once/' + uid); } catch (e) { once = null; }
        if (once) return null;                       /* المستخدم ده اتحسب قبل كده — مفيش زيادة تانية */
      }
      var doc = await SanadAuth.fs('GET', 'sanad_stats/global');
      var cur = doc ? (+parseDoc(doc).activated || 0) : 0;
      await SanadAuth.fs('PATCH', 'sanad_stats/global', { fields: { activated: fsVal(cur + 1) } });
      if (uid) {
        try { await SanadAuth.fs('PATCH', 'sanad_stat_once/' + uid, { fields: { at: { stringValue: new Date().toISOString() }, company: { stringValue: uid } } }); } catch (e) {}
      }
      return cur + 1;
    } catch (e) { return null; }
  }
  function state(sub) {
    if (!sub) return { code: 'none' };
    if (sub.plan === 'legacy') return { code: 'legacy', plan: 'legacy' };
    var end = new Date(sub.end + 'T23:59:59').getTime();
    var t0 = new Date(); t0.setHours(0, 0, 0, 0);
    var left = Math.round((new Date(sub.end + 'T00:00:00').getTime() - t0.getTime()) / 86400000);
    var code = left < 0 ? 'expired' : (sub.plan === 'trial' ? 'trial' : 'active');
    return { code: code, left: Math.max(0, left), plan: sub.plan, end: sub.end, start: sub.start };
  }
  function newCode(plan) {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    var buf = new Uint8Array(12);
    crypto.getRandomValues(buf);
    for (var i = 0; i < 12; i++) s += a[buf[i] % a.length];
    return 'SANAD-' + plan.toUpperCase().slice(0, 2) + '-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12);
  }
  function fsVal(v) {
    if (typeof v === 'number') return { integerValue: String(v) };
    if (v === null || v === undefined) return { nullValue: null };
    return { stringValue: String(v) };
  }
  function parseDoc(doc) {
    var out = {};
    if (!doc || !doc.fields) return out;
    Object.keys(doc.fields).forEach(function (k) {
      var f = doc.fields[k];
      out[k] = f.stringValue !== undefined ? f.stringValue : (f.integerValue !== undefined ? +f.integerValue : (f.nullValue !== undefined ? null : undefined));
    });
    return out;
  }
  g.Sub = {
    TRIAL_DAYS: TRIAL_DAYS, PLANS: PLANS, FOUNDING: FOUNDING, PRICES: PRICES,
    seatsLeft: seatsLeft, priceFor: priceFor, getStats: getStats, bumpActivated: bumpActivated,
    sha256: sha256, addDays: addDays, planById: planById, state: state, newCode: newCode,
    parseDoc: parseDoc, fsVal: fsVal,
    async hash(key) { return sha256(String(key || '').trim()); },
    async checkAdmin(key, hash) { return !!hash && (await sha256(String(key || '').trim())) === hash; },
    async createCode(plan, note, adminHash) {
      var p = planById(plan); if (!p || !p.days) throw new Error('PLAN');
      var code = newCode(plan);
      await SanadAuth.fs('PATCH', 'sanad_codes/' + code, {
        fields: { plan: fsVal(plan), days: fsVal(p.days), created: fsVal(new Date().toISOString()), kh: fsVal(adminHash || ''), note: fsVal(note || ''), usedBy: { nullValue: null }, usedAt: { nullValue: null }, usedEmail: { nullValue: null } }
      });
      return code;
    },
    async getCode(code) {
      var doc = await SanadAuth.fs('GET', 'sanad_codes/' + encodeURIComponent(String(code || '').trim().toUpperCase()));
      return doc ? parseDoc(doc) : null;
    },
    async listCodes() {
      var j = await SanadAuth.fs('GET', 'sanad_codes?pageSize=200');
      if (!j || !j.documents) return [];
      return j.documents.map(function (d) {
        var o = parseDoc(d);
        o.code = d.name.split('/').pop();
        return o;
      });
    },
    async listCompanies() {
      var j = await SanadAuth.fs('GET', 'sanad_index?pageSize=300');
      if (!j || !j.documents) return [];
      return j.documents.map(function (d) { var o = parseDoc(d); o.uid = d.name.split('/').pop(); return o; });
    },
    async writeIndex(uid, email, co, sub, members) {
      await SanadAuth.fs('PATCH', 'sanad_index/' + uid, {
        fields: {
          name: fsVal((co && co.name) || ''), email: fsVal(email || ''),
          plan: fsVal((sub && sub.plan) || 'none'), end: fsVal((sub && sub.end) || ''),
          created: fsVal((sub && sub.start) || new Date().toISOString().slice(0, 10)),
          members: { integerValue: String(members || 1) },
          updated: fsVal(new Date().toISOString().slice(0, 19))
        }
      });
    }
  };
})(window);
