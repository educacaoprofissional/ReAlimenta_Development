# REalimenta — versão didática
Sistema de demonstração escolar para consultar cardápio e votar na merenda.

## Como iniciar no GitHub Codespaces
1. Descompacte o ZIP e envie os arquivos à raiz do repositório, incluindo `.devcontainer`.
2. No GitHub, escolha Code > Codespaces > Create codespace on main.
3. A instalação é automática. Se necessário, execute `npm ci`.
4. No terminal, execute `npm start` (ou `npm run dev`).
5. Na aba PORTS, abra a porta **5173**. Mantenha a visibilidade Private.
6. Na tela inicial, clique em Preencher acesso de teste e depois Entrar e votar.

## Acessos de demonstração
Aluno: RA 123456, senha 123456. Administrador: admin, senha admin123.
O banco é criado automaticamente, com um cardápio fictício para o dia.
O aluno pode votar uma vez por dia. O voto permanece após recarregar a página.

## Para aprender e alterar o código
- `src/Login.tsx`: tela de entrada e cadastro.
- `src/Dashboard.tsx`: cardápio e votação.
- `src/Admin.tsx`: administração dos cardápios.
- `backend/server.cjs`: rotas da API e servidor web.
- `backend/database.cjs`: banco SQLite e dados de demonstração.
- `npm run check`: valida TypeScript.
- `npm run dev:hot`: modo opcional para editar com atualização automática (Vite 5173 e API interna 3001).

## Se algo der errado
- Rota não encontrada: abra a raiz da porta 5173, não uma rota /api.
- Porta ocupada: encerre a execução anterior com Ctrl+C e execute npm start.
- Dependências ausentes: npm ci.
- Após editar o código no modo normal, encerre e execute npm start novamente.

## Limites
Protótipo didático, não destinado a dados reais. As credenciais são públicas e a API original não protege todas as rotas por sessão. Não exponha a porta publicamente. Não há banco real no ZIP.
