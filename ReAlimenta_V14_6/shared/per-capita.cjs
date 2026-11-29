/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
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
// Stable catalog keys, independent of TACO identifiers. Canonical names remain
// stored in the existing meal text so old databases need no migration.
const keys=['arroz-polido','arroz-integral','macarrao','feijao-carioca','feijao-preto','lentilha','bovina-moida-iqf','bovina-cubos-iqf','bovina-iscas-iqf','sassami-peito-cubos','suina-iscas-iqf','suina-cubos-iqf'];
const catalog=entries.map((e,i)=>({key:keys[i],name:e[0],rawGrams:e[1],readyGrams:e[2],aliases:[...new Set([norm(e[0]),...e[3]])],id:e[4]}));
const ambiguous={'feijao':['feijao-carioca','feijao-preto'],'feijao cozido':['feijao-carioca','feijao-preto'],'frango':['sassami-peito-cubos'],'peito de frango':['sassami-peito-cubos'],'carne moida':['bovina-moida-iqf'],'carne bovina moida':['bovina-moida-iqf'],'carne bovina em cubos':['bovina-cubos-iqf'],'carne bovina em iscas':['bovina-iscas-iqf'],'carne suina em iscas':['suina-iscas-iqf'],'carne suina em cubos':['suina-cubos-iqf']};
function split(text){return String(text).trim().replace(/^(bom dia[!,. ]*|boa tarde[!,. ]*)/i,'').replace(/^(hoje\s+)?(vamos\s+(fazer|preparar|servir)|vou\s+(fazer|preparar|servir)|o card[aá]pio (de hoje )?(é|e|será|sera))\s+/i,'').replace(/[.!?]+$/,'').split(/\s*[,;\n]\s*|\s+e\s+/i).filter(Boolean);}
function match(text){const n=norm(text);return catalog.find(e=>e.key===n||e.aliases.includes(n));}
function options(text){const n=norm(text);const exact=match(n);if(exact)return [exact];if(ambiguous[n])return catalog.filter(e=>ambiguous[n].includes(e.key));return n?catalog.filter(e=>e.aliases.some(a=>a.includes(n))):catalog;}
function identify(text){const rows=[],missing=[];for(const part of split(text)){const e=match(part);if(!e){missing.push(norm(part));continue;}if(!rows.some(x=>x.key===e.key))rows.push({key:e.key,name:e.name,rawGrams:e.rawGrams,readyGrams:e.readyGrams,id:e.id});}return {rows,missing};}
function serialize(items){if(!Array.isArray(items)||!items.length||items.length>30)throw Error('Informe de 1 a 30 alimentos.');const names=items.map(i=>{if(i.key){const e=catalog.find(x=>x.key===i.key);if(!e)throw Error('Alimento fora do catálogo.');return e.name;}const t=String(i.text||'').trim();if(!t||t.length>100||/[,;\n]/.test(t)||split(t).length!==1)throw Error('Informe um alimento por campo.');return match(t)?.name||t;});const text=[...new Set(names)].join('; ');if(text.length>500)throw Error('Cardápio muito longo.');return text;}
function plan(text,counts,margin=0){const {rows,missing}=identify(text);const n=.75*(counts.small||0)+(counts.medium||0)+1.25*(counts.large||0);const f=n*(1+margin/100)/1000;return {source,stage:'Ensino Médio / EJA',rows:rows.map(r=>({...r,rawKg:r.rawGrams*f,readyKg:r.readyGrams===null?null:r.readyGrams*f})),missing,complete:rows.length>0&&missing.length===0,readyComplete:rows.length>0&&missing.length===0&&rows.every(r=>r.readyGrams!==null),localValidation:false};}
module.exports={identify,plan,source,catalog,split,match,options,serialize};
