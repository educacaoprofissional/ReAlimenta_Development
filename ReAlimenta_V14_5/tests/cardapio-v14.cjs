/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');
const {catalog,split,match,options,serialize,identify,plan}=require('../shared/per-capita.cjs');
assert.equal(new Set(catalog.map(x=>x.key)).size,catalog.length);
for(const f of catalog){assert.equal(match(f.name)?.key,f.key);assert.equal(identify(serialize([{key:f.key}])).rows[0].key,f.key);}
assert.deepEqual(split('Hoje vamos preparar arroz, feijão e frango'),['arroz','feijão','frango']);
assert.equal(match('feijão'),undefined);assert.equal(options('feijão').length,2);assert.equal(match('frango'),undefined);assert.equal(options('frango')[0].key,'sassami-peito-cubos');
const text=serialize([{text:'arroz branco'},{key:'feijao-carioca'},{key:'sassami-peito-cubos'}]);
const p=plan(text,{small:1,medium:5,large:4,no:0});assert.equal(p.complete,true);assert.equal(p.readyComplete,false);assert.equal(p.rows.length,3);assert.ok(Math.abs(p.rows.reduce((n,r)=>n+r.rawKg,0)-1.6985)<1e-9);assert.equal(p.rows[2].readyKg,null);
assert.deepEqual(identify(serialize([{text:'feijoada'},{key:'arroz-polido'}])).missing,['feijoada']);
assert.throws(()=>serialize([{key:'fake'}]));assert.throws(()=>serialize([{text:'arroz, feijão'}]));assert.equal(identify(serialize([{key:'arroz-polido'},{text:'arroz'}])).rows.length,1);
console.log('V14: catálogo, chaves, nomes canônicos, ambiguidades, seleção, cálculo e ausência de referência OK.');
