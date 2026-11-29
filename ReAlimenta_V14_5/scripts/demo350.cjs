/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
// Banco isolado: não altera os dados da aplicação normal.
process.env.REALIMENTA_DEMO = '350';
const db = require('../backend/database.cjs');
const bcrypt = require('bcryptjs');
const run = (sql,args=[])=>new Promise((ok,no)=>db.run(sql,args,e=>e?no(e):ok()));
const get = (sql,args=[])=>new Promise((ok,no)=>db.get(sql,args,(e,r)=>e?no(e):ok(r)));
async function main(){
 await db.ready;
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
 const now=new Date().toISOString(), hash=await bcrypt.hash('123456',10);
 await run('BEGIN');
 try {
 await run("DELETE FROM votes WHERE date=? AND ra LIKE 'DEMO350-%'",[date]);
 for(let i=1;i<=350;i++){
 const ra='DEMO350-'+String(i).padStart(3,'0');
 await run('INSERT OR IGNORE INTO students(ra,name,password_hash,created_at) VALUES(?,?,?,?)',[ra,'Estudante fictício '+i,hash,now]);
 const student=await get('SELECT id FROM students WHERE ra=?',[ra]);
 const portion=i<=70?'small':i<=230?'medium':i<=300?'large':null;
 await run('INSERT INTO votes(student_id,ra,date,vote,created_at,portion) VALUES(?,?,?,?,?,?)',[student.id,ra,date,portion?'yes':'no',now,portion]);
 }
 await run('COMMIT');
 }catch(e){await run('ROLLBACK');throw e;}
 const counts=await new Promise((ok,no)=>db.all("SELECT vote,portion,COUNT(*) n FROM votes WHERE date=? AND ra LIKE 'DEMO350-%' GROUP BY vote,portion",[date],(e,r)=>e?no(e):ok(r)));
 console.log('SIMULAÇÃO FICTÍCIA — '+date,counts);
 if(counts.reduce((s,r)=>s+r.n,0)!==350)throw Error('Contagem incorreta');
 await new Promise((ok,no)=>db.close(e=>e?no(e):ok()));
 if(!process.argv.includes('--seed-only')){
 const child=require('child_process').spawn(process.execPath,['backend/server.cjs','--web'],{stdio:'inherit',env:process.env});
 child.on('exit',code=>process.exitCode=code??0);
 }
}
main().catch(e=>{console.error(e);process.exit(1)});
