/* سند — طبقة الحساب والمزامنة (Firebase REST على مشروع itqan-ifrs).
   واجهة عامة ثابتة: SanadAuth.onChange / signUp / signIn / google / reset / signOut / user
   عشان لو جاء itqan-auth.js المشترك يتستبدل الجسم الداخلي فقط بدون تغيير app.js. */
(function (g) {
  var FB = { k: 'AIzaSyCWFxI-jWaO6XjdHCC8AAb780wjeWThg8U', p: 'itqan-ifrs' };
  var AK = 'sanad-auth';                 // مفتاح الجلسة على الجهاز
  var COLL = 'sanad';                    // مجموعة Firestore: sanad/{uid}
  var A = null, subs = [];
  try { A = JSON.parse(localStorage.getItem(AK) || 'null'); } catch (e) { A = null; }

  function persist() {
    try { if (A) localStorage.setItem(AK, JSON.stringify(A)); else localStorage.removeItem(AK); } catch (e) {}
  }
  function emit() {
    var u = A ? { uid: A.uid, email: A.email, verified: !!A.ver } : null;
    subs.forEach(function (cb) { try { cb(u); } catch (e) {} });
  }
  async function idt(path, body) {
    var r = await fetch('https://identitytoolkit.googleapis.com/v1/' + path + '?key=' + FB.k, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    var j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.message) || 'ERR');
    return j;
  }
  function setAuth(j) {
    A = Object.assign(A || {}, {
      email: j.email || (A && A.email), uid: j.localId || (A && A.uid),
      idToken: j.idToken, refreshToken: j.refreshToken,
      exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 60000
    });
    persist();
  }
  async function token(force) {
    if (!A) return null;
    if (!force && Date.now() < A.exp) return A.idToken;
    var r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB.k, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(A.refreshToken)
    });
    var j = await r.json();
    if (!r.ok) throw new Error('REFRESH');
    A.idToken = j.id_token; A.refreshToken = j.refresh_token;
    A.exp = Date.now() + (+j.expires_in || 3600) * 1000 - 60000;
    persist(); return A.idToken;
  }
  async function checkVer() {
    try {
      var t = await token(true);
      var j = await idt('accounts:lookup', { idToken: t });
      var u = j.users && j.users[0];
      A.ver = !!(u && u.emailVerified); persist();
    } catch (e) { A.ver = false; }
    return !!A.ver;
  }
  function cid() { return (A && (A.cid || A.uid)) || null; }
  function docUrl() {
    return 'https://firestore.googleapis.com/v1/projects/' + FB.p + '/databases/(default)/documents/' + COLL + '/' + cid();
  }
  async function pull() {
    if (!A) return null;
    var t = await token(), r = await fetch(docUrl(), { headers: { Authorization: 'Bearer ' + t } });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('PULL');
    var j = await r.json();
    if (j.fields && j.fields.data && j.fields.data.stringValue) {
      try { return JSON.parse(j.fields.data.stringValue); } catch (e) { return null; }
    }
    return null;
  }
  var pt = null;
  function push(data, immediate) {
    if (!A) return;
    clearTimeout(pt);
    var doIt = async function () {
      try {
        var t = await token();
        var main = JSON.parse(JSON.stringify(data)), split = {}, k, i;
        for (i = 0; i < SPLIT.length; i++) { k = SPLIT[i]; if (Array.isArray(main[k])) { split[k] = main[k]; delete main[k]; } }
        var okSplit = true;
        try {
          for (i = 0; i < SPLIT.length; i++) {
            k = SPLIT[i];
            var arr = split[k] || [], seen = {};
            FP[k] = FP[k] || {};
            for (var j = 0; j < arr.length; j++) {
              var it = arr[j]; if (!it || !it.id) continue;
              seen[it.id] = 1;
              var h = fp(it);
              if (FP[k][it.id] !== h) { await putItem(k, it.id, it); FP[k][it.id] = h; }
            }
            Object.keys(FP[k]).forEach(function (id) {
              if (!seen[id]) { delItem(k, id).catch(function () {}); delete FP[k][id]; }
            });
          }
        } catch (e) { okSplit = false; }
        if (!okSplit) { for (i = 0; i < SPLIT.length; i++) { k = SPLIT[i]; if (split[k]) main[k] = split[k]; } }
        await fetch(docUrl(), {
          method: 'PATCH', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(main) }, updated: { integerValue: String(Date.now()) }, app: { stringValue: 'sanad' } } })
        });
        g.dispatchEvent(new CustomEvent('sanad-sync', { detail: { ok: true } }));
      } catch (e) { g.dispatchEvent(new CustomEvent('sanad-sync', { detail: { ok: false } })); }
    };
    if (immediate) return doIt();
    pt = setTimeout(doIt, 1200);
  }
  /* ---------- فصل المستندات الكبيرة في كوليكشنات فرعية ---------- */
  var SPLIT = ['invoices', 'quotes', 'payments', 'expenses', 'returns', 'vouchers', 'journals', 'docs', 'rents'];
  var FP = {};
  function colBase(name) {
    return 'https://firestore.googleapis.com/v1/projects/' + FB.p + '/databases/(default)/documents/' + COLL + '/' + cid() + '/' + name;
  }
  async function listCol(name) {
    var t = await token(), out = [], page = null, guard = 0;
    do {
      var u = colBase(name) + '?pageSize=300' + (page ? ('&pageToken=' + encodeURIComponent(page)) : '');
      var r = await fetch(u, { headers: { Authorization: 'Bearer ' + t } });
      if (r.status === 404) return out;
      var j = await r.json();
      if (!r.ok) throw new Error((j.error && j.error.status) || 'FS');
      (j.documents || []).forEach(function (d) {
        var f = d.fields || {};
        if (f.data && f.data.stringValue) { try { out.push(JSON.parse(f.data.stringValue)); } catch (e) {} }
      });
      page = j.nextPageToken || null;
    } while (page && ++guard < 20);
    return out;
  }
  function maxDiscOf(obj) {
    var mx = 0;
    try {
      mx = Math.max(0, +(obj && obj.disc) || 0);
      ((obj && obj.items) || []).forEach(function (x) { mx = Math.max(mx, Math.abs(+(x && x.disc)) || 0); });
    } catch (e) { mx = 0; }
    return mx;
  }
  async function putItem(name, id, obj) {
    var t = await token();
    var r = await fetch(colBase(name) + '/' + encodeURIComponent(id), {
      method: 'PATCH', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(obj) }, upd: { integerValue: String(Date.now()) }, disc: { doubleValue: maxDiscOf(obj) }, st: { stringValue: String(obj && obj.st || '') } } })
    });
    if (!r.ok) { var j = {}; try { j = await r.json(); } catch (e) {} throw new Error((j.error && j.error.status) || 'FS'); }
  }
  async function delItem(name, id) {
    var t = await token();
    var r = await fetch(colBase(name) + '/' + encodeURIComponent(id), { method: 'DELETE', headers: { Authorization: 'Bearer ' + t } });
    if (!r.ok && r.status !== 404) throw new Error('FS');
  }
  function fp(o) { try { var s = JSON.stringify(o), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ':' + s.length; } catch (e) { return 'x'; } }
  function fire(name, detail) { try { g.dispatchEvent(new CustomEvent(name, { detail: detail })); } catch (e) {} }

  async function pullAll() {
    var main = await pull();
    if (!main) return null;
    var res = JSON.parse(JSON.stringify(main)), cols = {}, readable = false, i, k;
    for (i = 0; i < SPLIT.length; i++) {
      k = SPLIT[i];
      try { cols[k] = await listCol(k); readable = true; } catch (e) { cols[k] = null; }
    }
    if (!readable) return res;                    // القواعد لسه مش منشورة → سلوك النهاردة بالحرف
    var hadEmbedded = false;
    for (i = 0; i < SPLIT.length; i++) {
      k = SPLIT[i];
      var mainArr = Array.isArray(main[k]) ? main[k] : [], col = cols[k] || [];
      if (mainArr.length) hadEmbedded = true;
      FP[k] = {};
      for (var s0 = 0; s0 < col.length; s0++) { if (col[s0] && col[s0].id) FP[k][String(col[s0].id)] = fp(col[s0]); }
      if (!col.length) { res[k] = mainArr; continue; }
      var byId = {};
      for (var c = 0; c < col.length; c++) if (col[c] && col[c].id) byId[String(col[c].id)] = col[c];
      var merged = [];
      for (var m = 0; m < mainArr.length; m++) {           // دمج بالمعرّف: الفرعي أحدث لو موجود
        var it = mainArr[m]; if (!it || !it.id) continue;
        merged.push(byId[String(it.id)] || it); delete byId[String(it.id)];
      }
      Object.keys(byId).forEach(function (id) { merged.push(byId[id]); });
      res[k] = merged;
    }
    if (!hadEmbedded) return res;                  // مفيش قديم مدفون → الفرعي هو المصدر
    // ترحيل (أو إكمال ترحيل متقطع): اكتب → اقرا وتأكد من كل معرّف → بعدها بس اشيل من الرئيسية
    var written = {};
    try {
      for (i = 0; i < SPLIT.length; i++) {
        k = SPLIT[i];
        var arr = Array.isArray(res[k]) ? res[k] : [];
        if (!arr.length) continue;
        var ids = [];
        for (var j = 0; j < arr.length; j++) {
          var x = arr[j]; if (!x || !x.id) continue;
          var h = fp(x);
          if (FP[k][x.id] !== h) { await putItem(k, x.id, x); FP[k][x.id] = h; }
          ids.push(String(x.id));
        }
        written[k] = ids;
      }
      for (i = 0; i < SPLIT.length; i++) {
        k = SPLIT[i];
        if (!written[k]) continue;
        var back = await listCol(k), got = {};
        for (var b = 0; b < back.length; b++) if (back[b] && back[b].id) got[String(back[b].id)] = 1;
        for (var w = 0; w < written[k].length; w++) {
          if (!got[written[k][w]]) throw new Error('MIGRATE_VERIFY_FAIL:' + k + ':' + written[k][w]);
        }
        if (back.length < written[k].length) throw new Error('MIGRATE_VERIFY_COUNT:' + k);
      }
      await push(res, true);
    } catch (e) {
      fire('sanad-migrate', { ok: false, err: String((e && e.message) || e) });
      return res;
    }
    fire('sanad-migrate', { ok: true });
    return res;
  }

  function msg(code) {
    var M = {
      EMAIL_EXISTS: ['الإيميل مسجل قبل كده — سجّل دخول', 'Email already registered — sign in'],
      INVALID_LOGIN_CREDENTIALS: ['الإيميل أو كلمة السر غلط', 'Wrong email or password'],
      EMAIL_NOT_FOUND: ['الإيميل مش مسجل', 'Email not registered'],
      WEAK_PASSWORD: ['كلمة السر قصيرة (٦ حروف على الأقل)', 'Password too short (min 6)'],
      INVALID_EMAIL: ['الإيميل غير صحيح', 'Invalid email'],
      MISSING_PASSWORD: ['اكتب كلمة السر', 'Enter a password'],
      TOO_MANY_ATTEMPTS_TRY_LATER: ['محاولات كتير — جرب بعد شوية', 'Too many attempts — try later']
    };
    var k = String(code || '').split(' ')[0], v = M[k];
    return v ? v[0] : 'حصل خطأ، جرب تاني (' + k + ')';
  }
  // Google: نفس مسار الشبكة (OAuth redirect → id_token في الهاش)
  (function googleReturn() {
    try {
      var h = new URLSearchParams(location.hash.slice(1)), gid = h.get('id_token');
      if (!gid) { if (h.get('error')) history.replaceState(null, '', location.pathname + location.search); return; }
      history.replaceState(null, '', location.pathname + location.search);
      var pl = JSON.parse(atob(gid.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      var nc = sessionStorage.getItem('sanad-gnonce');
      if (!pl.nonce || pl.nonce !== nc) { emit(); return; }
      sessionStorage.removeItem('sanad-gnonce');
      idt('accounts:signInWithIdp', {
        postBody: 'id_token=' + encodeURIComponent(gid) + '&providerId=google.com',
        requestUri: location.origin + '/', returnSecureToken: true
      }).then(function (j) { A = null; setAuth(j); A.ver = true; persist(); emit(); })
        .catch(function () { emit(); });
    } catch (e) {}
  })();

  async function fs(method, path, body) {
    var t = await token();
    var url = 'https://firestore.googleapis.com/v1/projects/' + FB.p + '/databases/(default)/documents/' + path;
    var r = await fetch(url, { method: method, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 404) return null;
    var j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.status) || 'FS');
    return j;
  }
  async function fsMask(path, fields) {   /* تحديث حقول محددة بس (updateMask) — عشان القواعد تسمح بالتعديل الجزئي */
    var t = await token();
    var q = Object.keys(fields).map(function (k) { return 'updateMask.fieldPaths=' + encodeURIComponent(k); }).join('&');
    var url = 'https://firestore.googleapis.com/v1/projects/' + FB.p + '/databases/(default)/documents/' + path + '?' + q;
    var r = await fetch(url, { method: 'PATCH', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields }) });
    if (r.status === 404) return null;
    var j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.status) || 'FS');
    return j;
  }
  g.SanadAuth = {
    get user() { return A ? { uid: A.uid, email: A.email, verified: !!A.ver } : null; },
    onChange: function (cb) { subs.push(cb); if (A) cb(this.user); return function () { subs = subs.filter(function (x) { return x !== cb; }); }; },
    ready: function () { return Promise.resolve(this.user); },
    async signUp(email, pw) {
      var j = await idt('accounts:signUp', { email: email, password: pw, returnSecureToken: true });
      A = null; setAuth(j); A.ver = false; persist();
      try { await idt('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: j.idToken }); } catch (e) {}
      emit(); return this.user;
    },
    async signIn(email, pw) {
      var j = await idt('accounts:signInWithPassword', { email: email, password: pw, returnSecureToken: true });
      A = null; setAuth(j); persist(); await checkVer(); emit(); return this.user;
    },
    google() {
      var nc = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem('sanad-gnonce', nc);
      location.href = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=270743202291-s9aovkdugp269eb92dg2fdu6j9pg4rki.apps.googleusercontent.com' +
        '&redirect_uri=' + encodeURIComponent(location.origin + '/') +
        '&response_type=id_token&scope=openid%20email%20profile&nonce=' + nc + '&prompt=select_account';
    },
    async reset(email) { await idt('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: email }); },
    checkVer: function () { return checkVer(); },
    async resend() {
      var t = await token(true);
      await idt('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: t });
      return true;
    },
    /* ---------- دخول الموظف باسم مستخدم (بدون إيميل) ---------- */
    staffKey: function (u) {
      return String(u || '').toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9._-]/g, '');
    },
    codeKey: function (c) {           /* كود الشركة أرقام بس: نشيل المسافات والشرطات */
      return String(c || '').replace(/[^0-9]/g, '').slice(0, 4);
    },
    resolveCode: async function (c) {   /* كود الشركة → رقم الشركة الداخلي — بالتوكن بعد الدخول (مفيش قراءة قبل الدخول) */
      var k = g.SanadAuth.codeKey(c);
      if (!k) return null;
      var t = await token();
      if (!t) return null;
      var r = await fetch('https://firestore.googleapis.com/v1/projects/' + FB.p + '/databases/(default)/documents/sanad_company_codes/' + k,
        { headers: { Authorization: 'Bearer ' + t } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('CODE');
      var j = await r.json();
      return (j.fields && j.fields.company && j.fields.company.stringValue) || null;
    },
    staffDisplay: function (u) {
      return String(u || '').trim().replace(/\s+/g, ' ');
    },
    staffEmail: function (u, company) {   /* إيميل داخلي موحّد: <username>@staff.sanad.local — مابيعتمدش على الكود ولا على رقم الشركة،
                                             عشان الدخول يبقى ممكن من غير أي قراءة لقاعدة البيانات قبل التوكن */
      var k = g.SanadAuth.staffKey(u);
      return k + '@staff.sanad.local';
    },
    legacyStaffEmail: function (u) {
      return g.SanadAuth.staffKey(u) + '@staff.sanad.local';
    },
    async createUser(email, pw) {          /* إنشاء حساب عميل من لوحة الأدمن (من غير ما ياخد جلسة الأدمن) */
      var j = await idt('accounts:signUp', { email: String(email || '').trim().toLowerCase(), password: pw, returnSecureToken: true });
      return { uid: j.localId, email: String(j.email || '').toLowerCase() };
    },
    async createStaff(username, pw, company) {
      var j = await idt('accounts:signUp', { email: g.SanadAuth.staffEmail(username, company), password: pw, returnSecureToken: true });
      return { uid: j.localId, email: String(j.email || '').toLowerCase() };
    },
    async signInStaff(username, code, pw) {
      /* ١) الدخول الأول باسم المستخدم — مفيش أي قراءة من قاعدة البيانات قبل التوكن */
      var mail = g.SanadAuth.staffEmail(username);
      await g.SanadAuth.signIn(mail, pw);
      /* ٢) بعد الدخول: الكود → الشركة، بالتوكن */
      var cid = null;
      try { cid = await g.SanadAuth.resolveCode(code); } catch (e) { cid = null; }
      if (!cid) { g.SanadAuth.signOut(); throw new Error('BAD_CODE'); }
      /* ٣) تأكيد إن الموظف عضو فعلاً في الشركة اللي الكود بيشاور عليها */
      var mem = null;
      try { mem = await fs('GET', 'sanad/' + cid + '/members/' + encodeURIComponent(mail)); } catch (e) { mem = null; }
      if (!mem) { g.SanadAuth.signOut(); throw new Error('NOT_MEMBER'); }
      g.SanadAuth.setCompany(cid);
      return g.SanadAuth.user;
    },
    async setStaffPassword(username, oldPw, newPw, company) {
      var mail = g.SanadAuth.staffEmail(username);
      var j = null;
      try { j = await idt('accounts:signInWithPassword', { email: mail, password: oldPw, returnSecureToken: true }); }
      catch (e) { j = await idt('accounts:signInWithPassword', { email: g.SanadAuth.legacyStaffEmail(username), password: oldPw, returnSecureToken: true }); }
      await idt('accounts:update', { idToken: j.idToken, password: newPw, returnSecureToken: true });
      return true;
    },
    async changeOwnPassword(pw) {          /* تغيير كلمة سر الحساب الحالي (لأول دخول بحساب عميل جديد) */
      var t = await token();
      var j = await idt('accounts:update', { idToken: t, password: pw, returnSecureToken: true });
      if (A) { A.idToken = j.idToken || A.idToken; A.refreshToken = j.refreshToken || A.refreshToken; A.exp = Date.now() + (+j.expiresIn || 3600) * 1000 - 60000; persist(); }
      return true;
    },
    signOut() { A = null; persist(); emit(); },
    pull: pull,
    pullAll: pullAll,
    push: push,
    cid: cid,
    setCompany: function (c) { if (A) { A.cid = c || A.uid; persist(); } },
    fs: fs,
    fsMask: fsMask,
    token: token,
    uid: function () { return A ? A.uid : null; },
    email: function () { return A ? A.email : ''; },
    msg: msg
  };
})(window);
