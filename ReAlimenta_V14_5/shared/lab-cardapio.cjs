/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const {interpretar}=require('./interpretar.cjs');
const foods=require('./alimentos.json');
function snapshot(meal,refs,recipes,yields,margin){
 let items=JSON.parse(meal.ingredients||'[]');let missing=[];
 if(!items.length){const r=interpretar(meal.name,refs,recipes);items=r.items;missing=r.missing;}
 const mapped=items.map(i=>({id:i.id,name:foods.find(f=>f.id===i.id)?.name||i.name||'Alimento',grams:i.grams,yieldFactor:yields.find(y=>y.food_id===i.id)?.factor}));
 return {date:meal.date,name:meal.name,items:missing.length?[...mapped,...missing.map(name=>({name,grams:0}))]:mapped,missing,margin};
}
module.exports={snapshot};
