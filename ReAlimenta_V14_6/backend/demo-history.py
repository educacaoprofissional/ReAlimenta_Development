# ReAlimenta • Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica: Profa. Me. Mônica de Souza Oliveira do Nascimento • 2026
# Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
import sqlite3,sys,json,datetime
from zoneinfo import ZoneInfo
p=sys.argv[1]; data=json.loads(sys.argv[2]); db=sqlite3.connect(p,timeout=20); db.execute('PRAGMA foreign_keys=ON')
assert p.endswith('realimenta-demonstracao.db')
with db:
 for t in ['votes','kitchen_daily','production','measurements','planning','kitchen_requests','assistant_drafts','meals','students']: db.execute('DELETE FROM '+t)
 if data.get('clear'): db.commit(); print('{}'); sys.exit(0)
 n,days=data['n'],data['days']; today=datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).date(); now=datetime.datetime.now(datetime.timezone.utc).isoformat()
 menus=['Arroz polido; Feijão carioca (grãos); Carne bovina moída IQF','Arroz integral; Feijão preto; Carne bovina em cubos IQF','Macarrão simples; Carne bovina em iscas IQF','Arroz polido; Lentilha com caldo; Carne bovina moída IQF']
 ids=[]
 for i in range(n):
  ra='123456' if i==0 else f'DEMO-{i+1:05d}'; cur=db.execute('INSERT INTO students(ra,name,password_hash,created_at) VALUES(?,?,?,?)',(ra,f'Estudante fictício {i+1}',data['hash'],now)); ids.append((cur.lastrowid,ra))
 dates=[today]; d=today
 while len(dates)<days:
  d-=datetime.timedelta(days=1)
  if d.weekday()<5: dates.append(d)
 for j,d in enumerate(dates):
  date=d.isoformat(); menu=menus[j%len(menus)] if j or not data.get('menu') else data['menu']; db.execute('INSERT INTO meals(date,name,description,created_at) VALUES(?,?,?,?)',(date,menu,'Cardápio fictício para demonstração',now)); db.execute('INSERT INTO kitchen_requests(date,text,original,status,note,created_at,resolved_at) VALUES(?,?,?,?,?,?,?)',(date,menu,menu,'approved','Histórico fictício',now,now)); db.execute('INSERT INTO planning VALUES(?,?,?)',(date,'00:00',0)); counts={'small':0,'medium':0,'large':0,'no':0}
  votes=[]
  for i,(sid,ra) in enumerate(ids):
   k=(i*37+j*13)%100; portion='no' if k<12+j%7 else 'small' if k<32 else 'large' if k>=80 else 'medium'; counts[portion]+=1; votes.append((sid,ra,date,'no' if portion=='no' else 'yes',now,None if portion=='no' else portion))
  db.executemany('INSERT INTO votes(student_id,ra,date,vote,created_at,portion) VALUES(?,?,?,?,?,?)',votes)
  served_n=n-counts['no']; produced=round(served_n*.32+2+j%4,3); surplus=round(2+j%4,3); served=round(produced-surplus,3); plate=round(served*.025,3); discarded=round(surplus*.5,3)
  db.execute('INSERT INTO production VALUES(?,?,?,?,?)',(date,produced,served,plate,discarded)); db.execute('INSERT INTO kitchen_daily VALUES(?,?,?,?)',(date,'finished','little',surplus)); names=menu.split('; '); per=round(surplus/len(names),3); item_weights=[{'name':name,'kg':per if i<len(names)-1 else round(surplus-per*(len(names)-1),3)} for i,name in enumerate(names)]; db.execute('INSERT INTO measurements VALUES(?,?,?,?,?,?,?)',(date,produced,surplus,served_n,plate,discarded,json.dumps(item_weights,ensure_ascii=False)))
 next_day=today+datetime.timedelta(days=1)
 while next_day.weekday()>=5: next_day+=datetime.timedelta(days=1)
 tomorrow=next_day.isoformat(); db.execute('INSERT INTO kitchen_requests(date,text,original,created_at) VALUES(?,?,?,?)',(tomorrow,menus[1],menus[1],now))
print(json.dumps({'students':n,'days':days,'votes':n*days}))
