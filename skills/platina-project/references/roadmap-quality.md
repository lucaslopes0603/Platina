# Qualidade de roadmaps PS5

O método dedicado está em [platina-roadmap](../../platina-roadmap/SKILL.md), com [critérios de revisão](../../platina-roadmap/references/quality.md) e [contrato de publicação](../../platina-roadmap/references/publication.md). Use essas referências para criar/revisar um guia; os princípios abaixo também orientam alterações no prompt do produto.

Quando o usuário pedir apoio visual, associe vídeos específicos do YouTube somente às conquistas que ganham com uma demonstração. Confira título/descrição, edição, objetivo e capítulo antes de gravar o link. Registre a limitação dessa conferência; não equivale a assistir ou testar toda a estratégia. Identifique gravações de outra plataforma e evite buscas genéricas, vídeos de outra expansão e métodos que desativem os troféus. Preserve o controle de spoilers também nos títulos dos links. Incremente a revisão dos guias republicados.

Use ao gerar, revisar ou alterar os prompts do produto. A referência de estrutura é `server/validation.mjs`; a de prompt é `server/prompts/roadmap.mjs`.

## Cobertura e origem

Confira jogo, edição e plataforma. Quando houver lista PSN, preserve IDs, nomes e tipos e cubra cada entrada exatamente uma vez. Não misture jogo base com DLC nem deduza uma platina onde ela não existe. Sem lista verificável, um erro claro é melhor que uma lista inventada.

Uma pesquisa real precisa ter sido executada; fontes na saída, por si só, não provam isso. Compare as páginas citadas com o requisito. Registre datas e conflitos. Não declare guias de IA revisados por humanos quando essa revisão não aconteceu.

## Um passo útil por conquista

O jogador precisa saber o que habilita a conquista, onde/como tentar e o que fazer se a tentativa falhar. Para desafios difíceis, inclua equipamento ou habilidade necessária, condições da tentativa, estratégia e um erro comum relevante. Não repita “explore tudo” para troféus diferentes. Use a mecânica real e deixe incertezas explícitas.

Estabeleça ordem entre campanha, tarefas secundárias, colecionáveis e limpeza. Destaque perdíveis e pontos sem retorno antes do momento relevante. Informe exigências online e de dificuldade quando comprovadas. Não force uma segunda campanha sem requisito confirmado.

## Imagens, spoilers e estimativas

Imagens devem representar o ícone, cenário ou desafio, com fonte. Arte de capa não comprova localização de um troféu. Imagem desconhecida pode ser `null`. Não reconstrua URLs por padrão de nome de arquivo.

Spoilers incluem títulos, descrições, passos e nomes acessíveis. Um botão “Troféu oculto” não deve anunciar o nome verdadeiro via aria-label. Tempo e dificuldade são estimativas com contexto, não garantias universais.

## Aceitação

Verifique estrutura, cobertura oficial, fontes e uma amostra das estratégias difíceis. Teste produto → geração → guia salvo → marcação/sincronização. Sem credenciais, registre somente o que os testes locais comprovam. JSON válido não basta para afirmar que o guia está correto.
