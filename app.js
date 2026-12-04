const VAT=0.15,K='hesabat-data-v1';
let D=JSON.parse(localStorage.getItem(K)||'null')||{clients:[],suppliers:[],invoices:[],expenses:[],co:{name:'',vat:''},seq:{S:0,P:0}};
const save=()=>localStorage.setItem(K,JSON.stringify(D));
const $=s=>document.querySelector(s);
const n=v=>(Math.round((+v||0)*100)/100);
const f=v=>n(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const tabs=[['home','الرئيسية'],['sales','المبيعات'],['purch','المشتريات'],['exp','المصروفات'],['cl','العملاء'],['su','الموردون'],['rep','التقارير'],['set','الإعدادات']];
let tab='home',draft=null,period={from:today().slice(0,8)+'01',to:today()};
const nm=(list,id)=>(list.find(x=>x.id==id)||{}).name||'—';
function nav(){ $('#nav').innerHTML=tabs.map(([k,l])=>`<button class="${k==tab?'on':''}" onclick="go('${k}')">${l}</button>`).join('') }
function go(t){tab=t;draft=null;render()}
const tot=i=>{const sub=i.items.reduce((s,x)=>s+n(x.q)*n(x.p),0);const v=i.items.reduce((s,x)=>s+(x.vat?n(x.q)*n(x.p)*VAT:0),0);return{sub:n(sub),vat:n(v),total:n(sub+v)}};
const paid=i=>n(i.paid||0);
function render(){nav();({home,sales:()=>inv('S'),purch:()=>inv('P'),exp,cl:()=>party('clients','العملاء'),su:()=>party('suppliers','الموردون'),rep,set})[tab]();window.scrollTo(0,0)}
function inP(l){return D.invoices.filter(i=>i.date>=l.from&&i.date<=l.to)}
function sums(from,to){const L=D.invoices.filter(i=>i.date>=from&&i.date<=to);let s={sub:0,vat:0},p={sub:0,vat:0};
 L.forEach(i=>{const t=tot(i);const o=i.type=='S'?s:p;o.sub+=t.sub;o.vat+=t.vat});
 const ex=D.expenses.filter(e=>e.date>=from&&e.date<=to);let es=0,ev=0;ex.forEach(e=>{es+=n(e.amt);ev+=e.vat?n(e.amt)*VAT:0});
 return{s,p,es:n(es),ev:n(ev),net:n(s.sub-p.sub-es)}}
function home(){const m=sums(today().slice(0,8)+'01',today());
 const rec=D.invoices.filter(i=>i.type=='S').reduce((a,i)=>a+tot(i).total-paid(i),0),pay=D.invoices.filter(i=>i.type=='P').reduce((a,i)=>a+tot(i).total-paid(i),0);
 $('#app').innerHTML=`<h2>ملخص الشهر الحالي</h2><div class="grid">
 <div class="card stat">المبيعات<b class="pos">${f(m.s.sub)}</b></div><div class="card stat">المشتريات<b>${f(m.p.sub)}</b></div>
 <div class="card stat">المصروفات<b>${f(m.es)}</b></div><div class="card stat">صافي الربح<b class="${m.net>=0?'pos':'neg'}">${f(m.net)}</b></div>
 <div class="card stat">مستحق من العملاء<b>${f(rec)}</b></div><div class="card stat">مستحق للموردين<b>${f(pay)}</b></div>
 <div class="card stat" style="grid-column:span 2">صافي ضريبة القيمة المضافة المستحقة<b>${f(m.s.vat-m.p.vat-m.ev)}</b></div></div>
 <div class="card"><button class="btn" onclick="go('sales');newInv('S')">+ فاتورة بيع</button> <button class="btn s" onclick="go('purch');newInv('P')">+ فاتورة شراء</button> <button class="btn s" onclick="go('exp')">+ مصروف</button></div>`}
function party(key,title){const L=D[key];const t=key=='clients'?'S':'P';
 $('#app').innerHTML=`<h2>${title}</h2><div class="card"><label>الاسم</label><input id="pn"><label>الجوال</label><input id="pp" inputmode="tel"><label>الرقم الضريبي</label><input id="pv" inputmode="numeric"><button class="btn" onclick="addParty('${key}')">إضافة</button></div>
 ${L.map(x=>{const bal=D.invoices.filter(i=>i.type==t&&i.party==x.id).reduce((a,i)=>a+tot(i).total-paid(i),0);return`<div class="card row"><div><b>${esc(x.name)}</b><br><small>${esc(x.phone)} ${x.vat?'| ض: '+esc(x.vat):''}</small><br><small>الرصيد المستحق: ${f(bal)}</small></div><button class="btn d" onclick="delParty('${key}','${x.id}')">حذف</button></div>`}).join('')||'<p>لا يوجد بيانات بعد.</p>'}`}
function addParty(k){const name=$('#pn').value.trim();if(!name)return alert('اكتب الاسم');D[k].push({id:uid(),name,phone:$('#pp').value,vat:$('#pv').value});save();render()}
function delParty(k,id){const t=k=='clients'?'S':'P';if(D.invoices.some(i=>i.type==t&&i.party==id))return alert('لا يمكن الحذف، له فواتير');if(confirm('حذف؟')){D[k]=D[k].filter(x=>x.id!=id);save();render()}}
function newInv(t){draft={id:uid(),type:t,no:'',date:today(),party:'',items:[{d:'',q:1,p:0,vat:true}],paid:0,note:''};inv(t)}
function inv(t){const key=t=='S'?'clients':'suppliers',title=t=='S'?'فواتير البيع':'فواتير الشراء';
 if(draft&&draft.type==t)return invForm(key);
 const L=D.invoices.filter(i=>i.type==t).sort((a,b)=>b.date.localeCompare(a.date)||b.no.localeCompare(a.no));
 $('#app').innerHTML=`<div class="row"><h2>${title}</h2><button class="btn" onclick="newInv('${t}')">+ جديدة</button></div>
 ${L.map(i=>{const T=tot(i),r=n(T.total-paid(i));return`<div class="card row" onclick="openInv('${i.id}')"><div><b>${esc(i.no)}</b> | ${esc(nm(D[key],i.party))}<br><small>${i.date}</small></div><div style="text-align:left">${f(T.total)}<br><span class="pill ${r<=0?'ok':'no'}">${r<=0?'مدفوعة':'متبقي '+f(r)}</span></div></div>`}).join('')||'<p>لا توجد فواتير.</p>'}`}
function openInv(id){draft=JSON.parse(JSON.stringify(D.invoices.find(i=>i.id==id)));draft.edit=1;inv(draft.type)}
function invForm(key){const d=draft,T=tot(d);
 $('#app').innerHTML=`<h2>${d.edit?'تعديل':'جديدة'}: ${d.type=='S'?'فاتورة بيع':'فاتورة شراء'}</h2><div class="card">
 <label>${d.type=='S'?'العميل':'المورد'}</label><select onchange="draft.party=this.value"><option value="">— اختر —</option>${D[key].map(x=>`<option value="${x.id}" ${x.id==d.party?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <label>رقم الفاتورة ${d.type=='P'?'(رقم المورد)':'(اتركه فارغ للترقيم التلقائي)'}</label><input value="${esc(d.no)}" onchange="draft.no=this.value">
 <label>التاريخ</label><input type="date" value="${d.date}" onchange="draft.date=this.value">
 <b>البنود</b>${d.items.map((x,k)=>`<div style="border-top:1px solid #e2e8f0;padding-top:6px"><input placeholder="الوصف" value="${esc(x.d)}" onchange="draft.items[${k}].d=this.value"><div class="grid"><div><label>الكمية</label><input type="number" step="any" value="${x.q}" onchange="draft.items[${k}].q=this.value;invForm('${key}')"></div><div><label>السعر (بدون ضريبة)</label><input type="number" step="any" value="${x.p}" onchange="draft.items[${k}].p=this.value;invForm('${key}')"></div></div>
 <label><input type="checkbox" style="width:auto" ${x.vat?'checked':''} onchange="draft.items[${k}].vat=this.checked;invForm('${key}')"> خاضع لضريبة 15%</label> ${d.items.length>1?`<button class="btn d" onclick="draft.items.splice(${k},1);invForm('${key}')">حذف البند</button>`:''}</div>`).join('')}
 <button class="btn s" onclick="draft.items.push({d:'',q:1,p:0,vat:true});invForm('${key}')">+ بند</button>
 <table style="margin-top:10px"><tr><td>الإجمالي قبل الضريبة</td><td>${f(T.sub)}</td></tr><tr><td>ضريبة القيمة المضافة 15%</td><td>${f(T.vat)}</td></tr><tr><td><b>الإجمالي</b></td><td><b>${f(T.total)}</b></td></tr></table>
 <label>المبلغ المدفوع</label><input type="number" step="any" value="${d.paid}" onchange="draft.paid=this.value"><label>ملاحظات</label><textarea onchange="draft.note=this.value">${esc(d.note)}</textarea>
 <button class="btn" onclick="saveInv()">حفظ</button> <button class="btn s" onclick="go(tab)">إلغاء</button> ${d.edit?`<button class="btn s" onclick="printInv()">طباعة / PDF</button> <button class="btn d" onclick="delInv()">حذف</button>`:''}</div>`}
function saveInv(){const d=draft;if(!d.party)return alert('اختر الطرف');if(d.items.some(x=>!x.d&&!n(x.p)))return alert('أكمل البنود');
 if(!d.no){d.no=(d.type=='S'?'INV-':'BILL-')+String(++D.seq[d.type]).padStart(4,'0')}
 d.paid=n(d.paid);const o={...d};delete o.edit;const i=D.invoices.findIndex(x=>x.id==d.id);i>=0?D.invoices[i]=o:D.invoices.push(o);save();draft=null;render()}
function delInv(){if(confirm('حذف الفاتورة؟')){D.invoices=D.invoices.filter(i=>i.id!=draft.id);save();draft=null;render()}}
function printInv(){const d=draft,T=tot(d),key=d.type=='S'?'clients':'suppliers',p=D[key].find(x=>x.id==d.party)||{};
 const w=window.open('');w.document.write(`<html dir="rtl" lang="ar"><meta charset="utf-8"><body style="font-family:sans-serif;padding:20px"><h2>فاتورة ضريبية ${d.type=='S'?'':'(شراء)'}</h2><p>${esc(D.co.name)}<br>الرقم الضريبي: ${esc(D.co.vat)}</p><p>رقم: ${esc(d.no)} | التاريخ: ${d.date}<br>${esc(p.name)} ${p.vat?'| الرقم الضريبي: '+esc(p.vat):''}</p><table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><th>الوصف</th><th>الكمية</th><th>السعر</th><th>الضريبة</th><th>الإجمالي</th></tr>${d.items.map(x=>{const s=x.q*x.p,v=x.vat?s*VAT:0;return`<tr><td>${esc(x.d)}</td><td>${x.q}</td><td>${f(x.p)}</td><td>${f(v)}</td><td>${f(s+v)}</td></tr>`}).join('')}</table><p>قبل الضريبة: ${f(T.sub)}<br>الضريبة 15%: ${f(T.vat)}<br><b>الإجمالي: ${f(T.total)}</b></p><script>print()<\/script></body></html>`);w.document.close()}
const cats=['إيجار','رواتب','كهرباء وماء','اتصالات','وقود ومواصلات','مستلزمات','تسويق','صيانة','أخرى'];
function exp(){const L=[...D.expenses].sort((a,b)=>b.date.localeCompare(a.date));
 $('#app').innerHTML=`<h2>المصروفات</h2><div class="card"><label>التاريخ</label><input type="date" id="ed" value="${today()}"><label>البند</label><select id="ec">${cats.map(c=>`<option>${c}</option>`).join('')}</select><label>الوصف</label><input id="ex"><label>المبلغ (بدون ضريبة)</label><input id="ea" type="number" step="any"><label><input type="checkbox" id="ev" style="width:auto"> خاضع لضريبة 15%</label><button class="btn" onclick="addExp()">إضافة</button></div>
 ${L.map(e=>`<div class="card row"><div><b>${esc(e.cat)}</b> ${esc(e.desc)}<br><small>${e.date}${e.vat?' | + ضريبة '+f(e.amt*VAT):''}</small></div><div>${f(e.amt*(e.vat?1+VAT:1))} <button class="btn d" onclick="delExp('${e.id}')">×</button></div></div>`).join('')||'<p>لا توجد مصروفات.</p>'}`}
function addExp(){const a=n($('#ea').value);if(!a)return alert('اكتب المبلغ');D.expenses.push({id:uid(),date:$('#ed').value,cat:$('#ec').value,desc:$('#ex').value,amt:a,vat:$('#ev').checked});save();render()}
function delExp(id){if(confirm('حذف؟')){D.expenses=D.expenses.filter(e=>e.id!=id);save();render()}}
function rep(){const m=sums(period.from,period.to);
 const bal=(key,t)=>D[key].map(x=>({name:x.name,b:D.invoices.filter(i=>i.type==t&&i.party==x.id).reduce((a,i)=>a+tot(i).total-paid(i),0)})).filter(x=>n(x.b));
 $('#app').innerHTML=`<h2>التقارير</h2><div class="card noprint"><div class="grid"><div><label>من</label><input type="date" value="${period.from}" onchange="period.from=this.value;rep()"></div><div><label>إلى</label><input type="date" value="${period.to}" onchange="period.to=this.value;rep()"></div></div><button class="btn s" onclick="print()">طباعة / PDF</button> <button class="btn s" onclick="csv()">تصدير CSV</button></div>
 <div class="card"><b>إقرار ضريبة القيمة المضافة</b><div class="tw"><table><tr><th></th><th>المبلغ</th><th>الضريبة</th></tr>
 <tr><td>المبيعات الخاضعة</td><td>${f(m.s.sub)}</td><td>${f(m.s.vat)}</td></tr><tr><td>المشتريات</td><td>${f(m.p.sub)}</td><td>${f(m.p.vat)}</td></tr><tr><td>المصروفات</td><td>${f(m.es)}</td><td>${f(m.ev)}</td></tr>
 <tr><td><b>صافي الضريبة المستحقة</b></td><td></td><td><b class="${m.s.vat-m.p.vat-m.ev>=0?'':'pos'}">${f(m.s.vat-m.p.vat-m.ev)}</b></td></tr></table></div><small>موجب = مستحق للهيئة، سالب = مسترد.</small></div>
 <div class="card"><b>الأرباح والخسائر</b><table><tr><td>المبيعات</td><td>${f(m.s.sub)}</td></tr><tr><td>المشتريات</td><td>(${f(m.p.sub)})</td></tr><tr><td>المصروفات</td><td>(${f(m.es)})</td></tr><tr><td><b>صافي الربح</b></td><td><b class="${m.net>=0?'pos':'neg'}">${f(m.net)}</b></td></tr></table></div>
 <div class="card"><b>أرصدة العملاء</b><table>${bal('clients','S').map(x=>`<tr><td>${esc(x.name)}</td><td>${f(x.b)}</td></tr>`).join('')||'<tr><td>لا يوجد</td></tr>'}</table></div>
 <div class="card"><b>أرصدة الموردين</b><table>${bal('suppliers','P').map(x=>`<tr><td>${esc(x.name)}</td><td>${f(x.b)}</td></tr>`).join('')||'<tr><td>لا يوجد</td></tr>'}</table></div>`}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
function csv(){const q=s=>'"'+String(s).replace(/"/g,'""')+'"';const r=[['النوع','الرقم','التاريخ','الطرف','قبل الضريبة','الضريبة','الإجمالي','المدفوع']];
 inP(period).forEach(i=>{const T=tot(i);r.push([i.type=='S'?'بيع':'شراء',i.no,i.date,nm(D[i.type=='S'?'clients':'suppliers'],i.party),T.sub,T.vat,T.total,paid(i)])});
 D.expenses.filter(e=>e.date>=period.from&&e.date<=period.to).forEach(e=>r.push(['مصروف',e.cat,e.date,e.desc,e.amt,e.vat?n(e.amt*VAT):0,n(e.amt*(e.vat?1+VAT:1)),'']));
 dl('report.csv','\ufeff'+r.map(x=>x.map(q).join(',')).join('\n'),'text/csv')}
function set(){$('#app').innerHTML=`<h2>الإعدادات</h2><div class="card"><label>اسم المنشأة</label><input id="cn" value="${esc(D.co.name)}"><label>الرقم الضريبي</label><input id="cv" value="${esc(D.co.vat)}"><button class="btn" onclick="D.co={name:$('#cn').value,vat:$('#cv').value};save();alert('تم الحفظ')">حفظ</button></div>
 <div class="card"><b>النسخ الاحتياطي</b><p><small>البيانات محفوظة على جهازك فقط. خد نسخة احتياطية بشكل دوري.</small></p><button class="btn s" onclick="dl('hesabat-backup.json',JSON.stringify(D),'application/json')">تحميل نسخة</button>
 <label style="margin-top:10px">استرجاع نسخة</label><input type="file" accept=".json" onchange="restore(this.files[0])"></div>`}
function restore(file){if(!file)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!x.invoices)throw 0;if(confirm('استبدال البيانات الحالية؟')){D=x;save();render()}}catch(e){alert('ملف غير صالح')}};r.readAsText(file)}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
