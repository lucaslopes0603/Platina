# Estado atual

Atualizado em: 2026-12-30 (UTC). Este arquivo registra evidência, não apenas intenção.

## Objetivo ativo

Conta PlayStation conectada e cinco guias pesquisados disponíveis sem créditos API. Além de Sonic X Shadow Generations, o usuário confirmou GTA VI, Amnesia: The Bunker, Persona 5 Royal e Minecraft PS5. O usuário não consegue cadastrar cartão/adicionar saldo e escolheu continuar sob essa restrição.

## Implementado

- Aplicação React/Vite com servidor Express local, em português brasileiro.
- Dashboard, catálogo inicial de 12 jogos, biblioteca, favoritos, busca, filtros, anotações, exportação JSON e controle de spoilers.
- Backup v2 com anotações, importação por mescla com prévia, preservação do estado atual e cópia local anterior; compatibilidade de leitura com o formato antigo. Validação de arquivo/tipos e reversão em falha de armazenamento.
- Vínculo explícito RAWG → jogo PS5 importado, mantendo PSN como fonte de progresso, com aliases persistidos, favoritos/notas preservados e bloqueio de guias conflitantes. Busca real do Sonic passou a mostrar uma entrada.
- Chat por roadmap/conquista preparado para Ollama local, com contexto do guia, proteção de spoilers, estado de configuração e cancelamento. Usuário escolheu configurar o modelo depois; geração real não validada e envio desabilitado enquanto ausente.
- Guia editorial demonstrativo de Ghost of Tsushima com 8 conquistas selecionadas, imagens e fontes. Não é a lista completa de 52 troféus.
- Adaptador PSN para autenticação e importação de jogos PS5 e troféus base; atualização ao abrir, ao voltar à aba e a cada 5 minutos enquanto visível/online, além do botão Atualizar conquistas. Retornos à aba respeitam intervalo mínimo de 60 segundos entre tentativas.
- Geração via Responses API com busca na web, JSON Schema e conferência da lista oficial quando anexada.
- Assistente local `npm run setup`, diagnóstico `npm run doctor`, harness de documentação e skill `platina-project`.
- Skill dedicada `platina-roadmap`, instalada por link para o repositório, com pesquisa por edição/lista PSN, revisão editorial por conquista, rota com perdíveis, apoio visual e contrato de publicação. Orienta o agente da sessão; não é executada pelo botão de geração do site.
- Atalhos `npm run setup:rawg` para inserir somente a chave do catálogo e `npm run doctor:rawg` para consultar apenas RAWG; demais credenciais preservadas. Link ativo para o provedor no rodapé.
- Prompt de produção separado e versionado em `server/prompts/roadmap.mjs`.
- Publicação de guias pesquisados nesta sessão: snapshot público PSN, pesquisa local e JSON validado em `data/roadmaps/`, servido por `/api/roadmaps/published` e carregado em Meus roadmaps.
- Vídeos de apoio curados em 45 conquistas dos cinco guias publicados e cinco do exemplo Ghost of Tsushima, com links externos, indicação de edição e observações. Sem player incorporado ou chamada à API paga.
- Código, guias e harness versionados na branch `main` do [repositório público](https://github.com/lucaslopes0603/Platina), com remoto `origin` configurado na pasta local. O usuário solicitou explicitamente visibilidade pública.

## Integrações

| Serviço | Implementação | Evidência externa atual | Próximo passo |
| --- | --- | --- | --- |
| PlayStation | Adaptador pronto | Autenticação e importação reais validadas; 26 jogos PS5 no site | Manter credenciais privadas e sincronizar quando necessário |
| OpenAI | Busca e geração prontas | Chave aceita e modelo acessível; geração recusada por saldo esgotado | Resgatar benefício elegível ou adicionar saldo na organização da chave |
| RAWG | Busca ampliada ativa e configuração isolada pronta | Autenticação real e busca PS5 no navegador validadas | Usar Explorar jogos; manter chave privada e respeitar a cota do provedor |
| Chat local Ollama | Interface e adaptador prontos | Diagnóstico real retornou modelo/serviço não disponível; respostas testadas apenas com fixtures | Configurar depois, conforme escolha do usuário; então avaliar resposta real |

As credenciais foram inseridas localmente pelo usuário e o `.env` permanece protegido. A ID online válida foi utilizada sem registro neste documento. `npm run doctor -- --live` confirmou acesso aos troféus da própria conta e acesso ao modelo OpenAI. O navegador mostra a biblioteca real e o modo de demonstração foi encerrado para essa jornada.

O primeiro roadmap solicitado pela API foi recusado com HTTP 429, código `credit_balance_exhausted`, tipo `insufficient_quota`. Esse fluxo automático continua bloqueado; nenhuma geração paga foi concluída. Não repetir chamadas sem saldo.

Para continuar sem cartão, foi pesquisado e publicado um guia original de Sonic X Shadow Generations com cobertura exata dos 41 troféus, 4 etapas, ícones PSN, estratégias e fontes por conquista. A origem é `session-research`, visível na interface. O navegador confirmou o guia em Meus roadmaps e preservou os 8 troféus conquistados no jogo, de 41. Novos guias podem ser preparados com ajuda nesta conversa; o botão de geração automática ainda usa a API.

## Evidência de validação

Os quatro novos guias cobrem exatamente os grupos base consultados na PSN: GTA VI (55), Persona 5 Royal (53), Amnesia: The Bunker (42) e Minecraft: PlayStation®5 Edition (51), totalizando 201 entradas novas. Cada um tem 4 etapas, instruções por conquista, ícones oficiais e referências. Amnesia está identificado como PS4 compatível com PS5, sem mudar o importador da biblioteca PS5. O preparador aceita um NPWR público conhecido, confirma título/plataforma pela PSN e usa o serviço adequado. DLCs não entram na cobertura base.

GTA VI tem fontes recentes ainda em atualização e relatos conflitantes de contadores/desbloqueio. O guia expõe esses limites, especialmente em Personal Best, Actions Speak Louder e eventos sobrenaturais. Cobertura oficial da lista não significa que cada estratégia foi validada em uma partida completa. O mesmo limite de teste de jogabilidade vale para os outros guias.

A primeira versão passou build de produção, 4 testes unitários e 17 verificações de navegador (busca, biblioteca, persistência, filtros, spoilers, teclado e responsividade). A revisão final aprovou o escopo local. Essa evidência antecede o harness e não valida credenciais externas.

Na entrega de continuidade, `npm run check` passou com 11 testes unitários e build, e a skill foi validada e instalada. Na validação real posterior, o diagnóstico PSN foi corrigido e o tratamento de saldo esgotado foi separado do limite temporário (14 testes).

A publicação local passou com 17 testes e build, incluindo cobertura oficial, rejeição de listas incompletas e preservação de spoilers editoriais. Na interface real, foram conferidos o guia salvo, 4 etapas, 41 conquistas, progresso PSN e o detalhe de Big Bang com imagem e fonte. Essa evidência valida o guia pesquisado na sessão; a geração automática pela OpenAI permanece bloqueada por saldo.

A entrega dos quatro novos guias passou com 18 testes e build. O navegador mostrou os cinco guias publicados, preservou 13/55 troféus de GTA VI e 9/53 de Persona 5 Royal e confirmou estratégias com ícones/fontes em cada jogo. O selo fixo PS5 foi corrigido para a edição compatível de Amnesia, conferido também em tela de 390 px.

A atualização de vídeos passou com 21 testes, documentação e build. No navegador, On A Rail exibiu o cartão de apoio, URL específica do YouTube, abertura em nova aba com `noopener noreferrer` e acesso por teclado. Layout conferido em desktop e 390 px. O detalhe protegido do Ender Dragon não expôs nenhum link de vídeo até revelar os spoilers. Os cinco guias foram republicados na revisão `2026-12-29.3` sem apagar o progresso local.

## Limitações conhecidas

Persistência da jornada no localStorage do navegador. Cache de pesquisa e autenticação PSN em memória do processo. Sem login próprio, banco multiusuário, atualização por push da Sony ou hospedagem web. A atualização automática consulta a PSN com o site aberto; não funciona com o servidor desligado e depende do envio dos troféus do console à rede. O GitHub guarda o código; o aplicativo continua local. Catálogo local não cobre todos os jogos. Pesquisas de IA podem falhar ou exigir revisão; não salvar guias incompletos como se estivessem verificados.

## Próxima ação concreta

Melhorias aplicadas: backup/restauração, vínculo RAWG/PSN e chat contextual preparado. Testes cobrem formatos de backup, dados malformados, preservação de progresso/conta/notas, reversão de gravação e compatibilidade de vínculos; o adaptador de chat foi exercitado com fixtures sem provedor pago. Navegador confirmou o vínculo no Sonic com 10/41 e guia preservados, resultado único, atalho de conquista para o chat e layouts em 390 px. Tela de backup foi conferida; seleção automatizada de arquivo ficou bloqueada pela permissão da extensão, portanto a prévia/mescla via arquivo real não foi validada na UI nesta sessão. Não foi instalado nem baixado modelo local.

Método de autoria reforçado pela skill `platina-roadmap`. Estrutura das duas skills e links do harness validados; a instalação preservou `platina-project`. A criação da skill não revalida automaticamente os cinco guias nem comprova gameplay. Próxima melhoria editorial: aplicar os critérios a um guia existente ou ao próximo jogo solicitado. Prioridades de produto registradas em ROADMAP: identidade RAWG/PSN, recuperação de backup, checklists e manutenção das fontes.

RAWG ativa: após o usuário inserir a chave no Terminal, `npm run doctor:rawg` confirmou autenticação e resposta real do catálogo PS5. Servidor reiniciado para carregar a configuração. No navegador, busca por Clair Obscur retornou Clair Obscur: Expedition 33, com edição PS5 e capa carregada. Biblioteca e cinco guias continuaram disponíveis; nenhuma chamada à geração OpenAI. A chave permanece apenas na configuração local ignorada pelo Git.

Na preparação dos atalhos, `npm run check` passou com 27 testes e build, incluindo preservação das configurações e isolamento de chamadas do diagnóstico. Link do provedor conferido no navegador, com destino HTTPS, nova aba e foco de teclado; sem overflow em desktop/390 px. A primeira execução do diagnóstico, anterior à inserção da chave, retornou chave ausente sem consulta remota.

Sincronização revisada após relato de uma conquista nova ainda ausente no site: a PSN já a retornava como conquistada, mas a interface dependia de reimportação manual. Atualização real confirmou 10/41 no Sonic e Shadow Boxing marcado, sem mudar a etapa aberta nem o filtro. `npm run check` passou com 25 testes e build; layout conferido em desktop/mobile. Favoritos, fila, jogos ignorados, notas e roadmaps são preservados. Falhas são mostradas sem apagar o último progresso.

Usuário pode abrir Meus roadmaps e escolher qualquer um dos cinco guias. Para outro jogo, preparar pesquisa com a lista PSN e publicar com a mesma identificação de origem. Revisar o guia de GTA VI quando novas fontes/patches resolverem divergências. Só retomar a geração automática se o usuário optar por uma integração com saldo/benefício disponível.
