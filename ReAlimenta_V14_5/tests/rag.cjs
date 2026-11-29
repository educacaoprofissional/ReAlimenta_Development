/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const assert=require('node:assert/strict');const rag=require('../backend/rag.cjs');
(async()=>{const d=await rag.extract('teste.txt',Buffer.from('Ficha fictícia de teste: feijoada.\nArroz polido: exemplo.').toString('base64'));const docs=[{...d,title:'Teste fictício',source:'fixture'}];assert.equal(rag.retrieve('feijoada',docs)[0].document,'Teste fictício');assert.equal(rag.retrieve('abacaxi',docs).length,0);assert.equal((await rag.answer('abacaxi',[])).mode,'sem-referencia');delete process.env.REALIMENTA_LOCAL_AI;assert.equal((await rag.answer('feijoada',rag.retrieve('feijoada',docs))).mode,'busca-documental');await assert.rejects(rag.extract('teste.exe','YWJj'));assert.equal(rag.chunks(['arroz','feijão'])[1].page,2);console.log('RAG: extração, recuperação, ausência, fallback e páginas OK');})().catch(e=>{console.error(e);process.exitCode=1});
