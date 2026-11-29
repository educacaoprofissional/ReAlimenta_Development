/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const {plan}=require('../shared/per-capita.cjs');
let p=plan('Hoje vamos preparar arroz e feijão carioca',{small:1,medium:5,large:4,no:0});assert.equal(p.complete,true);assert.equal(p.readyComplete,true);assert.ok(Math.abs(p.rows[0].rawKg-.67725)<1e-9);assert.ok(Math.abs(p.rows[0].readyKg-1.505)<1e-9);assert.ok(Math.abs(p.rows[1].rawKg-.344)<1e-9);
p=plan('feijoada, arroz e couve',{medium:300},5);assert.deepEqual(p.missing,['feijoada','couve']);assert.equal(p.complete,false);assert.ok(Math.abs(p.rows[0].rawKg-19.845)<1e-9);
p=plan('sassami',{medium:10});assert.equal(p.rows[0].readyKg,null);assert.equal(p.readyComplete,false);assert.equal(p.rows[0].rawKg,.63);
p=plan('arroz integral',{medium:0});assert.equal(p.rows[0].rawKg,0);assert.equal(plan('feijao',{medium:10}).rows.length,0);console.log('Referências: 5 cenários aprovados');
