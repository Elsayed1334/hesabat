/* سند — طبقة الاشتراك: تجربة، أكواد تفعيل، لوحة مشتركين.
   ملاحظة صريحة: الحماية هنا على العميل (من غير سيرفر)، فهي تمنع الغلط العادي
   مش القرصنة المتعمدة — أي مستخدم يقدر تقنيًا يعدّل وثيقته. */
(function (g) {
  var TRIAL_DAYS = 14;
  var ADMIN_HASH = 'be485cd189769026165f099e2f349d59b7835806746f5dcd47d41e35919503d9'; // sha256(admin key)
  var KH = ADMIN_HASH; // بيتحط في كل كود، والقواعد على السيرفر بتقارنه
  var PLANS = [
    { id: 'free', ar: 'ضيف (مجاني)', en: 'Guest (free)', price: 0, days: 0,
      arF: ['تجرّب البرنامج كله', 'بيانات تجريبية في الذاكرة', 'مفيش حفظ — بتتصفّر مع إعادة التحميل'], enF: ['Try the whole app', 'Demo data in memory', 'Nothing is saved — resets on reload'] },
    { id: 'month', ar: 'شهري', en: 'Monthly', price: 29, days: 30,
      arF: ['شركة كاملة على حسابك', 'حفظ ومزامنة على كل الأجهزة', 'فواتير ومخزون وتقارير وضريبة', 'دعم على واتساب'], enF: ['Full company on your account', 'Saved and synced on all devices', 'Invoices, inventory, reports, VAT', 'WhatsApp support'] },
    { id: 'year', ar: 'سنوي', en: 'Yearly', price: 249, days: 365,
      arF: ['كل اللي في الشهري', 'وفّر ٢٨٪ مقارنة بالشهري', 'أولوية في الدعم'], enF: ['Everything in Monthly', 'Save 28% vs monthly', 'Priority support'] }
  ];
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
    TRIAL_DAYS: TRIAL_DAYS, PLANS: PLANS, ADMIN_HASH: ADMIN_HASH, KH: KH,
    sha256: sha256, addDays: addDays, planById: planById, state: state, newCode: newCode,
    parseDoc: parseDoc, fsVal: fsVal,
    async checkAdmin(key) { return (await sha256(String(key || '').trim())) === ADMIN_HASH; },
    async createCode(plan, note) {
      var p = planById(plan); if (!p || !p.days) throw new Error('PLAN');
      var code = newCode(plan);
      await SanadAuth.fs('PATCH', 'sanad_codes/' + code, {
        fields: { plan: fsVal(plan), days: fsVal(p.days), created: fsVal(new Date().toISOString()), kh: fsVal(KH), note: fsVal(note || ''), usedBy: { nullValue: null }, usedAt: { nullValue: null }, usedEmail: { nullValue: null } }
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
    async writeIndex(uid, email, co, sub) {
      await SanadAuth.fs('PATCH', 'sanad_index/' + uid, {
        fields: { name: fsVal((co && co.name) || ''), email: fsVal(email || ''), plan: fsVal((sub && sub.plan) || 'none'), end: fsVal((sub && sub.end) || ''), created: fsVal((sub && sub.start) || new Date().toISOString().slice(0, 10)) }
      });
    }
  };
})(window);
