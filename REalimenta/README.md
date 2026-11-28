# REalimenta V4 — Planejamento da merenda
Protótipo didático para prever a produção a partir das intenções de consumo, registrar sobras e apoiar a redução do desperdício.

## GitHub Codespaces
Node 22. Na raiz do projeto: `npm ci` e `npm start`. Abra somente a porta 5173 (privada). Não envie node_modules, dist ou o banco SQLite. O banco é criado automaticamente. Dados existentes na mesma pasta backend são migrados sem apagar tabelas; faça backup antes de atualizar. Use apenas dados fictícios.

Aluno demo: RA 123456, senha 123456. Administrador: admin, admin123.

## Demonstração
1. Administrador: cadastre o cardápio de hoje e os pesos de cada alimento pronto por porção média. O catálogo inicial tem 10 alimentos; as informações nutricionais são complementares.
2. No painel Gestão da produção, configure o horário limite (Brasília) e margem adicional. Confirme a senha administrativa para salvar.
3. Aluno: escolha pequena, média ou grande e confirme se vai consumir. Um voto por dia. Para demonstrar várias escolhas, cadastre outros alunos fictícios na tela inicial.
4. O painel é atualizado a cada 10 segundos. A previsão usa pequena=75%, média=100%, grande=125%, fatores ilustrativos fixos. Fórmula: peso médio em gramas × (pequenas × 0,75 + médias + grandes × 1,25) × (1 + margem/100) / 1000. Resultado em kg de alimento pronto, não peso cru de compra. A escola deve validar os pesos e fatores. A ausência de voto não impede acesso à alimentação.
5. Registre pesos produzidos, servidos, restos nos pratos e sobra não servida descartada. O desperdício registrado é a soma de restos nos pratos e sobra descartada. Sobra não distribuída = produzido − servido. Exporte histórico CSV.

## Limitações
Protótipo escolar, não validado em operação real. Não garante ausência de sobras. Cardápio e votação para o dia atual; planejamento e histórico permitem selecionar datas. Autenticação legada não protege todas as rotas da API; não publique a porta nem use dados pessoais reais. Novos registros de produção e configurações exigem senha administrativa. Não há integração com estoque ou fatores de cocção. O catálogo pode ser ampliado em shared/alimentos.json com fontes verificadas. A migração atribui porção média aos votos positivos legados.
