const fs=require('fs');
/* node tests/bank_match_test.js — يقرأ app.js من نفس المستودع */
const src=fs.readFileSync('__dirname + '/../app.js'','utf8');
function grab(name){const i=src.indexOf('function '+name+'(');let d=0,j=i,st=false;for(;j<src.length;j++){const c=src[j];if(c==='{'){d++;st=true}else if(c==='}'){d--;if(st&&d===0){j++;break}}}return src.slice(i,j);}
const n=v=>{const x=parseFloat(v);return isFinite(x)?Math.round(x*100)/100:0};
const tot=i=>i._total?{total:i._total}:{total:0};
const partyName=(k,id)=>({c1:'شركة النور',s1:'مورد الأمل'}[id]||'');
let D={invoices:[
 {id:'i1',no:'INV-1',date:'2026-12-10',party:'c1',_total:1150},
 {id:'i2',no:'INV-2',date:'2026-12-01',party:'c1',_total:500},
 {id:'p1',no:'PUR-1',date:'2026-12-12',party:'s1',type:'P',_total:2300}
],payments:[{id:'py1',amt:500,date:'2026-12-02',invId:'i2'}]};
const code=grab('bDateMs')+'\n'+grab('bDays')+'\n'+grab('bestMatch');
eval(code);
const cases=[
 ['exact amount + same date + name', {date:'2026-12-10',desc:'تحويل من شركة النور',amt:1150}, 'inv:i1'],
 ['amount + close date, no name', {date:'2026-12-11',desc:'تحويل بنكي',amt:1150}, 'inv:i1'],
 ['amount + name only', {date:'2026-11-01',desc:'شركة النور دفعة',amt:1150}, 'inv:i1'],
 ['payment match', {date:'2026-12-02',desc:'تحصيل',amt:500}, 'pay:py1'],
 ['wrong amount', {date:'2026-12-10',desc:'شركة النور',amt:999}, null],
 ['purchase invoice match', {date:'2026-12-12',desc:'مورد الأمل',amt:-2300}, 'inv:p1']
];
let fail=0;
for(const [name,r,want] of cases){const got=bestMatch(r);const ok=got===want;if(!ok)fail++;console.log((ok?'PASS':'FAIL')+' | '+name+' | got='+got+' want='+want);}
console.log(fail?'FAILURES '+fail:'ALL PASS');
