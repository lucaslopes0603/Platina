---
name: platina-project
description: "Retome o contexto do projeto Platina e prepare prompts para funcionalidades, integração PSN e revisão de roadmaps de troféus PS5. Use ao trabalhar neste repositório ou quando o usuário pedir prompts próprios do Platina."
---

# Platina — contexto e prompts próprios

Use esta skill para transformar o pedido atual em uma tarefa executável dentro do Platina, preservando as decisões e o estado real das integrações.

## Encontrar o contexto

Trabalhe na raiz do repositório que contém `PRODUCT.md` e `package.json` com nome `platina`. A skill pode ser um link instalado fora do projeto; não use o caminho da instalação como raiz do aplicativo.

Leia `AGENTS.md` e `docs/STATUS.md`, ou execute `npm run context` na raiz. Consulte apenas os documentos relacionados à tarefa: `docs/ARCHITECTURE.md` para código/dados, `docs/INTEGRATIONS.md` para contas e `DESIGN.md` para interface. Código e evidência de execução prevalecem sobre um estado desatualizado; corrija o registro quando encontrar diferença.

## Preparar e executar uma tarefa

Reaproveite um prompt de [prompts próprios](references/prompts.md) quando ele ajudar. Preencha objetivo, escopo, evidência de entrada e critério de conclusão com o pedido real. Se o usuário pediu execução, execute a tarefa, não apenas devolva um prompt. Se pediu somente um prompt, entregue o texto pronto para uso e não altere o aplicativo.

Separe os prompts para trabalhar no repositório do prompt executado pelo produto. A geração em produção está em `server/prompts/roadmap.mjs`, validada por `server/validation.mjs`, e usa Responses API. Ao alterá-la, mantenha a versão rastreável e confira a [qualidade de roadmaps](references/roadmap-quality.md).

Para criar, atualizar ou revisar um guia de jogo específico, use a skill dedicada [platina-roadmap](../platina-roadmap/SKILL.md), ou leia seu arquivo diretamente se ainda não estiver disponível na sessão. Ela mantém o método de pesquisa, critérios editoriais e contrato de publicação; esta skill continua responsável pelo contexto geral do projeto.

Se o usuário escolher continuar sem créditos API/cartão, pesquise com as ferramentas desta sessão e publique o guia localmente em `data/roadmaps/` com `source: session-research`. Use os comandos `roadmap:prepare` e `roadmap:publish` para conferir a lista pública PSN e disponibilizar o conteúdo. Não salve dados pessoais nesses arquivos nem apresente esse fluxo assistido como geração automática do site.

## Decisões que mudam o trabalho

- Português brasileiro; contexto de platinas PS5. O usuário priorizou importar sua conta PlayStation.
- ID online não é e-mail. Segredos são inseridos pelo usuário em `npm run setup` no próprio Terminal. Use `npm run doctor` para presença/estado; não leia nem reproduza `.env` em ferramentas ou documentos.
- Demonstração, importação e pesquisa são origens distintas. Uma chave configurada, um mock ou um exemplo editorial não comprovam uma conexão real.
- PSN fornece a lista do grupo base; DLC e outras edições não são automaticamente necessários para a platina. Cobertura da lista oficial deve ser exata quando anexada.
- Fontes e imagens precisam corresponder à informação. Se não houver lista ou imagem verificável, registre indisponibilidade em vez de completar por suposição. Spoilers também precisam ficar ocultos nos nomes acessíveis dos controles.
- O servidor atual é local e pessoal. Não transformar a tarefa em publicação ou sistema multiusuário sem que isso faça parte do pedido.

## Fechar sem perder o fio

Valide o comportamento afetado; `npm run check` reúne documentação, testes unitários e build. Testes externos exigem credenciais locais; pesquisa de IA pode gerar cobrança. Registre o que realmente rodou e diferencie falha de credencial, falha de implementação e indisponibilidade do provedor.

Após mudanças de comportamento, atualize `docs/STATUS.md` e `docs/SESSION_LOG.md`. Registre decisões duráveis em `docs/DECISIONS.md` e mantenha o mapa quando um contrato mudar. Termine com resultado, evidência, limite relevante e próximo passo, sem colar o contexto inteiro.
