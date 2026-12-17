import json,urllib.request,urllib.error
FS='http://127.0.0.1:8091/v1/projects/demo-sanad/databases/(default)/documents/'
AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake'
def signup(email):
    req=urllib.request.Request(AU,data=json.dumps({'email':email,'password':'Passw0rd!23','returnSecureToken':True}).encode(),headers={'Content-Type':'application/json'})
    j=json.loads(urllib.request.urlopen(req).read().decode()); return {'uid':j['localId'],'email':email,'tok':j['idToken']}
U={k:signup(v) for k,v in {'OWN':'own@p.sa','V':'view@a.sa','VA':'add@a.sa','NONE':'none@a.sa','STR':'store@a.sa'}.items()}
def call(path,method='GET',who=None,body=None):
    h={'Content-Type':'application/json'}
    if who: h['Authorization']='Bearer '+who['tok']
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(FS+path,data=data,method=method,headers=h)
    try: return urllib.request.urlopen(req).status
    except urllib.error.HTTPError as e: return e.code
def admin(path,method='GET',body=None):
    h={'Content-Type':'application/json','Authorization':'Bearer owner'}
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(FS+path,data=data,method=method,headers=h)
    try: return urllib.request.urlopen(req).status
    except urllib.error.HTTPError as e: return e.code
def pmap(d): return {'mapValue':{'fields':{k:{'stringValue':v} for k,v in d.items()}}}
def sdoc(d): return {'fields':{'data':{'stringValue':json.dumps(d)},'app':{'stringValue':'sanad'}}}
def inv(t): return {'fields':{'data':{'stringValue':json.dumps({'id':t,'total':1})}}}
C=U['OWN']['uid']
admin('sanad/'+C,'PATCH',sdoc({'co':{'name':'شركة'}}))
admin('sanad/'+C+'/members/'+U['OWN']['email'],'PATCH',{'fields':{'role':{'stringValue':'owner'},'email':{'stringValue':U['OWN']['email']},'active':{'booleanValue':True}}})
admin('sanad/'+C+'/members/'+U['V']['email'],'PATCH',{'fields':{'role':{'stringValue':'accountant'},'email':{'stringValue':U['V']['email']},'active':{'booleanValue':True},'perms':pmap({'sales':'v','expenses':'','reports':'v'}),'permsOn':{'booleanValue':True}}})
admin('sanad/'+C+'/members/'+U['VA']['email'],'PATCH',{'fields':{'role':{'stringValue':'accountant'},'email':{'stringValue':U['VA']['email']},'active':{'booleanValue':True},'perms':pmap({'sales':'va','expenses':'vaed','reports':'v'}),'permsOn':{'booleanValue':True}}})
admin('sanad/'+C+'/members/'+U['NONE']['email'],'PATCH',{'fields':{'role':{'stringValue':'accountant'},'email':{'stringValue':U['NONE']['email']},'active':{'booleanValue':True}}})
admin('sanad/'+C+'/members/'+U['STR']['email'],'PATCH',{'fields':{'role':{'stringValue':'store'},'email':{'stringValue':U['STR']['email']},'active':{'booleanValue':True},'perms':pmap({'sales':'','expenses':'','reports':'v','stock':'vaed'}),'permsOn':{'booleanValue':True}}})
admin('sanad/'+C+'/invoices/i1','PATCH',inv('i1'))
R=[]
def chk(n,got,want):
    R.append(('PASS' if got==want else 'FAIL')+' | '+n+' | got='+str(got)+' want='+str(want))
chk('owner reads invoice', call('sanad/'+C+'/invoices/i1','GET',U['OWN']),200)
chk('owner creates invoice', call('sanad/'+C+'/invoices/i2','PATCH',U['OWN'],inv('i2')),200)
chk('grid view-only reads invoice', call('sanad/'+C+'/invoices/i1','GET',U['V']),200)
chk('grid view-only CANNOT create invoice', call('sanad/'+C+'/invoices/v1','PATCH',U['V'],inv('v1')),403)
chk('grid view-only CANNOT edit invoice', call('sanad/'+C+'/invoices/i1','PATCH',U['V'],inv('i1')),403)
chk('grid view-only CANNOT delete invoice', call('sanad/'+C+'/invoices/i1','DELETE',U['V']),403)
chk('grid add reads invoice', call('sanad/'+C+'/invoices/i1','GET',U['VA']),200)
chk('grid add creates invoice', call('sanad/'+C+'/invoices/a1','PATCH',U['VA'],inv('a1')),200)
chk('grid add CANNOT edit invoice', call('sanad/'+C+'/invoices/i1','PATCH',U['VA'],inv('i1')),403)
chk('grid add CANNOT delete invoice', call('sanad/'+C+'/invoices/a1','DELETE',U['VA']),403)
chk('no grid -> legacy role can still write', call('sanad/'+C+'/invoices/n1','PATCH',U['NONE'],inv('n1')),200)
chk('store grid blocked on sales', call('sanad/'+C+'/invoices/s1','PATCH',U['STR'],inv('s1')),403)
chk('store grid blocked reading sales', call('sanad/'+C+'/invoices/i1','GET',U['STR']),403)
chk('grid blocks expenses for view-only', call('sanad/'+C+'/expenses/e1','PATCH',U['V'],{'fields':{'x':{'stringValue':'1'}}}),403)
chk('grid allows expenses for add', call('sanad/'+C+'/expenses/e1','PATCH',U['VA'],{'fields':{'x':{'stringValue':'1'}}}),200)
chk('owner deletes invoice', call('sanad/'+C+'/invoices/i1','DELETE',U['OWN']),200)
print('\n'.join(R))
print('SUMMARY: %d PASS, %d FAIL'%(sum(1 for x in R if x.startswith('PASS')), sum(1 for x in R if x.startswith('FAIL'))))
