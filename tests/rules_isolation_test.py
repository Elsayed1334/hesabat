import json,urllib.request,urllib.error,sys
BASE='http://127.0.0.1:8091/v1/projects/demo-sanad/databases/(default)/documents/'
def call(path,method='GET',who=None,body=None):
    url=BASE+path
    h={'Content-Type':'application/json'}
    if who: h['Authorization']='Bearer '+json.dumps(who)
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(url,data=data,method=method,headers=h)
    try:
        r=urllib.request.urlopen(req); return r.status, r.read().decode()[:120]
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:120]
def admin(path,method='GET',body=None):
    url=BASE+path
    h={'Content-Type':'application/json','Authorization':'Bearer owner'}
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(url,data=data,method=method,headers=h)
    try:
        r=urllib.request.urlopen(req); return r.status, r.read().decode()[:120]
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:120]
def doc(data, extra=None):
    f={'data':{'stringValue':json.dumps(data)},'app':{'stringValue':'sanad'}}
    if extra: f.update(extra)
    return {'fields':f}

A1={'uid':'A1','email':'ownerA@a.sa'}; B1={'uid':'B1','email':'ownerB@b.sa'}
MACC={'uid':'MACC','email':'acc@a.sa'}; MCASH={'uid':'MCASH','email':'cash@a.sa'}
MVIEW={'uid':'MVIEW','email':'view@a.sa'}; MB={'uid':'MB','email':'m@b.sa'}
ADMIN={'uid':'ADM','email':'admin@platform.sa'}

R=[]
def check(name, got, want):
    ok = got in want if isinstance(want,(list,tuple)) else got==want
    R.append(('PASS' if ok else 'FAIL')+' | '+name+' | got='+str(got)+' want='+str(want))

# ---- seed (admin bypass) ----
admin('sanad_admins/ADM', 'PATCH', {'fields':{'role':{'stringValue':'platform'}}})
admin('sanad/A1','PATCH',doc({'co':{'name':'شركة أ'},'invoices':[{'id':'i1','total':115}]}))
admin('sanad/B1','PATCH',doc({'co':{'name':'شركة ب'},'invoices':[{'id':'b1','total':230}]}))
admin('sanad/A1/invoices/i1','PATCH',{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}})
admin('sanad/B1/invoices/b1','PATCH',{'fields':{'data':{'stringValue':json.dumps({'id':'b1','total':230})}}})
for u,role in [('A1','owner'),('MACC','accountant'),('MCASH','cashier'),('MVIEW','viewer')]:
    em={'A1':'ownerA@a.sa','MACC':'acc@a.sa','MCASH':'cash@a.sa','MVIEW':'view@a.sa'}[u]
    admin('sanad/A1/members/'+em,'PATCH',{'fields':{'role':{'stringValue':role},'email':{'stringValue':em},'active':{'booleanValue':True}}})
admin('sanad/B1/members/m@b.sa','PATCH',{'fields':{'role':{'stringValue':'viewer'},'email':{'stringValue':'m@b.sa'},'active':{'booleanValue':True}}})

# 1) isolation A vs B
check('A يقرا وثيقة B', call('sanad/B1',who=A1)[0], 403)
check('A يكتب على وثيقة B', call('sanad/B1','PATCH',A1,doc({'co':{'name':'x'}}))[0], 403)
check('A يقرا فواتير B', call('sanad/B1/invoices/b1',who=A1)[0], 403)
check('A يعدّل فاتورة B', call('sanad/B1/invoices/b1','PATCH',A1,{'fields':{'data':{'stringValue':'{}'}}})[0], 403)
check('A يقرا أعضاء B', call('sanad/B1/members/m@b.sa',who=A1)[0], 403)
check('A يقرا وثيقته', call('sanad/A1',who=A1)[0], 200)
# member of B cannot see A
check('عضو B يقرا A', call('sanad/A1',who=MB)[0], 403)

# 2) removed member loses access immediately
check('viewer يقرا A قبل الشيل', call('sanad/A1',who=MVIEW)[0], 200)
admin('sanad/A1/members/view@a.sa','DELETE')
check('viewer بعد الشيل', call('sanad/A1',who=MVIEW)[0], 403)
check('viewer بعد الشيل - فواتير', call('sanad/A1/invoices/i1',who=MVIEW)[0], 403)

# 3) roles enforced in rules
check('viewer يكتب على الشركة', call('sanad/A1','PATCH',MVIEW,doc({'co':{'name':'hack'}}))[0], 403)
check('viewer يكتب فاتورة', call('sanad/A1/invoices/i1','PATCH',MVIEW,{'fields':{'data':{'stringValue':'{}'}}})[0], 403)
check('viewer يقرا فاتورة', call('sanad/A1/invoices/i1',who=MVIEW)[0], 200)
check('cashier يكتب فاتورة', call('sanad/A1/invoices/i1','PATCH',MCASH,{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}})[0], 200)
check('accountant يكتب فاتورة', call('sanad/A1/invoices/i1','PATCH',MACC,{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}})[0], 200)
check('accountant يحذف فاتورة', call('sanad/A1/invoices/i1','DELETE',MACC)[0], 403)
check('owner يحذف فاتورة', call('sanad/A1/invoices/i1','DELETE',A1)[0], 200)
# restore the invoice for later tests
admin('sanad/A1/invoices/i1','PATCH',{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}})

# 4) self role escalation
check('accountant يرفع دوره', call('sanad/A1/members/acc@a.sa','PATCH',MACC,{'fields':{'role':{'stringValue':'owner'}}})[0], 403)
check('cashier يرفع دوره', call('sanad/A1/members/cash@a.sa','PATCH',MCASH,{'fields':{'role':{'stringValue':'owner'}}})[0], 403)
check('accountant يضيف عضو', call('sanad/A1/members/new@a.sa','PATCH',MACC,{'fields':{'role':{'stringValue':'viewer'}}})[0], 403)
check('owner يضيف عضو', call('sanad/A1/members/new@a.sa','PATCH',A1,{'fields':{'role':{'stringValue':'viewer'},'email':{'stringValue':'new@a.sa'}}})[0], 200)
# member index
check('عضو يكتب index لنفسه', call('sanad_member_index/MACC','PATCH',MACC,{'fields':{'company':{'stringValue':'A1'},'role':{'stringValue':'accountant'}}})[0], 200)
check('مستخدم يكتب index لغيره', call('sanad_member_index/MCASH','PATCH',MACC,{'fields':{'company':{'stringValue':'A1'},'role':{'stringValue':'owner'}}})[0], 403)
check('غير عضو يكتب index', call('sanad_member_index/STRANGER','PATCH',{'uid':'STRANGER','email':'stranger@x.sa'},{'fields':{'company':{'stringValue':'A1'},'role':{'stringValue':'owner'}}})[0], 403)
# lic
check('member يقرا lic', call('sanad_lic/A1',who=MACC)[0], 200)
check('member يكتب lic', call('sanad_lic/A1','PATCH',MACC,{'fields':{'status':{'stringValue':'active'}}})[0], 403)
check('platform admin يكتب lic', call('sanad_lic/A1','PATCH',ADMIN,{'fields':{'status':{'stringValue':'active'}}})[0], 200)
check('platform admin يقرا وثيقة B', call('sanad/B1',who=ADMIN)[0], 200)

print('\n'.join(R))
print('=== SUMMARY: PASS=%d FAIL=%d' % (sum(1 for x in R if x.startswith('PASS')), sum(1 for x in R if x.startswith('FAIL'))))
