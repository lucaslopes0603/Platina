# Trabalhar no Platina

Platina é uma aplicação em português brasileiro para acompanhar platinas de PS5. Prioridade confirmada: importar a conta PlayStation e gerar roadmaps reais com pesquisa.

## Retomar sem perder contexto

Comece por `docs/STATUS.md` e `docs/INDEX.md`, ou execute `npm run context`. Consulte `PRODUCT.md` para escopo e `DESIGN.md` para a identidade visual. Código e testes estabelecem o comportamento implementado; a documentação distingue implementação de validação real.

## Invariantes do projeto

- Não leia nem imprima `.env`, tokens, respostas de autenticação ou cabeçalhos Authorization em ferramentas, logs, screenshots ou documentação. Para saber se há credenciais, use `npm run doctor`, que só mostra presença e status. O usuário insere segredos no próprio Terminal com `npm run setup`.
- Nunca use e-mail como PSN ID. Não registre identificadores pessoais em documentos do projeto; as configurações locais ficam no `.env` ignorado.
- Diferencie exemplos locais, dados importados da PSN e guias pesquisados. Chave presente não equivale a conexão validada. Mocks não contam como evidência de uma integração real.
- Considere edição PS5 e grupo base; DLC e grupos adicionais não entram automaticamente na platina. Listas da PSN são a referência de IDs, nomes, tipos e estado conquistado.
- Não invente conquistas, fontes, localização de imagens ou cobertura integral do catálogo. Roadmaps precisam de pesquisa executada, referências e validação de cobertura quando houver lista oficial.
- Preserve spoilers também em rótulos acessíveis. Preserve filtros e etapa aberta quando o progresso mudar. A navegação mobile fechada deve permanecer fora da ordem de foco.
- O servidor atual é local e de uso pessoal. Publicação e uso multiusuário exigem trabalho específico de autenticação e armazenamento por usuário.

## Fluxo de trabalho

Leia apenas os documentos relevantes, implemente a solicitação e valide o comportamento afetado. Para código de servidor/configuração, execute os testes pertinentes; `npm run check` reúne documentação, testes e build. Para interface, confira também desktop/mobile e o fluxo de teclado. Não faça uma chamada paga apenas para atualizar documentação. A ativação e o teste real dos roadmaps já foram solicitados pelo usuário, mas dependem da chave local e da cobrança configuradas; teste uma pesquisa antes de gerar em lote.

Ao concluir uma mudança relevante, atualize `docs/STATUS.md` e acrescente uma entrada curta em `docs/SESSION_LOG.md` com evidência e próximo passo. Registre uma decisão em `docs/DECISIONS.md` quando ela mudar arquitetura, fonte de verdade, persistência ou provedor. Atualize o contrato em `docs/ARCHITECTURE.md` se uma API mudar. Não reescreva o histórico para fazer um teste anterior parecer atual.

## Skill e prompts

A skill mantida no repositório está em `skills/platina-project/SKILL.md`. Use `$platina-project` quando disponível, ou leia esse arquivo diretamente. Os prompts para trabalhar no projeto estão nas referências da skill. O prompt executado pelo produto fica em `server/prompts/roadmap.mjs`; mudanças nele precisam de versão e verificação própria.

Para criar, atualizar ou revisar roadmaps de jogos, use também `skills/platina-roadmap/SKILL.md` (`$platina-roadmap`), com critérios editoriais e publicação no contrato atual. Ela orienta o agente da sessão; não é carregada pelo botão de geração do servidor.

Quando o usuário escolher continuar sem cartão/créditos API, a pesquisa pode ser feita com as ferramentas desta sessão e publicada localmente. Identifique a origem como `session-research`; não declare uma geração automática da API concluída. Os arquivos de `data/roadmaps/` contêm somente dados públicos do jogo, nunca perfil, progresso pessoal ou segredos. Use `roadmap:prepare` para a lista base e `roadmap:publish` para validar/publicar a pesquisa. Não chame novamente a API sem saldo para testar essa alternativa.

## Onde escrever

Código React em `src/`; serviços em `server/`; ferramentas locais em `scripts/`; testes em `tests/`; documentação em `docs/`. Procedência das imagens em `public/images/SOURCES.json`. Não edite `node_modules/` ou `dist/` como fonte.
