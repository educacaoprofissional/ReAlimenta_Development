# ReAlimenta • Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica: Profa. Me. Mônica de Souza Oliveira do Nascimento • 2026
# Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
import sqlite3,re,pathlib,tempfile,subprocess,json,sys
root=pathlib.Path(__file__).resolve().parents[1]; source=(root/'backend/database.cjs').read_text()
def create(path):
 db=sqlite3.connect(path)
 for sql in re.findall(r'db\.run\(`\s*(CREATE TABLE IF NOT EXISTS.*?)`\)',source,re.S): db.execute(sql)
 db.execute('ALTER TABLE meals ADD COLUMN ingredients TEXT');db.execute("ALTER TABLE votes ADD COLUMN portion TEXT DEFAULT 'medium'")
 for sql in re.findall(r'await run\("(CREATE TABLE IF NOT EXISTS [^"\n]+)"\)',source): db.execute(sql)
 for sql in re.findall(r'await run\(`(.*?)`\)',source,re.S): db.execute(sql)
 db.commit();return db
with tempfile.TemporaryDirectory() as d:
 p=pathlib.Path(d)/'realimenta-demonstracao.db'; demo=create(p); real=create(pathlib.Path(d)/'realimenta.db');real.execute("INSERT INTO students(ra,name,password_hash,created_at) VALUES('REAL','Real','hash','now')");real.commit()
 def generate(**kwargs): return json.loads(subprocess.check_output([sys.executable,str(root/'backend/demo-history.py'),str(p),json.dumps({'hash':'hash',**kwargs})]))
 result=generate(n=350,days=30);assert result['votes']==10500
 for t,n in [('students',350),('votes',10500),('meals',30),('measurements',30),('production',30),('kitchen_requests',31)]:assert demo.execute('SELECT count(*) FROM '+t).fetchone()[0]==n,t
 assert demo.execute('SELECT count(*) FROM (SELECT ra,date,count(*) n FROM votes GROUP BY ra,date HAVING n>1)').fetchone()[0]==0
 for surplus,items in demo.execute('SELECT surplus,items FROM measurements'): assert abs(sum(i['kg'] for i in json.loads(items))-surplus)<1e-8
 assert not demo.execute('SELECT 1 FROM production WHERE served>produced OR plate>served OR discarded>produced-served+1e-8').fetchone()
 generate(n=1000,days=60);assert demo.execute('SELECT count(*) FROM votes').fetchone()[0]==60000
 generate(clear=True); assert demo.execute('SELECT count(*) FROM votes').fetchone()[0]==0; assert real.execute('SELECT ra FROM students').fetchone()==('REAL',)
 print('Histórico: 350×30 e 1000×60, unicidade, pesos, substituição e limpeza isolada OK.')
