---
name: platina-roadmap
description: "Pesquise, escreva, revise e publique roadmaps de platina no projeto Platina, conferindo edição, lista PSN, perdíveis, estratégias e apoio visual por conquista. Use para criar ou atualizar um guia de jogo específico."
---

# Roadmaps pesquisados do Platina

Crie um guia original em português brasileiro que permita planejar a platina e executar cada objetivo. A meta é precisão verificável e instruções úteis; não prometa perfeição ou uma platina garantida.

## Contexto e modo de trabalho

Localize a raiz do Platina por `package.json`, `AGENTS.md` e `data/roadmaps/`. Leia `AGENTS.md`, `docs/STATUS.md` e a entrada do jogo em `docs/GUIDES.md`, quando existir. Resolva jogo, edição, plataforma e estilo (`balanced`, `efficient`, `spoilerfree`) pelo pedido e pelos dados públicos disponíveis. Pergunte somente quando uma ambiguidade mudar a lista ou a estratégia.

- **Criar:** pesquise a lista e as mecânicas antes de redigir e publicar.
- **Atualizar:** preserve IDs, progresso, notas e guias personalizados; investigue o trecho afetado e suas dependências, sem refazer o restante sem motivo.
- **Revisar:** compare o guia com a lista e com páginas efetivamente consultadas; entregue problemas concretos e corrija apenas o escopo autorizado.

O fluxo atual escolhido pelo usuário é pesquisa com ferramentas da sessão, sem créditos API. Use `source: session-research`. RAWG fornece catálogo e metadados; PSN fornece a identidade dos troféus; as estratégias dependem da pesquisa. A assinatura não é uma API. O botão do produto usa `server/prompts/roadmap.mjs` e não carrega esta skill. Só use geração paga se o usuário escolher esse fluxo com saldo disponível; não a teste para validar esta skill.

## Pesquisar e montar o guia

1. **Fixar o escopo.** Consulte ou prepare o snapshot PSN do grupo base. Confirme a edição e o NPWR pelo título/plataforma, sem adivinhar IDs. DLC, grupos adicionais e NG+ só entram na rota da platina se o requisito base os exigir. Sem lista verificável, registre o bloqueio e não invente uma cobertura completa.
2. **Estabelecer evidência.** Leia as páginas que sustentam os requisitos e as estratégias. Relacione cada conquista à referência específica; uma página inicial ou um resultado de busca não sustenta a mecânica. Diferencie requisito oficial, método de guia, relato de falha e estimativa editorial. Para afirmações controversas que mudam a rota, busque confirmação independente e compatível com a edição/patch; se o conflito continuar, exponha-o e não adote uma versão como fato.
3. **Planejar antes de detalhar.** Ordene desbloqueios, deadlines, saves, pontos sem retorno e atividades acumuláveis. Mostre os avisos antes de perder a oportunidade. Distinga o mínimo teórico de campanhas da rota recomendada; não imponha quatro etapas ou uma segunda campanha por padrão. Explique dificuldade obrigatória, online, cooperação, aleatoriedade e condições de mundo/save quando relevantes e confirmadas.
4. **Escrever cada conquista.** Diga o que conta, como preparar, onde/quando executar, como confirmar e como repetir/recuperar uma falha quando houver método conhecido. Colecionáveis precisam de uma rota/checklist ou referência específica que a forneça; desafios precisam da sequência e da condição de sucesso. A platina explica a conclusão do grupo base. Não preencha com passos genéricos repetidos nem estenda troféus automáticos artificialmente.
5. **Acrescentar apoio visual útil.** Use ícones oficiais como identificação. Para localização, puzzle, rota ou execução difícil, procure imagem contextual verificável e/ou vídeo específico do YouTube. Confira edição, objetivo e capítulo; não invente timestamps, canais ou URLs. Vídeo complementa o texto. Se a conferência foi apenas de título/descrição, registre essa limitação, inclusive gravações de outra plataforma. Não incorporar, baixar ou reproduzir música dos vídeos. Preserve spoilers em textos e rótulos acessíveis.

Use a [revisão editorial](references/quality.md) para julgar o conteúdo. Leia o [contrato de publicação](references/publication.md) ao preparar ou alterar arquivos locais; ele aponta para os validadores e comandos existentes.

## Conferir antes de publicar

Faça uma segunda leitura orientada a falhas: procure um requisito que torne a rota impossível, um perdível avisado tarde, uma condição online omitida, uma edição incompatível ou uma estratégia que só repita o requisito. Releia todos os troféus, com atenção especial aos difíceis, perdíveis e dependências da rota.

Bloqueie publicação como guia completo se faltar identidade da lista, cobertura base, instrução essencial ou evidência de um requisito crítico. Correções de formato não resolvem essas falhas. Uma incerteza não crítica pode ficar explícita em `warning`, com fonte e efeito prático. Registre a revisão realizada e as lacunas sem criar um selo de "100% verificado" nem alegar teste em console.

Valide o arquivo, publique quando o pedido autorizar, execute os checks pertinentes e confira a interface: guia salvo, origem, cobertura, uma estratégia difícil e spoilers. Ao atualizar, confirme que etapa, filtro e progresso continuam preservados. Não confunda testes locais com pesquisa externa ou corrida completa de gameplay.

Finalize com jogo/edição, cobertura, revisão, fontes consultadas e limites relevantes. Atualize `docs/GUIDES.md`, `docs/STATUS.md` e `docs/SESSION_LOG.md` com evidência pública. Não leia/exiba `.env`, dados de autenticação ou progresso pessoal em artefatos versionados.

## Exemplo de pedido

> Use $platina-roadmap para pesquisar e publicar o guia de [jogo e edição] no Platina, sem API paga. Confira todos os troféus base pela PSN, monte a rota com perdíveis e saves, explique cada conquista e inclua vídeos quando ajudarem na execução. Revise as estratégias contra as fontes e registre o que não foi possível confirmar.
