/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const {autoPlan}=require('../shared/auto-plan.cjs');const {createDemoStore}=require('../shared/shared-demo.cjs');const {plan}=require('../shared/per-capita.cjs');
const name='Arroz polido; Feijão carioca (grãos); Filé de sassami / peito em cubos';const counts={small:70,medium:160,large:70,no:50};const p=autoPlan({name,date:'2026-11-29',items:[]});assert.equal(p.items.length,3);const chicken=p.items[2];assert.equal(chicken.rawGrams,63);assert.equal(chicken.readyGrams,null);assert.equal(chicken.synthetic,false);const store=createDemoStore();const demo=store.publish(p,counts,0);assert.deepEqual(demo.referencePlan,plan(name,counts,0));assert.equal(demo.referencePlan.rows[2].rawKg,18.9);assert.equal(demo.referencePlan.rows[2].readyKg,null);assert.equal(demo.referencePlan.rows[0].readyKg,42);assert.equal(demo.referencePlan.readyComplete,false);assert.equal(demo.referencePlan.complete,true);assert.equal(store.get(),demo);store.clear();assert.equal(store.get(),null);console.log('V14.1: peso cru, rendimento ausente, catálogo e simulação compartilhada OK.');
