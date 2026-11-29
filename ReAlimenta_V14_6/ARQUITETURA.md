# Arquitetura — V14.5

- Frontend: React, TypeScript, Vite e Tailwind; src/App.tsx roteia os perfis; src/main.tsx contém créditos comuns.
- Backend: Node.js, Express e SQLite; backend/server.cjs e backend/database.cjs.
- Planejamento: shared/per-capita.cjs, shared/auto-plan.cjs e backend/planejamento.cjs; pesos crus e preparados separados.
- RAG: backend/rag.cjs, backend/xlsx_text.py e src/Knowledge.tsx; recuperação textual de documentos importados e integração opcional com Ollama/Qwen. Não pressupõe busca vetorial nem pesquisa web automática.
- Demonstração: backend/demo-history.py, src/DemoHistory.tsx e src/environment.ts; banco separado.
- Medições: src/Measurements.tsx; registros qualitativos e quantitativos; relatórios CSV.
- Inicialização: APRESENTAR.sh e .devcontainer/devcontainer.json; Node 22, porta 5173.

A V14.5 altera créditos, metadados, exportações e documentação, não os algoritmos ou esquema de banco. A arquitetura anterior não foi integralmente validada no navegador nesta revisão.
