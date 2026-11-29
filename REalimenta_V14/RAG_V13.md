# REalimenta V13 — base documental e RAG local

1. Preserve `backend/realimenta.db` e faça backup antes de atualizar. Não publique dados pessoais no GitHub.
2. No Codespaces, `sudo apt-get update && sudo apt-get install -y poppler-utils python3` (somente na nuvem; novos containers já tentam instalar). Depois `npm ci`, `npm run check`, `npm start`. Porta privada 5173.
3. Admin > Opções avançadas > Base de conhecimento. Importe PDF textual, CSV/TXT UTF-8 ou XLSX de até 5 MB, com origem institucional. O texto extraído e hash ficam no SQLite. Guarde os originais separadamente. PDFs escaneados exigem OCR externo. XLSX usa valores armazenados e não recalcula fórmulas.
4. Busque por cardápio ou pergunta. A busca lexical retorna trechos e páginas/seções. Não é busca vetorial. Os planos da cozinha e administração mostram documentos relacionados automaticamente; isso não altera gramaturas. O catálogo numérico V12 permanece separado. A base de documentos importados começa vazia porque os PDFs originais não estão disponíveis neste pacote.
5. IA opcional: instale Ollama no Codespace seguindo https://ollama.com/download/linux ; em um terminal execute `ollama serve`, em outro `ollama pull qwen2.5:0.5b` e `REALIMENTA_LOCAL_AI=1 npm start`. Não exponha a porta 11434. Se a IA não responder, a busca textual continua. O modelo pode errar; confira os trechos. Não envie dados pessoais. Sem API comercial; cotas e recursos do Codespaces se aplicam.
6. Teste do módulo: `node tests/rag.cjs`. A compilação e o fluxo HTTP/navegador dependem da instalação npm. O modelo não foi executado no ambiente de criação.

Não há download automático de sites, OCR, ChromaDB nem embeddings. Não há extração automática de parâmetros validados; o responsável técnico deve conferir e aprovar fichas antes de uso real. As referências V12 têm origem indicada, mas a adoção em Sorocaba e o acesso ao original não foram confirmados. Não usar a simulação para orientar preparo real.
