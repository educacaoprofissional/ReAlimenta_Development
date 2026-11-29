# ReAlimenta • Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica: Profa. Me. Mônica de Souza Oliveira do Nascimento • 2026
# Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
# Testa a migração e o gatilho SQL reais, sem dependências npm.
import sqlite3,re,pathlib
s=(pathlib.Path(__file__).resolve().parents[1]/'backend/database.cjs').read_text(); db=sqlite3.connect(':memory:')
for sql in re.findall(r'db\.run\(`\s*(CREATE TABLE IF NOT EXISTS.*?)`\)',s,re.S): db.execute(sql)
db.execute('ALTER TABLE meals ADD COLUMN ingredients TEXT')
for sql in re.findall(r'await run\("(CREATE TABLE IF NOT EXISTS [^"\n]+)"\)',s): db.execute(sql)
for sql in re.findall(r'await run\(`(.*?)`\)',s,re.S): db.execute(sql)
db.execute("INSERT INTO kitchen_requests(date,text,original,created_at) VALUES('2026-11-28','feijoada','feijoada','now')")
assert db.execute('SELECT count(*) FROM meals').fetchone()[0]==0
db.execute("UPDATE kitchen_requests SET status='approved',resolved_at='now',ingredients='[]',protein=0,carbohydrates=0,calories=0 WHERE id=1")
assert db.execute('SELECT name FROM meals').fetchone()[0]=='feijoada'
db.execute("INSERT INTO votes(student_id,ra,date,vote,created_at) VALUES(1,'test','2026-11-28','yes','now')")
db.execute("INSERT INTO kitchen_requests(date,text,original,created_at) VALUES('2026-11-28','arroz','arroz','now')")
try: db.execute("UPDATE kitchen_requests SET status='approved' WHERE id=2")
except sqlite3.IntegrityError: pass
else: raise AssertionError('Alteração com votos permitida')
assert db.execute('SELECT status FROM kitchen_requests WHERE id=2').fetchone()[0]=='pending'
assert db.execute('SELECT name FROM meals').fetchone()[0]=='feijoada'
print('SQL: pedido não publica; aprovação publica; votos bloqueiam substituição.')
