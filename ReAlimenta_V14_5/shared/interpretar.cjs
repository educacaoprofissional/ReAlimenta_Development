/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const foods=require('./alimentos.json');
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const aliases={3:['arroz','arroz branco','arroz cozido','arroz branco cozido'],1:['arroz integral','arroz integral cozido'],561:['feijao','feijao carioca','feijao cozido','feijao carioca cozido'],410:['frango','peito de frango','frango grelhado','peito de frango grelhado'],488:['ovo cozido','ovos cozidos'],182:['banana','banana prata'],484:['omelete de queijo'],478:['agua de coco'],469:['ricota','queijo ricota'],490:['ovo frito','ovos fritos']};
function interpretar(text,refs,recipes){
 const clean=normalize(text).replace(/^(bom dia[!,. ]*|boa tarde[!,. ]*)/,'').replace(/^(hoje\s+)?(vamos\s+(fazer|preparar|servir)|vou\s+(fazer|preparar|servir)|o cardapio (de hoje )?(e|sera))\s+/,'').replace(/[.!?]+$/,'');
 const parts=clean.split(/\s*,\s*|\s+e\s+|\s*;\s*/).filter(Boolean);const missing=[],items=new Map();
 function add(id,grams){items.set(id,(items.get(id)||0)+grams)}
 for(const part of parts){const recipe=recipes.find(r=>normalize(r.name)===part);if(recipe){for(const i of recipe.items)add(i.id,i.grams);continue}const food=foods.find(f=>normalize(f.name)===part||(aliases[f.id]||[]).includes(part));const ref=food&&refs.find(r=>r.food_id===food.id);if(!food||!ref){missing.push(part);continue}add(food.id,ref.grams)}
 return {items:[...items].map(([id,grams])=>({id,grams,name:foods.find(f=>f.id===id).name})),missing};
}
module.exports={interpretar};
