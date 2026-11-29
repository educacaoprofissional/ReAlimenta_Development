/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const {snapshot}=require('../shared/lab-cardapio.cjs');
const meal={date:'2026-11-28',name:'Arroz e feijoada',ingredients:'[]'};
const refs=[{food_id:3,grams:100}];const result=snapshot(meal,refs,[],[{food_id:3,factor:2.5}],5);
assert.equal(result.name,meal.name);assert.equal(result.items[0].grams,100);assert.equal(result.items[0].yieldFactor,2.5);assert.equal(result.items[1].grams,0);assert.deepEqual(result.missing,['feijoada']);assert.equal(result.margin,5);assert.equal(meal.ingredients,'[]');assert.equal(snapshot({...meal,ingredients:'[{"id":3,"grams":80}]'},refs,[],[],0).items[0].grams,80);console.log('Importação: referências preservadas e ausências sinalizadas.');
