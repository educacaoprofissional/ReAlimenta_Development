/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');
const {distribute,simulate}=require('../src/simulacao.ts');
for(const n of [50,100,200,350,500,1000]){const c=distribute(n);assert.equal(Object.values(c).reduce((a,b)=>a+b,0),n)}
const c=distribute(350);assert.deepEqual(c,{small:70,medium:160,large:70,no:50});
const f=[{name:'Arroz',grams:100},{name:'Feijão',grams:80},{name:'Frango',grams:100}];
const r=simulate(c,f,0);assert.equal(r.meals,300);assert.equal(r.planned,84);assert.equal(r.baseline,98);assert.equal(r.difference,14);assert.ok(Math.abs(simulate(c,f,10).planned-92.4)<1e-8);assert.equal(simulate({small:0,medium:0,large:0,no:350},f,0).planned,0);console.log('Simulação: todos os testes passaram');
