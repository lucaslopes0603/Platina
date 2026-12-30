# Arquitetura e contratos

## Execução e arquivos

O mesmo Express atende `/api/*` e a interface: usa middleware Vite no desenvolvimento e `dist/` no modo de produção. Vincula apenas a `127.0.0.1`, porta 5173 por padrão. Variáveis vêm do ambiente do processo e do `.env` local. Mudanças no `.env` e no servidor exigem reiniciar o processo atual; o frontend usa HMR.

| Área | Arquivos |
| --- | --- |
| Interface e jornada | `src/App.jsx`, `src/styles.css` |
| Backup e vínculo de jogos | `src/journey.mjs`, `src/game-identity.mjs`, `src/JourneyTools.jsx` |
| Chat contextual local | `src/RoadmapChat.jsx`, `shared/roadmap-chat.mjs`, `server/roadmap-chat.mjs` |
| Catálogo e guia de exemplo | `src/data.js` |
| API e adaptadores | `server/index.mjs` |
| Schema e validação do roadmap | `server/validation.mjs` |
| Prompt executado pela IA | `server/prompts/roadmap.mjs` |
| Leitura/gravação segura de configuração | `server/config.mjs` |
| Onboarding e diagnóstico | `scripts/setup.mjs`, `scripts/doctor.mjs` |
| Contexto e links da documentação | `scripts/project-context.mjs`, `scripts/docs-check.mjs` |
| Testes | `tests/`, `scripts/browser-test.mjs` |

## Contratos HTTP

| Método e rota | Entrada | Saída / comportamento |
| --- | --- | --- |
| `GET /api/status` | Nenhuma | Booleanos `psn`, `ai`, `catalog`; informam presença da configuração, não validação |
| `GET /api/games?q=…` | Busca de até 100 caracteres | Jogos PS5 da RAWG; até 40 resultados, `hasMore` e atribuição; sem promessa de cobertura integral |
| `POST /api/psn/connect` | `{username}`: ID online, não e-mail | Perfil público, jogos com lista base, IDs conquistados, `skipped`; exige NPSSO no servidor |
| `POST /api/roadmap` | `{game,style}`; `balanced`, `efficient`, `spoilerfree` | `{roadmap}` validado; depende da chave OpenAI e de pesquisa executada |
| `GET /api/roadmaps/published` | Nenhuma | Guias públicos de jogos pesquisados na sessão; lê arquivos locais, sem chamada à API de IA |
| `GET /api/chat/status` | Nenhuma | `ready`, `provider`, `model`, `reason`; verifica Ollama e modelo local, sem geração |
| `POST /api/roadmaps/chat` | `{gameId,trophyId?,messages,spoilers,context?}` | `{reply,provider,model,promptVersion,truncated,sources}`; contexto do guia e inferência local; sem mudança de progresso |

Erros retornam `{error}` em português e não contêm a mensagem bruta do provedor. Requisições de outra origem são recusadas. O servidor não tem autenticação de usuário própria; não expor publicamente a arquitetura local.

## Dados e identidade

IDs editoriais (`ghost`, `astro`, etc.), IDs RAWG (`rawg-…`) e IDs PSN (`psn-NPWR…`) são origens diferentes. Não deduplicar apenas pelo título nem misturar edições PS4 e PS5. Troféus PSN usam `psn-{trophyId}` dentro do jogo. Grupos adicionais não entram automaticamente no grupo base.

O preparador local de pesquisa aceita opcionalmente `--np-id` para uma lista pública conhecida e `--ps4` para a edição compatível. Confere título e plataforma via `getTitleTrophyGroups`, consulta o grupo `default` e seleciona `trophy` (PS4) ou `trophy2` (PS5). Só grava definições públicas. Esse suporte editorial de compatibilidade não amplia automaticamente o filtro PS5 da importação da biblioteca. Os novos módulos de pesquisa usam `data/roadmaps/_authoring.mjs` para exigir uma estratégia explícita por ID, preservar spoilers e reunir referências, antes da publicação validada.

Troféus publicados podem incluir `videos: [{title, url, channel, edition, note, checkedAt, verification}]`. `verification: title-description` identifica a conferência de metadados públicos; não significa reprodução validada. `shared/video-links.mjs` restringe a URLs HTTPS de vídeos YouTube específicos, bloqueando links de busca/redirecionamento. O validador recusa entradas sem título/edição/observação e a interface as exibe apenas no ramo de conteúdo revelado. A curadoria é anexada na autoria local por ID e exige nova revisão para atualizar o cache do navegador. O schema/prompt da geração automática não foi ampliado nesta tarefa.

Estado da biblioteca, preferências, perfil público, roadmaps e notas ficam em chaves `platina-…` do localStorage. Tokens e chaves ficam exclusivamente no servidor. Exportação da jornada não contém segredos de API. O primeiro vínculo substitui os jogos demonstrativos; reconectar atualiza a importação.

O vínculo de uma entrada RAWG é explícito, por confirmação da mesma edição PS5 com um jogo já importado. `linkedRawgIds` fica na entrada PSN da biblioteca; a busca oculta os aliases e abre a identidade PSN. Não há deduplicação automática por nome. PSN mantém IDs e progresso; favorito é combinado e anotações são preservadas. Dois guias salvos ou lista incompatível bloqueiam o vínculo. A sincronização mantém o mapeamento. A resposta do importador inclui `platform: PS5`.

Backup v2: `{format: platina-journey,version:2,exportedAt,library,roadmaps,profile,notes,preferences}`. A leitura também aceita o formato exportado anteriormente, sem notas. Limite de 8 MB; valida tipos, estruturas, links e recusa campos de credenciais/protótipos. A restauração mostra prévia e mescla apenas conteúdo ausente, mantendo dados atuais, conexão e spoilers. Respeita vínculos existentes; guias incompatíveis são contados como não importados. `platina-recovery-v1` guarda uma cópia local anterior para download. A gravação tenta reverter todos os campos se o armazenamento falhar; erro impede aplicar o novo estado React. Não há restauração destrutiva ou banco no servidor. As notas continuam por ID; o detalhe remonta ao trocar de jogo ou aplicar uma restauração explícita.

`src/psn-sync.mjs` coordena atualização da biblioteca via `/api/psn/connect`, sem novo endpoint ou cache de conquistas. Há no máximo uma requisição em andamento por sessão da interface, timeout de 90 segundos e descarte de respostas após desconexão. A consulta roda na abertura, a cada 5 minutos em aba visível/online e ao retornar à aba/rede, com mínimo de 60 segundos entre tentativas automáticas. Atualização manual ignora esse intervalo, mas compartilha requisição já em andamento. O primeiro agendamento é cancelável para evitar a consulta duplicada da montagem de verificação do StrictMode.

A reconciliação substitui apenas o progresso dos jogos recebidos, zera baseline quando existem IDs de troféus e preserva favoritos, fila, jogos não retornados, notas e guias. Atualização automática não navega, fecha diálogos nem reinicializa a etapa/filtro do detalhe. A faixa de sincronização exibe data e botão de atualização, com aviso de erro ou importação parcial. Esse ciclo não é push da PSN e não força o console a enviar troféus.

## Fluxo de pesquisa

Jogo e preferência → lista PSN quando disponível → prompt versionado → Responses API com `web_search` obrigatório e schema → resposta completa e pesquisa executada → validação de dados e cobertura → cache em memória → interface salva o guia no navegador.

O schema não prova a veracidade da pesquisa. A validação atual verifica estrutura, fontes HTTP(S), IDs únicos e cobertura exata da lista PSN anexada; imagens e referências ainda precisam de revisão de conteúdo. O guia inclui data e versão do prompt. Uma única geração acontece por processo, com intervalo entre novas chamadas. Reiniciar limpa o cache.

## Pesquisa nesta sessão sem créditos API

`data/roadmaps/*.psn.json` guarda apenas definições públicas do jogo. O arquivo `*.research.mjs` contém o guia escrito com pesquisa de fontes nesta sessão, e `roadmap:publish` valida a lista oficial e grava `*.guide.json`. O servidor lê os JSONs publicados e o frontend os incorpora a Meus roadmaps sem substituir guias personalizados existentes nem alterar troféus conquistados.

Origem obrigatória: `session-research`. Esta rota não inicia um modelo, não automatiza a assinatura e não usa a chave OpenAI. A lista base normaliza nomes/tipos/imagens, mantendo qualquer sinalização adicional de spoiler do guia. Só dados públicos do jogo ficam nesses arquivos.

## Chat sobre o guia

Cada roadmap tem um painel com assunto geral ou conquista específica; o detalhe de uma conquista abre o painel já focado nela. Conversas ficam em memória da sessão, separadas por jogo e modo de spoilers, e não entram no backup. O chat não marca troféus, altera o guia nem navega na web.

O servidor usa somente `http://127.0.0.1:11434`, Ollama e o modelo local `qwen3:4b`. Confere o modelo antes de gerar e recusa modelos remotos. Não há fallback OpenAI/cloud. O usuário escolheu preparar a integração e instalar/configurar o modelo depois: geração real ainda não validada.

Para guias publicados, o servidor seleciona contexto dos bundles próprios; nos demais, aceita um trecho do guia enviado pelo navegador, limitado a 24 mil caracteres. A seleção prioriza a conquista escolhida ou até três relacionadas à pergunta. Sem spoilers, exclui troféus ocultos, resumos/avisos narrativos, tarefas de etapas e fontes que possam revelar nomes. Históricos aceitam apenas user/assistant, até dez mensagens de 1.600 caracteres. O prompt `chatPromptVersion` é separado do prompt de geração de roadmaps e exige responder pelo contexto e admitir lacunas. Isso reduz exposição e alucinações, mas não comprova correção de uma resposta futura do modelo.

Uma geração por vez, timeout de 120 segundos e cancelamento ao fechar a conexão. O cliente permite cancelar, mantém erro visível e desabilita envio enquanto o modelo está ausente. HTTP 400 indica histórico/contexto inválido, 429 indica geração em andamento e 503 indica indisponibilidade local ou timeout. As respostas são texto, sem HTML executável.
