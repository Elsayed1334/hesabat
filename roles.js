/* سند — المستخدمون والصلاحيات وسجل العمليات.
   الصلاحية بتتنفذ في الواجهة (إخفاء ومنع) + في القواعد لما تتشر (members بأدوار).
   كل عملية كتابة بتتسجل باسم المستخدم اللي عملها في D.log. */
(function () {
  'use strict';
  var ROLES = [
    { id: 'owner', ar: 'مالك / مدير', en: 'Owner / Manager' },
    { id: 'accountant', ar: 'محاسب', en: 'Accountant' },
    { id: 'cashier', ar: 'كاشير', en: 'Cashier' },
    { id: 'store', ar: 'أمين مخزن', en: 'Storekeeper' },
    { id: 'viewer', ar: 'مشاهدة فقط', en: 'Read only' }
  ];
  var PERM = {
    owner: { tabs: '*', write: 1, del: 1, settings: 1, pos: 1, stock: 1, acc: 1, pay: 1, team: 1 },
    accountant: { tabs: ['home', 'sales', 'purch', 'exp', 'cl', 'su', 'acc', 'rep', 'pay'], write: 1, del: 0, settings: 0, pos: 0, stock: 0, acc: 1, pay: 1, team: 0 },
    cashier: { tabs: ['home', 'pos'], write: 1, del: 0, settings: 0, pos: 1, stock: 0, acc: 0, pay: 0, team: 0 },
    store: { tabs: ['home', 'stock', 'rep'], write: 1, del: 0, settings: 0, pos: 0, stock: 1, acc: 0, pay: 0, team: 0 },
    viewer: { tabs: '*', write: 0, del: 0, settings: 0, pos: 0, stock: 0, acc: 0, pay: 0, team: 0 }
  };
  var CUR = { id: 'owner', name: '', role: 'owner' };
  /* ---------- صلاحيات دقيقة لكل قسم × أربع درجات ---------- */
  var SECT = [
    { id: 'sales', ar: 'المبيعات', en: 'Sales', tabs: ['sales', 'pos', 'reps'] },
    { id: 'purchases', ar: 'المشتريات', en: 'Purchases', tabs: ['purch'] },
    { id: 'stock', ar: 'المخزون', en: 'Inventory', tabs: ['stock'] },
    { id: 'clients', ar: 'العملاء', en: 'Customers', tabs: ['cl'] },
    { id: 'suppliers', ar: 'الموردين', en: 'Suppliers', tabs: ['su'] },
    { id: 'expenses', ar: 'المصروفات', en: 'Expenses', tabs: ['exp'] },
    { id: 'reports', ar: 'التقارير', en: 'Reports', tabs: ['rep', 'acc', 'pay', 'calc'] },
    { id: 'docs', ar: 'المستندات', en: 'Documents', tabs: ['docs', 'rent'] },
    { id: 'settings', ar: 'الإعدادات', en: 'Settings', tabs: ['set', 'team', 'sub', 'account'] }
  ];
  var OPS = [['v', 'يشوف', 'View'], ['a', 'يضيف', 'Add'], ['e', 'يعدل', 'Edit'], ['d', 'يحذف', 'Delete']];
  var ALL = 'vaed';
  var ROLE_PERMS = {
    owner: { sales: ALL, purchases: ALL, stock: ALL, clients: ALL, suppliers: ALL, expenses: ALL, reports: ALL, docs: ALL, rent: ALL, settings: ALL },
    accountant: { sales: ALL, purchases: ALL, stock: ALL, clients: ALL, suppliers: ALL, expenses: ALL, reports: ALL, docs: ALL, rent: ALL, settings: 'v' },
    cashier: { sales: 'va', purchases: 'v', stock: 'v', clients: 'va', suppliers: 'v', expenses: '', reports: '', settings: '' },
    store: { sales: '', purchases: 'v', stock: ALL, clients: '', suppliers: 'v', expenses: '', reports: 'v', settings: '' },
    viewer: { sales: 'v', purchases: 'v', stock: 'v', clients: 'v', suppliers: 'v', expenses: 'v', reports: 'v', docs: 'v', rent: 'v', settings: '' }
  };
  var PM = null;
  function setPerms(p) { PM = (p && typeof p === 'object') ? p : null; }
  function permsFor(role, perms) { return perms || ROLE_PERMS[role] || ROLE_PERMS.viewer; }
  function secOfTab(tab) {
    for (var i = 0; i < SECT.length; i++) if (SECT[i].tabs.indexOf(tab) >= 0) return SECT[i].id;
    return 'reports';
  }
  function allow(sec, op) {
    if (CUR.role === 'owner') return true;
    var m = permsFor(CUR.role, PM);
    return (m[sec] || '').indexOf(op) >= 0;
  }
  function allowTab(tab) {
    if (tab === 'account') return true;   /* شاشة الحساب مفتوحة للكل — منها الخروج */
    if (CUR.role === 'owner') return true;
    return allow(secOfTab(tab), 'v');
  }

  function T(k) {
    var ar = {
      team: 'المستخدمون والصلاحيات', addUser: '+ مستخدم', role: 'الصلاحية', pin: 'رمز الدخول (٤ أرقام)',
      who: 'المستخدم الحالي', switchUser: 'تغيير المستخدم', noAccess: 'مالكش صلاحية للشاشة دي',
      noAccessBody: 'الصفحة دي متاحة لصلاحية تانية. كلّم صاحب الحساب لو محتاجها.',
      ro: 'الحساب في وضع قراءة فقط للصلاحية دي', logT: 'سجل العمليات', logEmpty: 'مفيش عمليات مسجلة',
      saveUser: 'حفظ', enterPin: 'ادخل رمز الدخول', wrongPin: 'الرمز غلط', chooseUser: 'مين اللي شغال دلوقتي؟',
      roleNames: { owner: 'مالك / مدير', accountant: 'محاسب', cashier: 'كاشير', store: 'أمين مخزن', viewer: 'مشاهدة فقط' },
      actions: { save: 'حفظ', del: 'حذف', post: 'ترحيل', pay: 'دفع', transfer: 'تحويل مخزون', login: 'دخول' }
    };
    var en = {
      team: 'Users & permissions', addUser: '+ User', role: 'Role', pin: 'PIN (4 digits)',
      who: 'Current user', switchUser: 'Switch user', noAccess: 'No access to this screen',
      noAccessBody: 'This screen belongs to another role. Ask the account owner if you need it.',
      ro: 'Read-only mode for this role', logT: 'Activity log', logEmpty: 'No activity recorded',
      saveUser: 'Save', enterPin: 'Enter PIN', wrongPin: 'Wrong PIN', chooseUser: 'Who is working now?',
      roleNames: { owner: 'Owner / Manager', accountant: 'Accountant', cashier: 'Cashier', store: 'Storekeeper', viewer: 'Read only' },
      actions: { save: 'Save', del: 'Delete', post: 'Post', pay: 'Payment', transfer: 'Stock transfer', login: 'Sign in' }
    };
    return (lang === 'en' ? en : ar)[k] || k;
  }
  function team() {
    if (!Array.isArray(D.team) || !D.team.length) D.team = [{ id: 'u1', name: (D.co && D.co.name) || '', role: 'owner', pin: '' }];
    return D.team;
  }
  function roleOf(id) { var u = team().filter(function (x) { return x.id === id; })[0]; return u ? u.role : 'owner'; }
  function P() { return PERM[CUR.role] || PERM.owner; }
  function can(p) {
    if (typeof window !== 'undefined' && window.PERM_GRID_ON && CUR.role !== 'owner') {
      var sec = window.CURSEC || 'reports';
      if (p === 'write') return allow(sec, 'a') || allow(sec, 'e');
      if (p === 'del') return allow(sec, 'd');
      if (p === 'settings') return allow('settings', 'e');
      if (p === 'team') return allow('settings', 'e');
      if (p === 'pos') return allow('sales', 'a');
      return allow(sec, 'v');
    }
    var x = P();
    if (p === 'write') return !!x.write;
    if (p === 'del') return !!x.del;
    if (p === 'settings') return !!x.settings;
    if (p === 'pos') return !!x.pos;
    if (p === 'team') return !!x.team;
    return true;
  }
  function canTab(tab) {
    if (tab === 'account') return true;
    if (typeof window !== 'undefined' && window.PERM_GRID_ON && CUR.role !== 'owner') return allowTab(tab);
    var t = P().tabs;
    return t === '*' || t.indexOf(tab) >= 0;
  }
  function who() { return CUR.name || (CUR.role === 'owner' ? (lang === 'ar' ? 'المالك' : 'Owner') : CUR.role); }
  function log(action, ref) {
    if (!D.log) D.log = [];
    D.log.unshift({ ts: new Date().toISOString().slice(0, 19).replace('T', ' '), u: who(), r: CUR.role, a: action, ref: ref || '' });
    if (D.log.length > 500) D.log.length = 500;
  }
  function guard(p, what) {
    if (can(p)) return true;
    alert(T('ro'));
    return false;
  }
  function roleName(id) { return T('roleNames')[id] || id; }

  /* ---------- شاشة المستخدمين ---------- */
  function view() {
    var ap = document.getElementById('app'); if (!ap) return;
    var rows = team().map(function (u, k) {
      return '<div class="card"><div class="row between"><b>' + esc(u.name || '—') + '</b><span class="pill">' + esc(roleName(u.role)) + '</span></div>' +
        '<div class="grid" style="margin-top:6px"><div><label>' + T('role') + '</label><select onchange="Roles.setRole(' + k + ',this.value)">' +
        ROLES.map(function (r) { return '<option value="' + r.id + '"' + (u.role === r.id ? ' selected' : '') + '>' + esc(lang === 'ar' ? r.ar : r.en) + '</option>'; }).join('') + '</select></div>' +
        '<div><label>' + T('pin') + '</label><input inputmode="numeric" maxlength="6" value="' + esc(u.pin || '') + '" onchange="Roles.setPin(' + k + ',this.value)"></div></div>' +
        (u.id !== 'u1' ? '<div class="row" style="margin-top:6px"><button class="btn d sm" onclick="Roles.delUser(' + k + ')">' + t('del') + '</button></div>' : '') + '</div>';
    }).join('');
    var logRows = (D.log || []).slice(0, 60).map(function (x) {
      return '<div class="li"><div class="t"><b>' + esc(x.a) + '</b> <small>' + esc(x.ref) + '</small><small>' + esc(x.ts) + ' · ' + esc(x.u) + '</small></div></div>';
    }).join('');
    ap.innerHTML = head(T('team'), '<button class="btn s sm" onclick="go(\'set\')">‹ ' + t('back') + '</button>') +
      '<div class="card"><div class="hint">' + T('who') + ': <b>' + esc(who()) + '</b> (' + esc(roleName(CUR.role)) + ') · <span style="text-decoration:underline;cursor:pointer" onclick="Roles.switchUser()">' + T('switchUser') + '</span></div></div>' +
      rows + '<div class="row"><button class="btn" onclick="Roles.addUser()">' + T('addUser') + '</button></div>' +
      '<h3 style="margin-top:14px">' + T('logT') + '</h3><div class="card">' + (logRows || '<div class="empty">' + T('logEmpty') + '</div>') + '</div>';
  }

  function setRole(k, r) { var u = team()[k]; if (!u) return; if (u.id === 'u1' && r !== 'owner') { alert(T('role')); return; } u.role = r; if (CUR.id === u.id) CUR.role = r; save(); view(); }
  function setPin(k, v) { var u = team()[k]; if (!u) return; u.pin = String(v || '').replace(/[^0-9]/g, '').slice(0, 6); save(); toast(t('saved')); }
  async function addUser() {
    var nm = await uiPrompt(T('addUser'), (lang === 'ar' ? 'اسم المستخدم' : 'User name'));
    if (!nm) return;
    team().push({ id: 'u' + Math.random().toString(36).slice(2, 6), name: nm, role: 'accountant', pin: '' });
    save(); view();
  }
  async function delUser(k) {
    var u = team()[k]; if (!u || u.id === 'u1') return;
    if (!confirm(t('confirmDel'))) return;
    team().splice(k, 1); save(); view();
  }
  async function switchUser() {
    var list = team();
    var pick = await uiChoose(T('chooseUser'), lang === 'ar' ? 'اختر المستخدم اللي شغال دلوقتي' : 'Choose the active user',
      list.map(function (u) { return { label: u.name || '—', hint: roleName(u.role), value: u }; }));
    if (!pick) return;
    var u = pick;
    if (u.pin) {
      var pin = await uiPrompt(T('enterPin') + ' — ' + (u.name || ''), T('pin'), '', true);
      if (pin === null) return;
      if (String(pin).trim() !== String(u.pin)) { uiAlert(T('wrongPin')); return; }
    }
    CUR = { id: u.id, name: u.name, role: u.role };
    try { sessionStorage.setItem('sanad-cur', JSON.stringify(CUR)); } catch (e) {}
    log(T('actions').login);
    save(); go('home');
  }
  function restore() {
    try {
      var s = JSON.parse(sessionStorage.getItem('sanad-cur') || 'null');
      if (s && s.id && team().some(function (u) { return u.id === s.id; })) {
        CUR = { id: s.id, name: s.name, role: roleOf(s.id) };
      }
    } catch (e) {}
  }
  function deny() {
    document.getElementById('app').innerHTML = '<div class="card" style="text-align:center;padding:26px 14px"><h2>' + T('noAccess') + '</h2>' +
      '<div class="hint">' + T('noAccessBody') + '</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn s sm" onclick="go(\'home\')">' + t('home') + '</button></div></div>';
  }

  function setServerRole(role) {
    if (!role || !PERM[role]) return;
    CUR = { id: 'me', name: CUR.name || '', role: role };
  }
  window.Roles = {
    setServerRole: setServerRole,
    view: view, can: can, canTab: canTab, guard: guard, log: log, who: who, roleName: roleName,
    SECT: SECT, OPS: OPS, ROLE_PERMS: ROLE_PERMS, setPerms: setPerms, permsFor: permsFor, allow: allow, allowTab: allowTab, secOfTab: secOfTab,
    setRole: setRole, setPin: setPin, addUser: addUser, delUser: delUser, switchUser: switchUser,
    restore: restore, deny: deny, T: T,
    get cur() { return CUR; }, ROLES: ROLES
  };
})();
