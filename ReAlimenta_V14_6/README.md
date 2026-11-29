# ReAlimenta V14.6 — Relatórios inteligentes

ReAlimenta • Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica: Profa. Me. Mônica de Souza Oliveira do Nascimento • 2026

Consulte AUTHORS.md, COPYRIGHT.md, MEMORIAL_DESENVOLVIMENTO.md e PREPARACAO_INPI.md. Titularidade patrimonial a confirmar.

# ReAlimenta V4 — Planejamento da merenda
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

## Demonstração com 350 estudantes fictícios
Pare o servidor (Ctrl+C), execute `npm ci` e `npm run demo:350`. Abra a porta 5173. O banco separado `backend/realimenta-demo350.db` recebe 350 respostas fictícias para a data atual de Brasília: 70 pequenas, 160 médias, 70 grandes e 50 negativas. A repetição do comando substitui apenas os votos simulados do dia; outros votos manuais no banco de demonstração podem aumentar os totais. O cardápio padrão é arroz, feijão e frango. Admin: admin / admin123. Aluno fictício: DEMO350-001 / 123456 (já votou). Para voltar ao banco normal, encerre e execute `npm start`. Não use dados reais no modo demonstração. A simulação insere registros diretamente no SQLite, não representa teste de 350 acessos simultâneos.

## V5 — Laboratório de simulação no painel administrativo

Execute `npm ci` e `npm start`, abra a porta 5173 e entre como administrador (admin / admin123, somente demonstração). Clique em **Abrir laboratório**. Selecione 50, 100, 200, 350, 500 ou 1000 estudantes e execute a simulação. Edite a distribuição das respostas, os alimentos e a margem operacional conforme desejar. Os resultados são fictícios e calculados no navegador, sem inserir votos ou estudantes no banco. O botão de importar cardápio apenas consulta os alimentos do dia. O botão limpar restaura o exemplo; recarregar a página também descarta o cenário. Exportação CSV disponível. O antigo comando `npm run demo:350` continua disponível para o teste com registros em banco separado, mas não é necessário para o laboratório. Teste de cálculo: `node --experimental-strip-types tests/simulacao.cjs` (Node 22).

## V6 — Painel da cozinha
- Na tela inicial, clique em **Painel da cozinha** (também disponível na área do estudante). A tela atualiza a demanda a cada 10 segundos. Antes do horário limite, a previsão é parcial.
- No painel administrativo, abra **Configuração da cozinha** e informe o fator de rendimento de cada alimento conforme a ficha técnica. Fator = peso pronto / peso retirado do estoque. Se não configurado, o sistema não inventa o peso a retirar.
- A cozinha pode consultar, ouvir ou imprimir as quantidades. Início, finalização e sobras são registros opcionais. Peso não informado permanece nulo, não zero. Os registros rápidos são exibidos na configuração administrativa, separados do histórico quantitativo.
- No laboratório, execute a simulação de 350 estudantes e clique em **Ver painel da cozinha (simulação)**. A prévia usa fatores ilustrativos (arroz 2,5; feijão 3; frango 0,8) e nunca grava os registros da cozinha no banco.
- O painel utiliza ícones locais, não fotos externas. A leitura depende das vozes disponíveis no navegador.
- A cozinha não possui autenticação individual nesta versão; o protótipo deve ser executado em porta privada, com dados fictícios. Para implantação real, implementar autenticação, autorização por perfil, proteção dos registros e validação das fichas técnicas. A previsão não limita o direito à alimentação.

## V7 — Assistente de cardápios por voz

1. Entre como administrador e abra **Assistente de cardápios**.
2. Cadastre a porção média pronta e a fonte de cada alimento. Para teste exclusivamente fictício: arroz branco 100 g, feijão carioca 80 g, peito de frango grelhado 100 g. Informe a fonte como "Exemplo didático — não validado". Nenhuma tabela oficial foi incorporada.
3. Na seção Configuração da cozinha, cadastre os rendimentos se desejar estimar retirada do estoque. Exemplos didáticos: 2,5; 3; 0,8, respectivamente. Em uso real, utilize fichas técnicas validadas. Sem rendimento, o painel não inventa peso cru.
4. Volte à entrada e abra Cozinha. Toque no microfone, permita o acesso e diga "Hoje vamos fazer arroz, feijão e frango". Se a voz não funcionar, digite. Clique em Conferir alimentos e em Confirmar e enviar à administração.
5. No painel administrativo, abra o assistente, atualize o pedido e clique em Revisar no cadastro de cardápio. Confira o formulário e salve para publicar. A proposta não modifica o cardápio automaticamente. Não troque cardápios já votados sem revisar a demanda.
6. Os estudantes podem votar e o painel da cozinha consulta a previsão. No laboratório, use o cardápio de hoje e simule 350 estudantes. Os dados de laboratório não são votos reais.
7. Para cadastrar uma receita reutilizável, informe nome, fonte e composição em alimentos prontos por porção média. O catálogo de alimentos disponível permanece o da V6 (10 itens); receitas fora desse catálogo exigem ampliação do código/dados. O sistema não interpreta livremente toda receita nem calcula ingredientes crus de pratos mistos sem parâmetros específicos.

O assistente usa reconhecimento de fala do navegador (Chrome/Edge em HTTPS, sujeito a suporte, permissão e internet) e interpretação de texto por regras, sem IA generativa externa, chave ou cobrança de API. O serviço de voz do navegador pode processar áudio externamente. Não informe dados pessoais. O rascunho do dia pode ser substituído por outro pedido; o administrador revisa antes de publicar. O protótipo mantém as limitações de acesso da V6, inclusive endpoints antigos de cardápio sem autenticação efetiva: use porta privada e apenas dados fictícios. Não implante em produção sem corrigir autenticação e autorização, validar fichas e revisar o fluxo de votação. A votação não condiciona acesso à merenda. O cardápio demonstrativo automático da V6 continua disponível.

Testes locais V7: `node tests/assistente.cjs`, `node tests/planejamento.cjs`, `node --experimental-strip-types tests/simulacao.cjs`. A instalação das dependências neste ambiente não pôde ser concluída; compilação integral, API e navegador ainda precisam ser verificados no Codespaces com `npm ci`, `npm run check`, `npm start`.

## V8 — Central de aprovação
A cozinha informa um prato por voz/texto, confere e envia mesmo quando faltam referências. A administração abre a Central de aprovação (primeira seção), revisa, configura porções e receitas, salva a conferência e aprova/publica. Pode devolver com motivo. Pedidos e histórico persistem no SQLite. O painel da cozinha consulta os status a cada 10 segundos. Para substituir cardápio anterior, confirme explicitamente; votos e preparo iniciado impedem a alteração. Em banco novo normal não há cardápio demonstrativo automático; o laboratório continua disponível. Bancos anteriores são preservados (inclusive cardápios antigos). Feijoada foi adicionada ao catálogo nutricional (TACO 4ª edição, item 540: 117 kcal, 8,7 g proteína, 11,6 g carboidratos por 100 g; https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf). Porções e rendimento não são fornecidos como referência oficial. A preparação composta requer ficha técnica para discriminar ingredientes crus. Protótipo em porta privada com dados fictícios; a cozinha não tem login individual. Reconhecimento de fala depende do navegador. Instale com npm ci, execute npm run check e npm start, porta 5173. Testes locais de SQL: python3 tests/aprovacao.py; interpretador: node tests/assistente.cjs; simulação: node --experimental-strip-types tests/simulacao.cjs.
REALIMENTA V9 — CENTRAL ADMINISTRATIVA GUIADA
No Codespaces: npm ci; npm run check; npm start. Abra a porta 5173.
Admin: admin / admin123. Desenvolvedor: dev / dev123 (REALIMENTA_DEV_PASSWORD permite trocar a senha).
O laboratório é isolado em memória no navegador; não importa cardápios operacionais e não grava votos. Não é um ambiente de homologação integral com servidor próprio.
O assistente administrativo usa regras e dados do sistema, não IA generativa. O reconhecimento de voz permanece no perfil cozinha.
Use somente dados fictícios, porta privada. A autenticação é demonstrativa; não usar em produção.
Testes: node tests/assistente.cjs; node tests/planejamento.cjs; node --experimental-strip-types tests/simulacao.cjs; python3 tests/aprovacao.py.

## V10.1 — Cardápio publicado no laboratório
Entre como desenvolvedor (dev / dev123), atualize a lista, selecione um cardápio publicado e clique em Usar cardápio publicado. A cópia contém somente nome, data, porções, rendimentos disponíveis e margem. Não importa votos ou RAs. Se houver referências ausentes, os pesos ficam zerados até preencher valores fictícios para o teste. Alterações no laboratório não são salvas no banco operacional. Os resultados são sempre simulações.

## V11 — automação sem serviços pagos
Leia 01_LEIA_PRIMEIRO.txt. O laboratório preenche automaticamente referências faltantes com dados sintéticos, sem gravar no banco operacional. O modelo local opcional via Ollama oferece sugestões de nomes, não referências nutricionais. Execute `node tests/auto-plan.cjs` para validar a automação.


## Relatórios V14.6
Em Resultados, use Excel (.xlsx), PDF / imprimir ou CSV nos históricos administrativos e de medições. Para PDF, permita a nova janela e escolha Salvar como PDF na impressão do navegador. CSV usa ponto e vírgula, UTF-8 BOM e vírgula decimal. Excel preserva os valores numéricos e possui abas Resumo, Dados e Evolução (barras de dados). Os créditos aparecem uma vez nos formatos visuais. Não some os dois históricos; eles podem representar a mesma refeição.
