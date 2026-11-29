/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const express = require("express")
const bcrypt = require("bcryptjs")
const db = require("./database.cjs")
const { calcular } = require("./nutricao.cjs")

const app = express()
const path = require("path")
const fs = require("fs")
const webMode = process.argv.includes("--web")
const PORT = Number(process.env.PORT || (webMode ? 5173 : 3001))
const dist = path.resolve(__dirname, "../dist")

app.use(express.json({limit:"8mb"}))
const isolated=process.env.REALIMENTA_ISOLATED==='1';
// Separate process and SQLite file; no fallback to operational routes.
if(!isolated){
 const {fork}=require('node:child_process');const http=require('node:http');
 const child=fork(__filename,[],{env:{...process.env,REALIMENTA_ISOLATED:'1',REALIMENTA_DEMO:'',PORT:'3002'}});
 process.on('exit',()=>child.kill());for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{child.kill();process.exit(0)});
 app.use('/demo-api',(req,res)=>{const payload=JSON.stringify(req.body??{});const headers={'content-type':'application/json','content-length':Buffer.byteLength(payload)};const proxy=http.request({hostname:'127.0.0.1',port:3002,path:'/api'+req.url,method:req.method,headers},r=>{res.status(r.statusCode||502);res.set('Cache-Control','no-store');res.set('Content-Type',r.headers['content-type']||'application/json');r.pipe(res)});proxy.on('error',()=>res.status(503).json({error:'Ambiente demonstrativo indisponível. Atualize em alguns segundos.'}));proxy.end(payload);});
}
app.post('/api/cozinha/login',(req,res)=>{if(req.body.username!=='cozinha'||req.body.password!==(process.env.REALIMENTA_KITCHEN_PASSWORD||'cozinha123'))return res.status(401).json({error:'Credenciais inválidas.'});res.json({success:true});});
app.post('/api/dev/login',(req,res)=>{
 const password=process.env.REALIMENTA_DEV_PASSWORD || 'dev123';
 if(req.body.username!=='dev'||req.body.password!==password)return res.status(401).json({error:'Credenciais inválidas.'});
 res.json({success:true});
});

function todayISO() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date())
}

function nowISO() {
  return new Date().toISOString()
}

app.get("/api/status", (req, res) => {
  res.json({
    ok: true,
    message: "API do ReAlimenta funcionando!",
    database: "SQLite",
  })
})

// Acessos individuais para demonstração; não habilitar em implantação real.
app.post("/api/demo/student", async (req,res) => {
  if (process.env.REALIMENTA_TEST_ACCOUNTS === "0") return res.status(403).json({error:"Geração de acessos fictícios desativada."});
  const {randomBytes} = require("node:crypto");
  try {
    const ra = "TESTE-" + randomBytes(8).toString("hex").toUpperCase();
    const password = randomBytes(6).toString("hex");
    const hash = await bcrypt.hash(password,10);
    await run("INSERT INTO students (ra,name,password_hash,created_at) VALUES (?,?,?,?)",[ra,"Estudante fictício " + ra,hash,nowISO()]);
    res.status(201).json({ra,password});
  } catch(err) {console.error(err);res.status(500).json({error:"Não foi possível gerar um aluno fictício. Tente novamente."});}
});

app.post("/api/register", async (req, res) => {
  const ra = String(req.body.ra || "").trim()
  const name = String(req.body.name || "").trim()
  const password = String(req.body.password || "")

  if (!ra || !name || !password) {
    return res.status(400).json({
      success: false,
      error: "Preencha RA, nome e senha.",
    })
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      error: "A senha deve ter pelo menos 6 caracteres.",
    })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)

    db.run(
      `INSERT INTO students (ra, name, password_hash, created_at)
       VALUES (?, ?, ?, ?)`,
      [ra, name, passwordHash, nowISO()],
      function (err) {
        if (err) {
          if (err.message.includes("UNIQUE")) {
            return res.status(409).json({
              success: false,
              error: "Este RA já possui cadastro.",
            })
          }

          console.error(err)
          return res.status(500).json({
            success: false,
            error: "Não foi possível criar o cadastro.",
          })
        }

        res.status(201).json({
          success: true,
          ra,
          student: {
            id: this.lastID,
            ra,
            name,
          },
        })
      },
    )
  } catch (err) {
    console.error(err)
    res.status(500).json({
      success: false,
      error: "Erro interno ao criar o cadastro.",
    })
  }
})

app.post("/api/login", (req, res) => {
  const ra = String(req.body.ra || "").trim()
  const password = String(req.body.password || "")

  if (!ra || !password) {
    return res.status(400).json({
      success: false,
      error: "Informe RA e senha.",
    })
  }

  db.get(
    "SELECT * FROM students WHERE ra = ?",
    [ra],
    async (err, student) => {
      if (err) {
        console.error(err)
        return res.status(500).json({
          success: false,
          error: "Erro ao consultar o banco.",
        })
      }

      if (!student) {
        return res.status(401).json({
          success: false,
          error: "RA ou senha incorretos.",
        })
      }

      const correct = await bcrypt.compare(password, student.password_hash)

      if (!correct) {
        return res.status(401).json({
          success: false,
          error: "RA ou senha incorretos.",
        })
      }

      res.json({
        success: true,
        ra: student.ra,
        student: {
          id: student.id,
          ra: student.ra,
          name: student.name,
        },
      })
    },
  )
})

app.post("/api/admin/login", (req, res) => {
  const username = String(req.body.username || "").trim()
  const password = String(req.body.password || "")

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      error: "Informe usuário e senha.",
    })
  }

  db.get(
    "SELECT * FROM admins WHERE username = ?",
    [username],
    async (err, admin) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ error: "Erro ao consultar o banco." })
      }

      if (!admin) {
        return res.status(401).json({ error: "Usuário ou senha incorretos." })
      }

      const correct = await bcrypt.compare(password, admin.password_hash)
      if (!correct) {
        return res.status(401).json({ error: "Usuário ou senha incorretos." })
      }

      res.json({
        success: true,
        admin: {
          id: admin.id,
          username: admin.username,
          name: admin.name,
        },
      })
    },
  )
})

app.get("/api/meals/today", (req, res) => {
  db.get(
    "SELECT * FROM meals WHERE date = ? LIMIT 1",
    [todayISO()],
    (err, meal) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ error: "Erro ao buscar o cardápio." })
      }
      res.json(meal || null)
    },
  )
})

app.get("/api/meals", (req, res) => {
  db.all(
    "SELECT * FROM meals ORDER BY date DESC, id DESC",
    [],
    (err, rows) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ error: "Erro ao buscar cardápios." })
      }
      res.json(rows)
    },
  )
})

app.post("/api/meals", adminCheck, (req, res) => {
  const { date, name, description, icon, ingredients } = req.body
  let protein, carbohydrates, calories
  try {
    ({protein, carbohydrates, calories} = calcular(ingredients))
  } catch (err) { return res.status(400).json({error: err.message}) }

  if (!date || !String(name || "").trim()) {
    return res.status(400).json({ error: "Data e nome da refeição são obrigatórios." })
  }

  const createdAt = nowISO()

  db.run(
    `INSERT INTO meals
      (date, name, description, protein, carbohydrates, calories, icon, created_at, ingredients)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       name = excluded.name,
       description = excluded.description,
       protein = excluded.protein,
       carbohydrates = excluded.carbohydrates,
       calories = excluded.calories,
       icon = excluded.icon,
       ingredients = excluded.ingredients,
       updated_at = ?`,
    [
      date,
      String(name).trim(),
      description || null,
      Number(protein) || 0,
      Number(carbohydrates) || 0,
      Number(calories) || 0,
      icon || "🍽️",
      createdAt,
      JSON.stringify(ingredients),
      createdAt,
    ],
    function (err) {
      if (err) {
        if(err.message.includes("Cardápio com votos")) return res.status(409).json({error:"Cardápio com votos ou preparo iniciado não pode ser alterado."});
        console.error(err)
        return res.status(500).json({ error: "Não foi possível salvar o cardápio." })
      }
      res.json({ success: true, message: "Cardápio salvo com sucesso." })
    },
  )
})

app.put("/api/meals/:id", adminCheck, (req, res) => {
  const id = Number(req.params.id)
  const { date, name, description, icon, ingredients } = req.body
  let protein, carbohydrates, calories
  try {
    ({protein, carbohydrates, calories} = calcular(ingredients))
  } catch (err) { return res.status(400).json({error: err.message}) }

  if (!id || !date || !String(name || "").trim()) {
    return res.status(400).json({ error: "Dados do cardápio inválidos." })
  }

  db.run(
    `UPDATE meals SET
      date = ?, name = ?, description = ?, protein = ?, carbohydrates = ?,
      calories = ?, icon = ?, ingredients = ?, updated_at = ?
     WHERE id = ?`,
    [
      date,
      String(name).trim(),
      description || null,
      Number(protein) || 0,
      Number(carbohydrates) || 0,
      Number(calories) || 0,
      icon || "🍽️",
      JSON.stringify(ingredients),
      nowISO(),
      id,
    ],
    function (err) {
      if (err) {
        if(err.message.includes("Cardápio com votos")) return res.status(409).json({error:"Cardápio com votos ou preparo iniciado não pode ser alterado."});
        if (err.message.includes("UNIQUE")) {
          return res.status(409).json({ error: "Já existe um cardápio nessa data." })
        }
        console.error(err)
        return res.status(500).json({ error: "Não foi possível atualizar o cardápio." })
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Cardápio não encontrado." })
      }

      res.json({ success: true, message: "Cardápio atualizado com sucesso." })
    },
  )
})

app.delete("/api/meals/:id", adminCheck, (req, res) => {
  const id = Number(req.params.id)
  db.run("DELETE FROM meals WHERE id = ?", [id], function (err) {
    if (err) {
      console.error(err)
      return res.status(err.message.includes("Cardápio com votos")?409:500).json({ error: err.message.includes("Cardápio com votos")?"Cardápio com votos ou preparo iniciado não pode ser excluído.":"Não foi possível excluir o cardápio." })
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Cardápio não encontrado." })
    }
    res.json({ success: true, message: "Cardápio excluído com sucesso." })
  })
})

app.get("/api/votes/today", (req, res) => {
  db.all(
    "SELECT ra, vote FROM votes WHERE date = ?",
    [todayISO()],
    (err, rows) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ error: "Erro ao buscar os votos." })
      }
      const result = {}
      rows.forEach((row) => {
        result[row.ra] = row.vote
      })
      res.json(result)
    },
  )
})

app.post("/api/votar", async (req, res) => {
  const portion = req.body.vote === 'yes' ? (req.body.portion || 'medium') : null;
  if (portion && !['small','medium','large'].includes(portion)) return res.status(400).json({error:'Porção inválida.'});
  try {
    const meal = await get('SELECT id FROM meals WHERE date=?',[todayISO()]);
    const config = await get('SELECT cutoff FROM planning WHERE date=?',[todayISO()]);
    const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    if (!meal || clock >= (config?.cutoff || '23:59')) return res.status(400).json({error:'Confirmações encerradas ou cardápio indisponível. A merenda continua disponível conforme as regras da escola.'});
  } catch(e) {return res.status(500).json({error:'Erro ao verificar horário.'});}
  const ra = String(req.body.ra || "").trim()
  const vote = req.body.vote

  if (!ra) {
    return res.status(400).json({ error: "RA não informado." })
  }
  if (vote !== "yes" && vote !== "no") {
    return res.status(400).json({ error: "Voto inválido." })
  }

  db.get("SELECT id FROM students WHERE ra = ?", [ra], (err, student) => {
    if (err) {
      console.error(err)
      return res.status(500).json({ error: "Erro ao validar o aluno." })
    }
    if (!student) {
      return res.status(401).json({ error: "Aluno não autenticado." })
    }

    db.run(
      `INSERT INTO votes (student_id, ra, date, vote, created_at, portion)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [student.id, ra, todayISO(), vote, nowISO(), portion],
      function (voteErr) {
        if (voteErr) {
          if (voteErr.message.includes("UNIQUE")) {
            return res.status(409).json({ error: "Este RA já votou hoje." })
          }
          console.error(voteErr)
          return res.status(500).json({ error: "Não foi possível registrar o voto." })
        }

        res.status(201).json({ success: true, message: "Voto registrado com sucesso." })
      },
    )
  })
})

const foods = require('../shared/alimentos.json');
const {calcularPlano}=require('./planejamento.cjs');
const get=(sql,args=[])=>new Promise((ok,no)=>db.get(sql,args,(e,r)=>e?no(e):ok(r)));
const all=(sql,args=[])=>new Promise((ok,no)=>db.all(sql,args,(e,r)=>e?no(e):ok(r)));
const run=(sql,args=[])=>new Promise((ok,no)=>db.run(sql,args,e=>e?no(e):ok()));
const validDate=d=>typeof d==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
// Read-only snapshot of published menus; never copies student records or votes.
app.post('/api/dev/cardapios',async(req,res)=>{
 if(req.body.username!=='dev'||req.body.password!==(process.env.REALIMENTA_DEV_PASSWORD||'dev123'))return res.status(401).json({error:'Credenciais inválidas.'});
 try{const rows=await all('SELECT id,date,name FROM meals ORDER BY date DESC,id DESC');res.json(rows);}catch(e){res.status(500).json({error:'Falha ao consultar cardápios.'});}
});
app.post('/api/dev/cardapios/:id',async(req,res)=>{
 if(req.body.username!=='dev'||req.body.password!==(process.env.REALIMENTA_DEV_PASSWORD||'dev123'))return res.status(401).json({error:'Credenciais inválidas.'});
 try{const meal=await get('SELECT * FROM meals WHERE id=?',[req.params.id]);if(!meal)return res.status(404).json({error:'Cardápio não publicado.'});const {refs,recipes}=await assistantData();const yields=await all('SELECT * FROM kitchen_yields');const config=await get('SELECT margin FROM planning WHERE date=?',[meal.date]);const snapshot=require('../shared/lab-cardapio.cjs').snapshot(meal,refs,recipes,yields,config?.margin??0);res.json({...require('../shared/auto-plan.cjs').autoPlan(snapshot),referencePlan:await referenceWithEvidence(meal.name,{},0)});}catch(e){res.status(500).json({error:'Falha ao copiar cardápio.'});}
});
// Shared demonstration only: in-memory, never writes operational tables.
const sharedDemo=require('../shared/shared-demo.cjs').createDemoStore();
const devAllowed=b=>b.username==='dev'&&b.password===(process.env.REALIMENTA_DEV_PASSWORD||'dev123');
app.post('/api/dev/simulacao/publicar',async(req,res)=>{
 if(!devAllowed(req.body))return res.status(401).json({error:'Credenciais inválidas.'});
 try{const meal=await get('SELECT * FROM meals WHERE id=?',[req.body.menuId]);if(!meal)return res.status(404).json({error:'Cardápio não publicado.'});const {refs,recipes}=await assistantData();const yields=await all('SELECT * FROM kitchen_yields');const snapshot=require('../shared/lab-cardapio.cjs').snapshot(meal,refs,recipes,yields,0);const plan=require('../shared/auto-plan.cjs').autoPlan(snapshot);const published=sharedDemo.publish(plan,req.body.counts,req.body.margin);published.referencePlan=await referenceWithEvidence(meal.name,req.body.counts,req.body.margin);res.json(published);}catch(e){res.status(400).json({error:e.message||'Não foi possível enviar.'});}
});
app.post('/api/dev/simulacao/limpar',(req,res)=>{if(!devAllowed(req.body))return res.status(401).json({error:'Credenciais inválidas.'});sharedDemo.clear();res.json({success:true});});
app.post('/api/cozinha/simulacao',(req,res)=>{if(req.body.username!=='cozinha'||req.body.password!==(process.env.REALIMENTA_KITCHEN_PASSWORD||'cozinha123'))return res.status(401).json({error:'Credenciais inválidas.'});res.set('Cache-Control','no-store');res.json({preview:sharedDemo.get()});});
app.post('/api/dev/historico',async(req,res)=>{
 if(!isolated||!devAllowed(req.body))return res.status(403).json({error:'Apenas no ambiente demonstrativo.'});
 const {n,days,clear,menu}=req.body;if(!clear&&(![50,100,200,350,500,1000].includes(n)||![1,5,20,30,60].includes(days)))return res.status(400).json({error:'Cenário inválido.'});
 try{const hash=await bcrypt.hash('123456',10);const {execFile}=require('node:child_process');const output=await new Promise((ok,no)=>execFile('python3',[path.join(__dirname,'demo-history.py'),path.join(__dirname,'realimenta-demonstracao.db'),JSON.stringify({n,days,clear,menu:typeof menu==='string'?menu.slice(0,500):'',hash})],{timeout:60000},(e,stdout)=>e?no(e):ok(stdout)));res.json(JSON.parse(output));}catch(e){console.error(e);res.status(500).json({error:'Falha ao gerar histórico demonstrativo.'});}
});
app.get('/api/medicoes',async(req,res)=>{try{res.json((await all('SELECT * FROM measurements ORDER BY date DESC')).map(r=>({...r,items:JSON.parse(r.items)})));}catch(e){res.status(500).json({error:'Falha ao consultar medições.'});}});
app.put('/api/medicoes/:date',async(req,res)=>{try{
 if(req.body.username!=='cozinha'||req.body.password!==(process.env.REALIMENTA_KITCHEN_PASSWORD||'cozinha123'))return res.status(401).json({error:'Credenciais da cozinha inválidas.'});
 const {produced,surplus,meals,plate,discarded,items}=req.body;const date=req.params.date;const valid=n=>n===null||(typeof n==='number'&&Number.isFinite(n)&&n>=0);if(date!==todayISO()||![produced,surplus,meals,plate,discarded].every(valid)||(meals!==null&&!Number.isInteger(meals))||!Array.isArray(items)||items.length>30||items.some(i=>typeof i.name!=='string'||i.name.length>150||!valid(i.kg)||i.kg===null)|| (items.length&& (surplus===null||Math.abs(items.reduce((a,i)=>a+i.kg,0)-surplus)>0.00001))||(produced!==null&&surplus!==null&&surplus>produced)||(produced!==null&&surplus!==null&&plate!==null&&plate>produced-surplus)||(discarded!==null&&(surplus===null||discarded>surplus)))return res.status(400).json({error:'Confira os pesos e a data. Sobras não podem superar a produção; descarte não pode superar a sobra.'});
 if(!await get('SELECT id FROM meals WHERE date=?',[date]))return res.status(409).json({error:'Sem cardápio publicado.'});
 await run('INSERT INTO measurements VALUES(?,?,?,?,?,?,?) ON CONFLICT(date) DO UPDATE SET produced=excluded.produced,surplus=excluded.surplus,meals=excluded.meals,plate=excluded.plate,discarded=excluded.discarded,items=excluded.items',[date,produced,surplus,meals,plate,discarded,JSON.stringify(items)]);res.json({success:true});
 }catch(e){res.status(500).json({error:'Falha ao salvar medição.'});}});
app.get('/api/planejamento/:date',async(req,res)=>{
 try {const date=req.params.date; if(!validDate(date)) return res.status(400).json({error:'Data inválida'});
 const meal=await get('SELECT * FROM meals WHERE date=?',[date]);
 const rows=await all('SELECT vote, portion, COUNT(*) AS n FROM votes WHERE date=? GROUP BY vote, portion',[date]);
 const counts={small:0,medium:0,large:0,no:0}; for(const r of rows) counts[r.vote==='no'?'no':(['small','medium','large'].includes(r.portion)?r.portion:'medium')]+=r.n;
 const config=await get('SELECT * FROM planning WHERE date=?',[date])||{cutoff:'23:59',margin:0};
 let ingredients=JSON.parse(meal?.ingredients||'[]');if(meal&&!ingredients.length){const {refs,recipes}=await assistantData();const result=interpretar(meal.name,refs,recipes);if(!result.missing.length)ingredients=result.items;}
 const items=ingredients.map(i=>({...i,name:foods.find(f=>f.id===i.id)?.name||'Alimento'}));
 res.json({meal:meal?.name||null,counts,config,referencePlan:meal?await referenceWithEvidence(meal.name,counts,config.margin):null,items:calcularPlano(items,counts,config.margin),production:await get('SELECT * FROM production WHERE date=?',[date])||null});
 }catch(e){res.status(500).json({error:'Erro ao consultar planejamento.'});}
});
// As novas gravações exigem credenciais do administrador (protótipo local).
async function adminCheck(req,res,next){try{const a=await get('SELECT password_hash FROM admins WHERE username=?',[String(req.body.username||'')]);if(!a||!await bcrypt.compare(String(req.body.password||''),a.password_hash))return res.status(401).json({error:'Credenciais administrativas inválidas.'});next();}catch(e){res.status(500).json({error:'Falha na autenticação.'});}}
app.put('/api/planejamento/:date',adminCheck,async(req,res)=>{try{const {cutoff,margin}=req.body;const date=req.params.date;if(!validDate(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(cutoff)||typeof margin!=='number'||!Number.isFinite(margin)||margin<0||margin>100)return res.status(400).json({error:'Horário ou margem inválida.'});await run('INSERT INTO planning VALUES(?,?,?) ON CONFLICT(date) DO UPDATE SET cutoff=excluded.cutoff,margin=excluded.margin',[date,cutoff,margin]);res.json({success:true});}catch(e){res.status(500).json({error:'Erro ao salvar configuração.'});}});
app.put('/api/producao/:date',adminCheck,async(req,res)=>{try{const {produced,served,plate,discarded}=req.body;const date=req.params.date;if(!validDate(date)||![produced,served,plate,discarded].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0)||served>produced||plate>served||discarded>produced-served+1e-8)return res.status(400).json({error:'Confira os pesos: servido ≤ produzido; restos ≤ servido; descarte ≤ sobra.'});await run('INSERT INTO production VALUES(?,?,?,?,?) ON CONFLICT(date) DO UPDATE SET produced=excluded.produced,served=excluded.served,plate=excluded.plate,discarded=excluded.discarded',[date,produced,served,plate,discarded]);res.json({success:true});}catch(e){res.status(500).json({error:'Erro ao salvar produção.'});}});
app.get('/api/producao',async(req,res)=>{try{res.json(await all('SELECT * FROM production ORDER BY date DESC'));}catch(e){res.status(500).json({error:'Erro ao buscar histórico.'});}});
// Painel da cozinha: dados agregados, sem nomes ou RAs. Protótipo em porta privada.
app.get('/api/cozinha/config',async(req,res)=>{try{res.json(await all('SELECT * FROM kitchen_yields'));}catch(e){res.status(500).json({error:'Falha ao consultar rendimentos.'});}});
app.put('/api/cozinha/config',adminCheck,async(req,res)=>{try{const {foodId,factor}=req.body;if(!foods.some(f=>f.id===foodId)||!(factor===null||(typeof factor==='number'&&Number.isFinite(factor)&&factor>=0.01&&factor<=100)))return res.status(400).json({error:'Rendimento inválido.'});if(factor===null)await run('DELETE FROM kitchen_yields WHERE food_id=?',[foodId]);else await run('INSERT INTO kitchen_yields VALUES(?,?) ON CONFLICT(food_id) DO UPDATE SET factor=excluded.factor',[foodId,factor]);res.json({success:true});}catch(e){res.status(500).json({error:'Falha ao salvar rendimento.'});}});
app.get('/api/cozinha/hoje',async(req,res)=>{try{const date=todayISO();res.json({date, demo:isolated||process.env.REALIMENTA_DEMO==='350',clock:new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()),record:await get('SELECT * FROM kitchen_daily WHERE date=?',[date])||{status:'pending',leftovers:null,kg:null},yields:await all('SELECT * FROM kitchen_yields')});}catch(e){res.status(500).json({error:'Falha ao consultar cozinha.'});}});
app.put('/api/cozinha/hoje',async(req,res)=>{try{const date=todayISO();if(req.body.date!==date)return res.status(409).json({error:'A data mudou. Atualize a tela.'});const {status,leftovers,kg}=req.body; if(status!==undefined){if(!['started','finished'].includes(status))return res.status(400).json({error:'Etapa inválida.'});const prev=await get('SELECT status FROM kitchen_daily WHERE date=?',[date]);if(status==='finished'&&prev?.status!=='started'&&prev?.status!=='finished')return res.status(409).json({error:'Inicie o preparo primeiro.'});if(status==='started'&&prev?.status==='finished')return res.status(409).json({error:'Preparo já finalizado.'});await run('INSERT INTO kitchen_daily(date,status) VALUES(?,?) ON CONFLICT(date) DO UPDATE SET status=excluded.status',[date,status]);}else{if(!['none','little','much'].includes(leftovers)||!(kg===null||(typeof kg==='number'&&Number.isFinite(kg)&&kg>=0))||(leftovers==='none'&&kg!==0)||(leftovers!=='none'&&kg===0))return res.status(400).json({error:'Registro de sobra inválido.'});await run('INSERT INTO kitchen_daily(date,leftovers,kg) VALUES(?,?,?) ON CONFLICT(date) DO UPDATE SET leftovers=excluded.leftovers,kg=excluded.kg',[date,leftovers,kg]);}res.json({success:true});}catch(e){res.status(500).json({error:'Falha ao salvar registro.'});}});
app.get('/api/cozinha/historico',async(req,res)=>{try{res.json(await all('SELECT * FROM kitchen_daily ORDER BY date DESC'));}catch(e){res.status(500).json({error:'Falha ao consultar histórico.'});}});
// Assistente de linguagem por regras. Rascunhos não publicam cardápios.
const {interpretar}=require('../shared/interpretar.cjs');
async function assistantData(){return {refs:await all('SELECT * FROM assistant_refs'),recipes:(await all('SELECT * FROM assistant_recipes')).map(r=>({...r,items:JSON.parse(r.items)}))}}
app.get('/api/assistente/catalogo',async(req,res)=>{res.json(await assistantData())});
app.put('/api/assistente/referencia',adminCheck,async(req,res)=>{const {id,grams,source}=req.body;if(!foods.some(f=>f.id===id)||!Number.isFinite(grams)||grams<=0||grams>10000||!String(source||'').trim())return res.status(400).json({error:'Informe porção e fonte.'});await run('INSERT INTO assistant_refs VALUES(?,?,?) ON CONFLICT(food_id) DO UPDATE SET grams=excluded.grams,source=excluded.source',[id,grams,String(source).trim()]);res.json({success:true})});
app.put('/api/assistente/receita',adminCheck,async(req,res)=>{const {name,items,source}=req.body;try{calcular(items)}catch(e){return res.status(400).json({error:e.message})}if(!String(name||'').trim()||!String(source||'').trim())return res.status(400).json({error:'Informe nome e fonte da ficha.'});await run('INSERT INTO assistant_recipes VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET items=excluded.items,source=excluded.source',[String(name).trim(),JSON.stringify(items),String(source).trim()]);res.json({success:true})});
app.post('/api/assistente/interpretar',async(req,res)=>{const text=req.body.text;if(typeof text!=='string'||!text.trim()||text.length>500)return res.status(400).json({error:'Informe o cardápio em até 500 caracteres.'});const {refs,recipes}=await assistantData();res.json(interpretar(text,refs,recipes))});
app.post('/api/assistente/ia',async(req,res)=>{const text=req.body.text;if(typeof text!=='string'||!text.trim()||text.length>500)return res.status(400).json({error:'Cardápio inválido.'});const pratos=await require('../shared/auto-plan.cjs').suggest(text);res.json({pratos,mode:pratos?'local':'indisponível'});});
const foodRefs=require('../shared/per-capita.cjs');
app.get('/api/cardapio/catalogo',(req,res)=>res.json({foods:foodRefs.catalog,source:foodRefs.source}));
app.get('/api/cardapio/anteriores',async(req,res)=>{try{res.json(await all('SELECT date,name FROM meals WHERE date < ? ORDER BY date DESC LIMIT 15',[todayISO()]));}catch{res.status(500).json({error:'Histórico indisponível.'});}});
app.post('/api/cardapio/separar',(req,res)=>{const t=req.body.text;if(typeof t!=='string'||t.length>500)return res.status(400).json({error:'Cardápio inválido.'});res.json(foodRefs.split(t).map(text=>({text,key:foodRefs.match(text)?.key||''})));});
app.post('/api/assistente/rascunho',async(req,res)=>{let text=req.body.text;try{if(req.body.foods!==undefined)text=foodRefs.serialize(req.body.foods);}catch(e){return res.status(400).json({error:e.message});}if(typeof text!=='string'||!text.trim()||text.length>500)return res.status(400).json({error:'Cardápio inválido.'});await run("INSERT INTO kitchen_requests(date,text,original,created_at) SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM kitchen_requests WHERE date=? AND original=? AND status='pending')",[todayISO(),text.trim(),text.trim(),nowISO(),todayISO(),text.trim()]);res.json({success:true})});
app.get('/api/assistente/rascunho',async(req,res)=>{res.json(await all('SELECT id,date,original,status,note FROM kitchen_requests WHERE date=? ORDER BY id DESC',[todayISO()]))});
app.post('/api/assistente/pedidos',adminCheck,async(req,res)=>{const {refs,recipes}=await assistantData();const rows=await all('SELECT id,date,text,original,status,note,created_at FROM kitchen_requests ORDER BY id DESC');res.json(rows.map(r=>({...r,...interpretar(r.text,refs,recipes),referencePlan:foodRefs.plan(r.text,{})})))});
app.put('/api/assistente/pedidos/:id',adminCheck,async(req,res)=>{const id=Number(req.params.id),{action,text,note,replace}=req.body;const d=await get('SELECT * FROM kitchen_requests WHERE id=?',[id]);if(!d||d.status!=='pending')return res.status(409).json({error:'Pedido já processado ou inexistente.'});if(action==='reject'){if(!String(note||'').trim())return res.status(400).json({error:'Informe o motivo para a cozinha.'});await run("UPDATE kitchen_requests SET status='rejected',note=?,resolved_at=? WHERE id=? AND status='pending'",[String(note).slice(0,500),nowISO(),id]);return res.json({success:true})}if(typeof text!=='string'||!text.trim()||text.length>500)return res.status(400).json({error:'Informe o cardápio revisado.'});if(action==='review'){await run("UPDATE kitchen_requests SET text=? WHERE id=? AND status='pending'",[text.trim(),id]);return res.json({success:true})}if(action!=='approve')return res.status(400).json({error:'Ação inválida.'});const {refs,recipes}=await assistantData();const result=interpretar(text,refs,recipes);let totals={protein:0,carbohydrates:0,calories:0};if(result.missing.length)result.items=[];if(result.items.length){try{totals=calcular(result.items)}catch(e){return res.status(400).json({error:e.message})}}if(await get('SELECT id FROM meals WHERE date=?',[d.date])&&!replace)return res.status(409).json({error:'Já existe cardápio nesta data. Marque a confirmação de substituição.'});try{await run("UPDATE kitchen_requests SET status='approved',text=?,note=?,resolved_at=?,ingredients=?,protein=?,carbohydrates=?,calories=? WHERE id=? AND status='pending'",[text.trim(),result.items.map(i=>i.name).join(', '),nowISO(),JSON.stringify(result.items),totals.protein,totals.carbohydrates,totals.calories,id]);res.json({success:true})}catch(e){res.status(409).json({error:e.message.includes('votos')?'Já existem votos nesta data. Não é possível substituir o cardápio.':e.message.includes('Preparo')?'Preparo já iniciado.':'Não foi possível publicar.'})}});

// V13: persistent documentary retrieval. Uploaded evidence never changes numeric references automatically.
const rag=require('./rag.cjs');
async function ragInit(){await run('CREATE TABLE IF NOT EXISTS rag_documents(hash TEXT PRIMARY KEY,title TEXT NOT NULL,source TEXT NOT NULL,parts TEXT NOT NULL,created_at TEXT NOT NULL)');}
async function ragDocs(){await ragInit();return (await all('SELECT * FROM rag_documents')).map(d=>({...d,parts:JSON.parse(d.parts)}));}
async function referenceWithEvidence(name,counts,margin){const plan=foodRefs.plan(name,counts,margin);const queries=[name,...plan.rows.filter(r=>r.readyGrams===null).map(r=>r.name+' rendimento cocção peso preparado'),...plan.missing.map(n=>n+' ficha técnica rendimento')];const hits=(await Promise.all(queries.map(ragEvidence))).flat();plan.evidence=[...new Map(hits.map(h=>[h.hash+':'+h.page+':'+h.text,h])).values()].slice(0,15).map(({document,page,source,text})=>({document,page,source,text}));return plan;}
async function ragEvidence(text){return rag.retrieve(text,await ragDocs());}
app.post('/api/rag/list',adminCheck,async(req,res)=>{res.json((await ragDocs()).map(({parts,...d})=>({...d,chunks:parts.length})));});
app.post('/api/rag/upload',adminCheck,async(req,res)=>{try{const {name,source,base64}=req.body;if(typeof name!=='string'||!name.trim()||name.length>200||typeof source!=='string'||!source.trim()||source.length>1000)return res.status(400).json({error:'Informe nome e origem do documento.'});const d=await rag.extract(name,base64);await ragInit();if(await get('SELECT hash FROM rag_documents WHERE hash=?',[d.hash]))return res.status(409).json({error:'Documento já indexado.'});if((await get('SELECT COUNT(*) AS n FROM rag_documents')).n>=100)return res.status(400).json({error:'Limite de 100 documentos.'});await run('INSERT INTO rag_documents VALUES(?,?,?,?,?)',[d.hash,name,source.trim(),JSON.stringify(d.parts),nowISO()]);res.json({success:true,chunks:d.parts.length});}catch(e){res.status(400).json({error:e.message.slice(0,250)});}});
app.post('/api/rag/delete',adminCheck,async(req,res)=>{await ragInit();await run('DELETE FROM rag_documents WHERE hash=?',[String(req.body.hash||'')]);res.json({success:true});});
app.post('/api/rag/query',adminCheck,async(req,res)=>{const q=req.body.query;if(typeof q!=='string'||!q.trim()||q.length>500)return res.status(400).json({error:'Consulta inválida.'});const evidence=await ragEvidence(q);res.json({evidence,...await rag.answer(q,evidence)});});
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Rota da API não encontrada. Abra a página inicial do ReAlimenta." })
})
if (webMode) {
  if (!fs.existsSync(path.join(dist, "index.html"))) {
    console.error("Execute npm start para preparar a interface.")
    process.exit(1)
  }
  app.use(express.static(dist))
  app.get("/", (req, res) => res.sendFile(path.join(dist, "index.html")))
} else {
  app.get("/", (req, res) => res.type("html").send('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>ReAlimenta - API</title><h1>API ReAlimenta funcionando</h1><p>Esta é a API interna. Para abrir o sistema, execute npm start (encerre este servidor primeiro) e abra a porta 5173 no Codespaces.</p></html>'))
}
app.use((req, res) => res.status(404).type("html").send('<h1>Página não encontrada</h1><p><a href="/">Voltar ao ReAlimenta</a></p>'))

db.ready.then(() => app.listen(PORT, webMode ? "0.0.0.0" : "127.0.0.1", () => {
  console.log("================================")
  console.log(" ReAlimenta API + SQLite")
  console.log("================================")
  console.log(`Abra a porta ${PORT} no navegador do Codespaces. ${webMode ? "Sistema completo" : "API interna"}`)
  console.log("Aluno demo: RA 123456 / senha 123456")
  console.log("Admin demo: admin / admin123")
})).catch((err) => { console.error(err); process.exit(1) })
