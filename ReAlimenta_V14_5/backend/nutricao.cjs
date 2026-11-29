/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const alimentos = require('../shared/alimentos.json')
// Cada valor da tabela é referente a 100 g de parte comestível.
function calcular(ingredients) {
  if (!Array.isArray(ingredients) || !ingredients.length || ingredients.length > 100) throw new Error('Adicione de 1 a 100 alimentos.')
  const totals = {protein:0, carbohydrates:0, calories:0}
  for (const item of ingredients) {
    const food = alimentos.find(a => a.id === item?.id)
    const grams = item?.grams
    if (!food || typeof grams !== 'number' || !Number.isFinite(grams) || grams <= 0 || grams > 10000) throw new Error('Selecione um alimento válido e informe de 0,1 a 10.000 g.')
    for (const key of Object.keys(totals)) totals[key] += food[key] * grams / 100
  }
  for (const key of Object.keys(totals)) totals[key] = Math.round(totals[key]*100)/100
  return totals
}
module.exports = { calcular }
