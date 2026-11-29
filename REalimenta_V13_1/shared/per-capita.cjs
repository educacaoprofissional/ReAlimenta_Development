// SEDUC-SP / DAESC, tabela per capitas, EM/EJA, p. 1, arquivo publicado em 2026/01.
const source='https://midiasstoragesec.blob.core.windows.net/001/2026/01/2-per-capita-secos_tupa.pdf';
const entries=[
 ['Arroz polido',63,140,['arroz','arroz branco','arroz cozido','arroz branco cozido','arroz polido','arroz branco tipo 1, cozido'],3],
 ['Arroz integral',63,110,['arroz integral','arroz integral cozido'],1],
 ['Macarrão simples',70,175,['macarrao','macarrao cozido','macarrao simples'],null],
 ['Feijão carioca (grãos)',32,77,['feijao carioca','feijao carioca cozido'],561],
 ['Feijão preto',32,64,['feijao preto','feijao preto cozido'],null],
 ['Lentilha com caldo',25,112.5,['lentilha','lentilha com caldo'],null],
 ['Carne bovina moída IQF',63,55,['carne bovina moida iqf'],null],
 ['Carne bovina em cubos IQF',63,50,['carne bovina em cubos iqf'],null],
 ['Carne bovina em iscas IQF',63,45,['carne bovina em iscas iqf'],null],
 ['Filé de sassami / peito em cubos',63,null,['sassami','file de sassami','peito em cubos','peito de frango em cubos','frango em cubos'],null],
 ['Carne suína em iscas IQF',63,null,['carne suina em iscas iqf'],null],
 ['Carne suína em cubos IQF',63,null,['carne suina em cubos iqf'],null]
];
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
function identify(text){const clean=norm(text).replace(/^(bom dia[!,. ]*|boa tarde[!,. ]*)/,'').replace(/^(hoje\s+)?(vamos\s+(fazer|preparar|servir)|vou\s+(fazer|preparar|servir)|o cardapio (de hoje )?(e|sera))\s+/,'').replace(/[.!?]+$/,'');const parts=clean.split(/\s*,\s*|\s+e\s+|\s*;\s*/).filter(Boolean);const rows=[],missing=[];for(const part of parts){const e=entries.find(x=>x[3].includes(part));if(!e){missing.push(part);continue;}if(!rows.some(x=>x.name===e[0]))rows.push({name:e[0],rawGrams:e[1],readyGrams:e[2],id:e[4]});}return {rows,missing};}
function plan(text,counts,margin=0){const {rows,missing}=identify(text);const n=.75*(counts.small||0)+(counts.medium||0)+1.25*(counts.large||0);const f=n*(1+margin/100)/1000;return {source,stage:'Ensino Médio / EJA',rows:rows.map(r=>({...r,rawKg:r.rawGrams*f,readyKg:r.readyGrams===null?null:r.readyGrams*f})),missing,complete:rows.length>0&&missing.length===0,readyComplete:rows.length>0&&missing.length===0&&rows.every(r=>r.readyGrams!==null),localValidation:false};}
module.exports={identify,plan,source};
