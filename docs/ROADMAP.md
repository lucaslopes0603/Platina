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
- [x] Importação de backup com prévia, notas, preservação dos dados atuais e cópia anterior.
- [ ] Persistência de cache/guia no servidor.
- [x] RAWG configurada e busca PS5 real validada, com link de atribuição.
- [ ] Paginação/cache de catálogo e reconciliação de IDs RAWG/PSN sem misturar edições.

## Prioridades de qualidade e uso pessoal

1. **Qualidade de guias:** usar a skill dedicada `platina-roadmap`, já criada; revisar os cinco guias existentes com seus critérios e registrar lacunas por conquista. Rechecagem editorial ainda pendente, sem alegar nova validação de gameplay.
2. **Identidade do jogo:** vínculo manual implementado para a mesma edição PS5; uma busca real do Sonic passou a mostrar uma entrada preservando progresso e guia. Continuar avaliando sugestões de correspondência sem união automática por nome.
3. **Retomada e proteção da jornada:** restauração por mescla implementada, com prévia e preservação do estado atual; considerar depois persistência local no servidor e modos adicionais de recuperação.
4. **Planejamento durante o jogo:** checklist de subtarefas/colecionáveis e perdíveis ligados à etapa, com saves e dependências. Critério: marcar subtarefas sem simular troféus PSN conquistados e sem expor spoilers.
5. **Manutenção do catálogo/guias:** paginação/cache de busca, datas de revisão e sinalização de links ou métodos que precisam de nova conferência. Critério: distinguir erro de rede, chave recusada, cota e resultado vazio; não chamar uma fonte de atualizada apenas por uma resposta HTTP válida.

## Chat sobre a platina

- [x] Painel por roadmap, seleção de conquista e atalho no detalhe do troféu.
- [x] Integração de servidor com Ollama local, contexto limitado do guia, erros e cancelamento.
- [ ] Instalar Ollama, baixar `qwen3:4b` e validar uma conversa real. Usuário escolheu configurar depois; não executar download nesta entrega.
- [ ] Avaliar respostas reais quanto a utilidade, requisitos não sustentados e spoilers antes de considerar a função validada em produção local.

## Antes de publicar para outras pessoas

- [ ] Login próprio, banco de dados e isolamento dos dados e credenciais por usuário.
- [ ] Cotas e custos por usuário, tarefas de pesquisa duráveis e observabilidade sem segredos.
- [ ] Política de tratamento de dados e revisão dos termos dos provedores.
- [ ] Validação das integrações no ambiente de destino e estratégia de implantação.

Itens novos entram aqui com prioridade e critério de conclusão. O que já foi implementado fica em [estado atual](STATUS.md), com evidência no [histórico](SESSION_LOG.md).
