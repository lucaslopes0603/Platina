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
- [ ] RAWG configurada, paginação de catálogo e atribuição próxima dos dados exibidos.

## Antes de publicar para outras pessoas

- [ ] Login próprio, banco de dados e isolamento dos dados e credenciais por usuário.
- [ ] Cotas e custos por usuário, tarefas de pesquisa duráveis e observabilidade sem segredos.
- [ ] Política de tratamento de dados e revisão dos termos dos provedores.
- [ ] Validação das integrações no ambiente de destino e estratégia de implantação.

Itens novos entram aqui com prioridade e critério de conclusão. O que já foi implementado fica em [estado atual](STATUS.md), com evidência no [histórico](SESSION_LOG.md).
