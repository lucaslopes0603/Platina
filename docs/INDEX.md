# Documentação do Platina

Este é o ponto de entrada para retomar o trabalho sem depender do histórico do chat.

| Preciso de… | Ler ou executar |
| --- | --- |
| Saber o que funciona e o que falta | [Estado atual](STATUS.md) |
| Ver guias publicados, edições e limites da pesquisa | [Guias pesquisados](GUIDES.md) |
| Instalar, configurar e testar as contas | [Integrações](INTEGRATIONS.md) e [Operação](RUNBOOK.md) |
| Entender arquivos, dados e endpoints | [Arquitetura](ARCHITECTURE.md) |
| Entender escolhas já feitas | [Decisões](DECISIONS.md) |
| Escolher a próxima entrega | [Próximos passos](ROADMAP.md) |
| Saber o que aconteceu em cada sessão | [Histórico de sessões](SESSION_LOG.md) |
| Criar ou revisar um prompt do projeto | [Skill Platina](../skills/platina-project/SKILL.md) |
| Pesquisar, revisar e publicar o guia de um jogo | [Skill de roadmaps](../skills/platina-roadmap/SKILL.md) |
| Verificar os documentos automaticamente | `npm run docs:check` |
| Carregar um resumo seguro na sessão | `npm run context` |

Fontes de verdade: [escopo do produto](../PRODUCT.md), [design](../DESIGN.md), [instruções do projeto](../AGENTS.md) e código/testes para comportamento implementado. O [README](../README.md) é a apresentação e o início rápido.

## Como manter este harness

Ao retomar, leia o estado e a parte de arquitetura relacionada à tarefa. Ao terminar uma mudança de comportamento, atualize estado e histórico. Registre decisões novas sem apagar as antigas. Anote os comandos realmente executados e se o teste foi local, simulado ou externo.

`docs:check` verifica arquivos essenciais e links locais em Markdown; não chama APIs nem lê segredos. `context` mostra documentos selecionados e um resumo booleano das integrações; não inclui valores privados. As checagens de conexão ficam no `doctor`.

Não coloque e-mail, PSN ID pessoal, chave, NPSSO, token de acesso ou dumps de contas nos documentos. Use apenas o status “aguardando”, “configurada”, “validada” ou “falhou”, com o tipo de teste que sustenta a afirmação.
