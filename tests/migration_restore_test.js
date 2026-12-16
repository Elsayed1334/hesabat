const fs=require('fs');
const src=fs.readFileSync('/tmp/hesabat/auth.js','utf8');
const FS='http://127.0.0.1:8091/v1/projects/demo-sanad/databases/(default)/documents/';
const AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake';
let TOK=null, FAILID=null, WRITES=[], DELETES=[];
async function signup(email){
  const r=await fetch(AU,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:'Passw0rd!23',returnSecureToken:true})});
  const j=await r.json(); return {uid:j.localId,tok:j.idToken,email};
}
const realFetch=globalThis.fetch;
async function efetch(url,opts={}){
  const p=url.replace('https://firestore.googleapis.com/v1/projects/itqan-ifrs/databases/(default)/documents/',FS);
  const method=(opts.method||'GET').toUpperCase();
  const path=p.replace(FS,'').split('?')[0], parts=path.split('/');
  const id=parts.length===4?decodeURIComponent(parts[3]):null;
  if(method==='PATCH'&&parts.length===4){ if(id===FAILID) return {ok:false,status:403,json:async()=>({error:{status:'PERMISSION_DENIED'}})}; WRITES.push(path); }
  if(method==='DELETE'){ DELETES.push(path); }
  return realFetch(p,opts);
}
async function admin(path,method='GET',body){
  const r=await realFetch(FS+path,{method,headers:{'Content-Type':'application/json','Authorization':'Bearer owner'},body:body?JSON.stringify(body):undefined});
  return {status:r.status,json:r.ok?await r.json():null};
}
function sdoc(d){return {fields:{data:{stringValue:JSON.stringify(d)},app:{stringValue:'sanad'}}};}
function itemDoc(o){return {fields:{data:{stringValue:JSON.stringify(o)}}};}
(async()=>{
  const owner=await signup('ownerc@c.sa'); TOK=owner.tok;
  const A={uid:owner.uid,email:owner.email,idToken:owner.tok,refreshToken:'x',exp:Date.now()+3600000,cid:owner.uid};
  const store={_d:{'sanad-auth':JSON.stringify(A)},getItem(k){return this._d[k]||null;},setItem(k,v){this._d[k]=String(v);},removeItem(k){delete this._d[k];}};
  const ev=[];
  const g={localStorage:store,sessionStorage:store,fetch:efetch,dispatchEvent(e){ev.push(e);},JSON,Date,Math,
    atob:s=>Buffer.from(s,'base64').toString('binary'),URLSearchParams:require('url').URLSearchParams,
    location:{hash:'',pathname:'/',search:'',origin:'https://sanad.itqan-frs.com'},
    CustomEvent:class{constructor(n,o){this.type=n;this.detail=o&&o.detail;}},document:{}};
  g.window=g;
  new Function('window','localStorage','sessionStorage','fetch','CustomEvent','location','atob','URLSearchParams','document','JSON','Date','Math',src)
    (g,g.localStorage,g.sessionStorage,g.fetch,g.CustomEvent,g.location,g.atob,g.URLSearchParams,g.document,JSON,Date,Math);
  const S=g.SanadAuth;
  const cid=owner.uid;
  // seed: company with 50 invoices + 3 clients (as owner, via admin bypass)
  const inv=[]; for(let i=1;i<=50;i++) inv.push({id:'i'+i,no:'INV-'+i,party:'c'+((i%3)+1),total:Math.round((100+i)*1.15*100)/100});
  const main={co:{name:'شركة ج'},clients:[{id:'c1'},{id:'c2'},{id:'c3'}],invoices:inv,seq:{S:50}};
  await admin('sanad/'+cid,'PATCH',sdoc(main));
  await admin('sanad/'+cid+'/members/'+owner.email,'PATCH',{fields:{role:{stringValue:'owner'},email:{stringValue:owner.email},active:{booleanValue:true}}});
  const tot=D=>{const a=D.invoices||[];return {count:a.length,sum:Math.round(a.reduce((s,x)=>s+(x.total||0),0)*100)/100};};
  const T0=tot(main);
  // ---- 5) interrupted migration ----
  FAILID='i7';
  const mid=await S.pullAll();
  const mainAfterInterrupt=JSON.parse((await admin('sanad/'+cid)).json.fields.data.stringValue);
  const colAfterInterrupt=(await admin('sanad/'+cid+'/invoices?pageSize=300')).json.documents||[];
  console.log('INTERRUPT: main still has',mainAfterInterrupt.invoices.length,'invoices | subcollection docs',colAfterInterrupt.length,'| app returned',tot(mid).count,'| migrate event:',JSON.stringify(ev.filter(e=>e.type==='sanad-migrate').pop()&&ev.filter(e=>e.type==='sanad-migrate').pop().detail));
  // ---- resume ----
  FAILID=null;
  const done=await S.pullAll();
  const mainAfter=JSON.parse((await admin('sanad/'+cid)).json.fields.data.stringValue);
  const colAfter=(await admin('sanad/'+cid+'/invoices?pageSize=300')).json.documents||[];
  console.log('RESUME event:',JSON.stringify(ev.filter(e=>e.type==='sanad-migrate').pop().detail));
  console.log('RESUME: subcollection docs',colAfter.length,'| main has invoices?',Array.isArray(mainAfter.invoices),'| totals',JSON.stringify(tot(done)),'vs before',JSON.stringify(T0),'equal:',JSON.stringify(tot(done))===JSON.stringify(T0));
  // ---- 6) backup export + delete + restore ----
  const exported=JSON.parse(JSON.stringify(done));
  const cols=['invoices','quotes','payments','expenses','returns','vouchers','journals'];
  for(const c of cols){ let tok=null, guard=0; do { const q='sanad/'+cid+'/'+c+'?pageSize=300'+(tok?('&pageToken='+encodeURIComponent(tok)):''); const r=await admin(q); const list=r.json.documents||[]; for(const d of list){ await admin(d.name.split('/documents/')[1],'DELETE'); } tok=r.json.nextPageToken||null; } while(tok && ++guard<20); }
  await admin('sanad/'+cid,'DELETE');   // may be blocked by rules -> admin bypass should allow
  const gone=await admin('sanad/'+cid);
  // restore: write main doc + each invoice back (as owner through app push)
  const D=JSON.parse(JSON.stringify(exported));
  const g2=Object.assign({},g); g2.window=g2; g2.localStorage=store;
  new Function('window','localStorage','sessionStorage','fetch','CustomEvent','location','atob','URLSearchParams','document','JSON','Date','Math',src)
    (g2,store,store,efetch,g.CustomEvent,g.location,g.atob,g.URLSearchParams,g.document,JSON,Date,Math);
  const S2=g2.SanadAuth;
  await S2.push(D,true);
  const restoredMain=JSON.parse((await admin('sanad/'+cid)).json.fields.data.stringValue||'{}');
  const restoredCol=(await admin('sanad/'+cid+'/invoices?pageSize=300')).json.documents||[];
  const back=await S2.pullAll();
  console.log('RESTORE: doc deleted before?',gone.status,'| subcollection docs',restoredCol.length,'| totals after restore',JSON.stringify(tot(back)),'equal:',JSON.stringify(tot(back))===JSON.stringify(T0));
  console.log('push writes used:',WRITES.length,'deletes:',DELETES.length);
})();
