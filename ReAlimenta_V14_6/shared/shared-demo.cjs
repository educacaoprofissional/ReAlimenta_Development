/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
function createDemoStore(){let current=null;return {get:()=>current,clear:()=>{current=null},publish:(meal,counts,margin)=>{if(!meal?.items?.length||!meal.items.every(f=>typeof f.name==='string'&&Number.isFinite(f.grams)&&f.grams>0&&f.grams<=10000))throw Error('Cardápio sem parâmetros de teste.');const keys=['small','medium','large','no'];if(!counts||!keys.every(k=>Number.isInteger(counts[k])&&counts[k]>=0&&counts[k]<=1000)||keys.reduce((s,k)=>s+counts[k],0)>1000||keys.reduce((s,k)=>s+counts[k],0)<1||!Number.isFinite(margin)||margin<0||margin>100)throw Error('Cenário inválido.');const c=Object.fromEntries(keys.map(k=>[k,counts[k]]));const equivalent=.75*c.small+c.medium+1.25*c.large;current={counts:c,margin,meal:meal.date+' • '+meal.name,items:meal.items.map(f=>({...f,kg:f.grams*equivalent*(1+margin/100)/1000})),referencePlan:require('./per-capita.cjs').plan(meal.name,c,margin),publishedAt:new Date().toISOString()};return current;}}}
module.exports={createDemoStore};
