# Próximos passos

## Agora · validar a primeira jornada real

- [x] Usuário obter NPSSO na sua sessão Sony e ID online correta.
- [x] Usuário criar chave de projeto da OpenAI API.
- [ ] Opcional: disponibilizar saldo na organização da chave para geração automática; usuário optou por continuar sem cartão.
- [x] Inserir segredos localmente com `npm run setup`.
- [x] Validar autenticação com `npm run doctor -- --live`.
- [x] Conectar pelo site e conferir contagem do grupo base de um jogo.
- [x] Disponibilizar o primeiro guia pesquisado nesta sessão e conferir cobertura, fontes, spoilers e uma estratégia difícil.
- [ ] Validar geração automática pela API somente se o usuário voltar a escolher esse fluxo com saldo disponível.

Não executar geração em lote antes de validar o primeiro guia. A presença das chaves não conclui estes itens.

## Depois · profundidade e persistência

- [ ] Revisão de referências e imagens por conquista, com sinais de informação desatualizada.
- [ ] Tratamento de importações parciais, páginas extensas e reconciliação de IDs entre catálogo e PSN.
- [x] Atualização PSN automática/manual com controle de concorrência, intervalo, data e estado de erro.
- [ ] Melhorar renovação da sessão PSN quando a credencial local expirar.
- [ ] Persistência de cache/guia no servidor e importação de um backup de jornada.
- [x] RAWG configurada e busca PS5 real validada, com link de atribuição.
- [ ] Paginação/cache de catálogo e reconciliação de IDs RAWG/PSN sem misturar edições.

## Prioridades de qualidade e uso pessoal

1. **Qualidade de guias:** usar a skill dedicada `platina-roadmap`, já criada; revisar os cinco guias existentes com seus critérios e registrar lacunas por conquista. Rechecagem editorial ainda pendente, sem alegar nova validação de gameplay.
2. **Identidade do jogo:** vincular uma edição do catálogo RAWG à lista PSN correta, mantendo um jogo na biblioteca com seu progresso e roadmap. Critério: adicionar pela busca e depois importar pela PSN não deve duplicar a mesma edição nem unir PS4/PS5 indevidamente.
3. **Retomada e proteção da jornada:** importar o backup exportado, validar sua estrutura e oferecer prévia antes de restaurar; depois considerar persistência local no servidor. Critério: recuperar biblioteca, notas e guias sem apagar silenciosamente dados mais recentes.
4. **Planejamento durante o jogo:** checklist de subtarefas/colecionáveis e perdíveis ligados à etapa, com saves e dependências. Critério: marcar subtarefas sem simular troféus PSN conquistados e sem expor spoilers.
5. **Manutenção do catálogo/guias:** paginação/cache de busca, datas de revisão e sinalização de links ou métodos que precisam de nova conferência. Critério: distinguir erro de rede, chave recusada, cota e resultado vazio; não chamar uma fonte de atualizada apenas por uma resposta HTTP válida.

## Antes de publicar para outras pessoas

- [ ] Login próprio, banco de dados e isolamento dos dados e credenciais por usuário.
- [ ] Cotas e custos por usuário, tarefas de pesquisa duráveis e observabilidade sem segredos.
- [ ] Política de tratamento de dados e revisão dos termos dos provedores.
- [ ] Validação das integrações no ambiente de destino e estratégia de implantação.

Itens novos entram aqui com prioridade e critério de conclusão. O que já foi implementado fica em [estado atual](STATUS.md), com evidência no [histórico](SESSION_LOG.md).
