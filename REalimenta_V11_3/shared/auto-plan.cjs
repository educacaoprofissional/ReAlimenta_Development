const catalog=require('./alimentos.json');
const {calcular}=require('../backend/nutricao.cjs');
// These are synthetic test fixtures, never operational references.
const fixtures={3:100,1:100,561:80,410:100,488:50,182:80,484:100,478:150,469:40,490:50,540:180};
const normal=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function fixture(name){const n=normal(name);const food=catalog.find(f=>normal(f.name)===n)||catalog.find(f=>n==='feijoada'&&f.id===540||n==='arroz'&&f.id===3||n==='feijao'&&f.id===561||n==='frango'&&f.id===410);return {name:food?.name||name,grams:fixtures[food?.id]??100,...(food?{id:food.id}:{}),synthetic:true};}
function autoPlan(snapshot){const items=snapshot.items.map(i=>Number.isFinite(i.grams)&&i.grams>0?{...i,synthetic:false}:fixture(i.name));let nutrition=null;if(items.length&&items.every(i=>catalog.some(f=>f.id===i.id)))nutrition=calcular(items);return {...snapshot,items,nutrition,synthetic:items.some(i=>i.synthetic)};}
// Optional local model: suggestions only. Never accepts model-produced weights or sources.
async function suggest(text){if(process.env.REALIMENTA_LOCAL_AI!=='1')return null;try{const r=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({model:'qwen2.5:0.5b',stream:false,format:'json',messages:[{role:'system',content:'Identifique os pratos explicitamente mencionados. Retorne JSON {"pratos":["nome"]}. Não acrescente ingredientes, pesos ou valores nutricionais.'},{role:'user',content:String(text).slice(0,500)}]})});if(!r.ok)return null;const d=JSON.parse((await r.json()).message.content);return Array.isArray(d.pratos)?d.pratos.filter(x=>typeof x==='string').map(x=>x.slice(0,100)).slice(0,20):null;}catch{return null;}}
module.exports={autoPlan,suggest};
