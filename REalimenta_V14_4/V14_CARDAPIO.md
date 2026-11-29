# V14 — Cardápio inteligente

- `GET /api/cardapio/catalogo`: catálogo único, com chaves estáveis e aliases.
- `POST /api/cardapio/separar`: separa fala/texto por regras e identifica correspondências exatas.
- `POST /api/assistente/rascunho`: aceita a lista `foods` de `{key,text}` e também o formato antigo `text`. O servidor confere as chaves e persiste nomes canônicos separados por ponto e vírgula no modelo de dados existente, sem migração.
- `GET /api/cardapio/anteriores`: últimos 15 cardápios publicados de dias anteriores.
- A central administrativa usa a mesma consulta documental que o planejamento, sem exigir gramaturas.
- A biblioteca RAG anterior permanece disponível. Não há download automático de PDFs nem validação automática de pesos. A fonte numérica e os dados são os herdados da V12; nenhum novo valor foi acrescentado.
- Feijão e frango genéricos não são convertidos arbitrariamente em variedades/cortes; a cozinha escolhe o produto específico. Se não houver correspondência, o item permanece no cardápio com referência pendente.
- O inicializador usa Node 22 compatível via NVM e invalida a marca de instalação se Node, npm ou lockfile mudarem.

## Testes
`node tests/cardapio-v14.cjs` e demais testes em `tests/`. Para Node 22.12–22.17, execute o teste de simulação com `node --experimental-strip-types tests/simulacao.cjs`. A execução integral depende de `npm ci` e do ambiente Codespaces.
