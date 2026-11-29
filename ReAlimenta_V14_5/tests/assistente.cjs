/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const {interpretar}=require('../shared/interpretar.cjs');
const refs=[{food_id:3,grams:100},{food_id:561,grams:80},{food_id:410,grams:100}];
assert.equal(interpretar('Hoje vamos fazer arroz, feijão e frango.',refs,[]).items.length,3);
assert.deepEqual(interpretar('arroz e cenoura',refs,[]).missing,['cenoura']);
assert.equal(interpretar('arroz',[],[]).items.length,0);
assert.equal(interpretar('galinhada',refs,[]).missing.length,1);
assert.equal(interpretar('galinhada',refs,[{name:'Galinhada',items:[{id:3,grams:100},{id:410,grams:80}]}]).items.length,2);
console.log('5 testes do interpretador aprovados');
