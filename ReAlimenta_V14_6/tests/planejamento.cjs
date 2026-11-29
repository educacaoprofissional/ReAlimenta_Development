/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const {calcularPlano}=require('../backend/planejamento.cjs');const result=calcularPlano([{grams:100}],{small:40,medium:100,large:60},0);assert.equal(result[0].kg,20.5);assert.equal(calcularPlano([{grams:100}],{small:0,medium:0,large:0},10)[0].kg,0);console.log('Cálculos aprovados');
