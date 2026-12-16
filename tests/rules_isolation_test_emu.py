import json,urllib.request,urllib.error
FS='http://127.0.0.1:8091/v1/projects/demo-sanad/databases/(default)/documents/'
AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake'
def signup(email):
    req=urllib.request.Request(AU,data=json.dumps({'email':email,'password':'Passw0rd!23','returnSecureToken':True}).encode(),headers={'Content-Type':'application/json'})
    j=json.loads(urllib.request.urlopen(req).read().decode())
    return {'uid':j['localId'],'email':email,'tok':j['idToken']}
U={k:signup(v) for k,v in {'A':'ownera@a.sa','B':'ownerb@b.sa','ACC':'acc@a.sa','CASH':'cash@a.sa','VIEW':'view@a.sa','MB':'m@b.sa','ADM':'admin@platform.sa'}.items()}
def call(path,method='GET',who=None,body=None):
    h={'Content-Type':'application/json'}
    if who: h['Authorization']='Bearer '+who['tok']
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(FS+path,data=data,method=method,headers=h)
    try:
        r=urllib.request.urlopen(req); return r.status
    except urllib.error.HTTPError as e: return e.code
def admin(path,method='GET',body=None):
    h={'Content-Type':'application/json','Authorization':'Bearer owner'}
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(FS+path,data=data,method=method,headers=h)
    try:
        r=urllib.request.urlopen(req); return r.status
    except urllib.error.HTTPError as e: return e.code
def sdoc(d): return {'fields':{'data':{'stringValue':json.dumps(d)},'app':{'stringValue':'sanad'}}}
def mdoc(role,email): return {'fields':{'role':{'stringValue':role},'email':{'stringValue':email},'active':{'booleanValue':True}}}
A,B=U['A']['uid'],U['B']['uid']
R=[]
def chk(n,got,want):
    ok=got==want
    R.append(('PASS' if ok else 'FAIL')+' | '+n+' | got='+str(got)+' want='+str(want))
admin('sanad_admins/'+U['ADM']['uid'],'PATCH',{'fields':{'role':{'stringValue':'platform'}}})
admin('sanad/'+A,'PATCH',sdoc({'co':{'name':'شركة أ'}}))
admin('sanad/'+B,'PATCH',sdoc({'co':{'name':'شركة ب'}}))
admin('sanad/'+A+'/invoices/i1','PATCH',{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}})
admin('sanad/'+B+'/invoices/b1','PATCH',{'fields':{'data':{'stringValue':json.dumps({'id':'b1','total':230})}}})
admin('sanad/'+A+'/members/'+U['A']['email'],'PATCH',mdoc('owner',U['A']['email']))
admin('sanad/'+A+'/members/'+U['ACC']['email'],'PATCH',mdoc('accountant',U['ACC']['email']))
admin('sanad/'+A+'/members/'+U['CASH']['email'],'PATCH',mdoc('cashier',U['CASH']['email']))
admin('sanad/'+A+'/members/'+U['VIEW']['email'],'PATCH',mdoc('viewer',U['VIEW']['email']))
admin('sanad/'+B+'/members/'+U['MB']['email'],'PATCH',mdoc('viewer',U['MB']['email']))
A_,B_,ACC,CASH,VIEW,MB,ADM=[U[k] for k in ['A','B','ACC','CASH','VIEW','MB','ADM']]
# 1 isolation
chk('A يقرا وثيقة B',call('sanad/'+B,who=A_),403)
chk('A يكتب على وثيقة B',call('sanad/'+B,'PATCH',A_,sdoc({'co':{'name':'x'}})),403)
chk('A يقرا فواتير B',call('sanad/'+B+'/invoices/b1',who=A_),403)
chk('A يعدّل فاتورة B',call('sanad/'+B+'/invoices/b1','PATCH',A_,{'fields':{'data':{'stringValue':'{}'}}}),403)
chk('A يقرا أعضاء B',call('sanad/'+B+'/members/'+MB['email'],who=A_),403)
chk('A يقرا وثيقته',call('sanad/'+A,who=A_),200)
chk('عضو B يقرا A',call('sanad/'+A,who=MB),403)
chk('عضو B يقرا فواتير A',call('sanad/'+A+'/invoices/i1',who=MB),403)
# 2 removed member
chk('viewer يقرا A قبل الشيل',call('sanad/'+A,who=VIEW),200)
admin('sanad/'+A+'/members/'+VIEW['email'],'DELETE')
chk('viewer بعد الشيل',call('sanad/'+A,who=VIEW),403)
chk('viewer بعد الشيل - فواتير',call('sanad/'+A+'/invoices/i1',who=VIEW),403)
# 3 roles in rules
chk('viewer يكتب على الشركة',call('sanad/'+A,'PATCH',VIEW,sdoc({'co':{'name':'hack'}})),403)
chk('viewer يكتب فاتورة',call('sanad/'+A+'/invoices/i1','PATCH',VIEW,{'fields':{'data':{'stringValue':'{}'}}}),403)
chk('cashier يكتب فاتورة',call('sanad/'+A+'/invoices/i1','PATCH',CASH,{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}}),200)
chk('accountant يكتب فاتورة',call('sanad/'+A+'/invoices/i1','PATCH',ACC,{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}}),200)
chk('accountant يحذف فاتورة',call('sanad/'+A+'/invoices/i1','DELETE',ACC),403)
chk('owner يحذف فاتورة',call('sanad/'+A+'/invoices/i1','DELETE',A_),200)
admin('sanad/'+A+'/invoices/i1','PATCH',{'fields':{'data':{'stringValue':json.dumps({'id':'i1','total':115})}}})
# 4 escalation
chk('accountant يرفع دوره',call('sanad/'+A+'/members/'+ACC['email'],'PATCH',ACC,{'fields':{'role':{'stringValue':'owner'}}}),403)
chk('cashier يرفع دوره',call('sanad/'+A+'/members/'+CASH['email'],'PATCH',CASH,{'fields':{'role':{'stringValue':'owner'}}}),403)
chk('accountant يضيف عضو',call('sanad/'+A+'/members/new@a.sa','PATCH',ACC,{'fields':{'role':{'stringValue':'viewer'}}}),403)
chk('owner يضيف عضو',call('sanad/'+A+'/members/new@a.sa','PATCH',A_,{'fields':{'role':{'stringValue':'viewer'},'email':{'stringValue':'new@a.sa'}}}),200)
# index
chk('عضو يكتب index لنفسه',call('sanad_member_index/'+ACC['uid'],'PATCH',ACC,{'fields':{'company':{'stringValue':A},'role':{'stringValue':'accountant'}}}),200)
chk('مستخدم يكتب index لغيره',call('sanad_member_index/'+CASH['uid'],'PATCH',ACC,{'fields':{'company':{'stringValue':A},'role':{'stringValue':'owner'}}}),403)
chk('غير عضو يكتب index',call('sanad_member_index/'+U['MB']['uid'],'PATCH',MB,{'fields':{'company':{'stringValue':A},'role':{'stringValue':'owner'}}}),403)
# lic + admin
chk("member يقرا lic",call("sanad_lic/"+A,who=ACC),404)
chk('member يكتب lic',call('sanad_lic/'+A,'PATCH',ACC,{'fields':{'status':{'stringValue':'active'}}}),403)
chk('platform admin يكتب lic',call('sanad_lic/'+A,'PATCH',ADM,{'fields':{'status':{'stringValue':'active'}}}),200)
chk('platform admin ممنوع يقرا وثيقة B',call('sanad/'+B,who=ADM),403)
chk('platform admin ممنوع يقرا فواتير B',call('sanad/'+B+'/invoices/b1',who=ADM),403)
chk('platform admin يقرا أعضاء B',call('sanad/'+B+'/members/'+MB['email'],who=ADM),403)
admin('sanad_index/'+A,'PATCH',{'fields':{'name':{'stringValue':'شركة أ'},'plan':{'stringValue':'paid'},'end':{'stringValue':'2027-01-01'},'members':{'integerValue':'3'}}})
chk('platform admin يقرا قائمة الشركات',call('sanad_index?pageSize=50',who=ADM),200)
chk('platform admin يقرا index شركة معينة',call('sanad_index/'+A,who=ADM),403)
chk('مالك يكتب index شركته',call('sanad_index/'+A,'PATCH',A_,{'fields':{'name':{'stringValue':'شركة أ'},'members':{'integerValue':'3'}}}),200)
print('\n'.join(R))
print('=== SUMMARY PASS=%d FAIL=%d' % (sum(1 for x in R if x.startswith('PASS')),sum(1 for x in R if x.startswith('FAIL'))))
print('UIDS', json.dumps({k:v['uid'] for k,v in U.items()}))
