# Decisões

## D001 · Uso pessoal local primeiro · 2026-12-29

Decisão: manter Express vinculado a loopback e dados da jornada no navegador. Motivo: permitir validar o fluxo de platina antes de projetar contas multiusuário. Consequência: publicar requer outro trabalho de sessão, banco de dados e isolamento por usuário.

## D002 · Prioridade na conexão PlayStation · 2026-12-29

Decisão confirmada pelo usuário: importar a conta PSN. A implementação usa `psn-api`, biblioteca independente, com NPSSO obtido na sessão do próprio usuário. A aplicação não recebe senha Sony. Credenciais e tokens não entram no frontend. Não afirmar que isso é um OAuth oficial do Platina.

## D003 · Verdade dos dados separada de demonstração · 2026-12-29

Catálogo editorial de 12 jogos e progresso inicial são exemplos explícitos. PSN fornece a lista oficial importada. RAWG amplia a pesquisa de jogos sem fornecer requisitos inventados. Não prometer todos os jogos nem completar uma lista por suposição.

## D004 · Roadmaps com pesquisa e validação · 2026-12-29

Responses API, busca web obrigatória e saída estruturada. A lista oficial anexada deve ser coberta exatamente. Uma falha não autoriza retornar um guia simulado. Preservar fontes, incertezas, data e versão do prompt. Imagens desconhecidas podem ser nulas.

## D005 · Configuração por Terminal, com segredos ocultos · 2026-12-29

`npm run setup` coleta segredos no Terminal local, sem argumentos de comando ou eco. `.env` ignorado e com permissão 600. `doctor` mostra apenas estado e diagnósticos controlados. O teste `--live-ai` é explicitamente separado porque pode gerar cobrança.

## D006 · Padrão de modelo configurável · 2026-12-29

Novo padrão: `gpt-5.4-mini`, documentado com busca web e saída estruturada. O antigo `gpt-4.1` está em descontinuação. Preservar um `OPENAI_MODEL` explícito; não trocar silenciosamente após uma falha. Disponibilidade da conta só fica confirmada com diagnóstico real. Referências: [modelo](https://developers.openai.com/api/docs/models/gpt-5.4-mini), [descontinuações](https://developers.openai.com/api/docs/deprecations).

## D007 · Documentação com manutenção verificável · 2026-12-29

`AGENTS.md` orienta a retomada; índice, estado, arquitetura, decisões, backlog e histórico registram o projeto. `context` produz uma passagem de contexto segura e `docs:check` detecta links locais quebrados. A skill fica versionada no repositório e é instalada por link local para evitar cópias divergentes.

## D008 · Guias pesquisados nesta sessão sem cartão · 2026-12-29

O usuário informou não conseguir adicionar saldo/cartão. Para continuar a jornada, a pesquisa do primeiro guia foi realizada com as ferramentas da sessão e publicada como conteúdo local, com origem `session-research`, cobertura da lista PSN e fontes. A interface distingue isso da geração pela API. Nenhuma tentativa de usar tokens de sessão ChatGPT no backend ou de simular crédito de API foi introduzida. O servidor apenas distribui os guias já preparados; novos pedidos dependem de nova pesquisa assistida ou de uma integração própria disponível.

## D009 · Edições compatíveis identificadas e pesquisa com ressalvas · 2026-12-29

O pedido explícito de Amnesia: The Bunker inclui a edição PS4 compatível com PS5. O preparador pode consultar um NPWR público verificado, conferindo título/plataforma e usando o serviço adequado; importação da biblioteca continua focada em jogos PS5. Cards e detalhes identificam a compatibilidade. A conferência da lista base comprova cobertura e metadados, não a execução de todas as estratégias. Fontes em atualização e relatos conflitantes ficam expostos no conteúdo do guia em vez de serem tratados como solução garantida.

## D010 · Vídeos externos com curadoria por conquista · 2026-12-29

O usuário pediu links do YouTube nas conquistas que se beneficiam de demonstração. Os guias guardam links de vídeos específicos e observações de edição, associados por ID exato. A interface abre o destino externamente e mantém toda a seção dentro da proteção de spoilers. Não incorpora players nem baixa conteúdo. A origem da conferência é título/descrição públicos, distinta de reprodução ou gameplay testado; versões antigas e condições divergentes continuam identificadas.

## D011 · Atualização PSN com a página ativa · 2026-12-30 (UTC)

Uma conquista já disponível na PSN não aparecia porque a interface só atualizava ao reimportar manualmente. O cliente passa a consultar na abertura, retorno à aba/rede e a cada 5 minutos, com cooldown de 60 segundos para eventos automáticos, requisição única em andamento e timeout. A atualização preserva o contexto de leitura e dados locais; desconectar invalida respostas pendentes. Não usar dados simulados ou marcação manual para corrigir uma conquista PSN. Não apresentar consulta periódica como sincronização instantânea por push.

## D012 · Backup com mescla e cópia anterior · 2026-12-30 (UTC)

Exportar também anotações, com versão explícita, e aceitar backups anteriores. A importação mostra prévia e preserva conteúdo atual nos conflitos, a conexão e a preferência de spoilers. Antes de aplicar, grava cópia local anterior; falhas de armazenamento impedem aplicar o estado novo e acionam reversão das gravações. Não oferecer sobrescrita destrutiva neste fluxo.

## D013 · Identidade RAWG/PSN confirmada pelo jogador · 2026-12-30 (UTC)

Não unir por título. O jogador escolhe um jogo PS5 importado e confirma a mesma edição. PSN permanece como identidade canônica e fonte de progresso; aliases RAWG ficam na entrada da biblioteca. Favoritos e notas são preservados; guias conflitantes ou incompatíveis bloqueiam o vínculo. Backups respeitam os vínculos já confirmados.

## D014 · Chat contextual com modelo local, ativação posterior · 2026-12-30 (UTC)

Usuário pediu um chatbot por roadmap/conquista e escolheu preparar o chat, configurando o modelo depois. Integrar Ollama em loopback com `qwen3:4b`, sem API paga ou fallback cloud. Conversas permanecem na sessão; contexto usa o guia e proteção de spoilers, sem alterar progresso ou pesquisar fontes novas. Instalação, download e validação de uma resposta real permanecem pendentes por escolha do usuário.
