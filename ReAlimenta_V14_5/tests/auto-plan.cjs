/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const {autoPlan,suggest}=require('../shared/auto-plan.cjs');const {snapshot}=require('../shared/lab-cardapio.cjs');
const original=snapshot({name:'Feijoada, arroz e couve',ingredients:'[]',date:'2026-11-28'},[],[],[],0);const p=autoPlan(original);assert.equal(p.items.length,3);assert.ok(p.items.every(x=>x.grams>0));assert.equal(p.synthetic,true);assert.equal(p.nutrition,null);assert.ok(original.items.every(x=>x.grams===0));const known=autoPlan({items:[{id:3,name:'Arroz',grams:100}]});assert.equal(known.nutrition.calories,128);assert.equal(known.synthetic,false);suggest('arroz').then(r=>{assert.equal(r,null);console.log('Automação: parâmetros fictícios isolados, nutrição e fallback aprovados.')});
