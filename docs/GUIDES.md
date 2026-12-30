# Guias pesquisados nesta sessão

Publicados localmente em 29/12/2026, sem chamadas à API de geração. O texto é editorial próprio a partir de requisitos da PSN e pesquisa de mecânicas; os artigos externos são referências, não cópias integrais. Fontes específicas ficam junto das estratégias e no fim de cada guia.

| Jogo | Edição | NPWR | Base | Etapas |
| --- | --- | --- | --- | --- |
| Sonic X Shadow Generations | PS5 | NPWR39259_00 | 41 | 4 |
| Grand Theft Auto VI | PS5 | NPWR21085_00 | 55 | 4 |
| Persona 5 Royal | PS5 | NPWR25017_00 | 53 | 4 |
| Amnesia: The Bunker | PS4 compatível com PS5 | NPWR36053_00 | 42 | 4 |
| Minecraft: PlayStation®5 Edition | PS5 | NPWR41319_00 | 51 | 4 |

Os snapshots de `data/roadmaps/` contêm definições públicas dos jogos e ícones, sem conta ou progresso pessoal. O endpoint de guias publicados lê somente bundles validados contra esses snapshots. No navegador, os guias se juntam aos dados já salvos e não substituem as conquistas importadas.

## O que a validação comprova

IDs, nomes, tipos, imagens e cobertura exata do grupo base são conferidos contra a consulta PSN. Cada nova conquista tem pelo menos dois passos e uma referência; as difíceis têm orientação ampliada. Spoilers oficiais e editoriais permanecem protegidos. Pacotes de expansão não fazem parte desta cobertura.

A validação não comprova uma corrida completa de jogabilidade. Dificuldade e duração são estimativas editoriais. Atualizações podem mudar mecânicas e invalidar estratégias; não prometa uma platina garantida.

## Pontos que merecem revisão

- GTA VI: fontes em atualização, condições divergentes de Personal Best e eventos sobrenaturais, relatos de contador travado em Actions Speak Louder. O checklist interno da versão instalada prevalece em caso de discrepância.
- Persona 5 Royal: calendário e escolhas podem fechar o terceiro semestre. Maruki, Strength, provas e atividades precisam de planejamento e saves anteriores.
- Amnesia: códigos e certos recursos variam por campanha; há relatos de falha em notas e objetivos de combate. As campanhas com restrições devem começar com a condição preservada desde o início.
- Minecraft: manter mundo elegível para troféus e distinguir Bedrock PS5 de Java/Legacy. A duração de 100 dias impede tratar um mundo novo como uma platina instantânea; relatos em mundos importados não são correções universais.

Para atualizar, edite o módulo `.research.mjs`, incremente `revision`, publique pelo comando do [runbook](RUNBOOK.md) e rode `npm run check`. Uma revisão maior é carregada na próxima abertura da interface sem apagar o progresso da biblioteca.

## Vídeos de apoio

A revisão `2026-12-29.3` dos cinco guias acrescenta vídeos em 45 conquistas: Sonic 9, Persona 5 Royal 5, Minecraft 8, Amnesia 11 e GTA VI 12. O guia demonstrativo de Ghost of Tsushima tem mais cinco conquistas com apoio visual; continua sendo uma seleção de oito troféus, sem cobertura integral.

`data/roadmaps/_videos.mjs` mantém a curadoria dos guias publicados por ID exato de troféu. O exemplo usa `src/ghost-videos.mjs`. Os links são vídeos específicos do YouTube; capítulos com tempo só são usados quando o autor os publicou. A interface mostra título editorial, canal quando confirmado, edição e observação, dentro do detalhe da conquista. O conteúdo permanece oculto enquanto os spoilers estiverem protegidos.

A conferência foi de título e descrição públicos, não reprodução integral ou teste em console. Gravações PS4 de Royal/Ghost, Sonic original e Minecraft Bedrock estão identificadas para não sugerir que toda gravação é PS5 atual. Não adicionar vídeo de outro jogo/expansão, lista de busca, demonstração de comandos que desative troféus ou promessa de correção garantida. Links abrem externamente com proteção de nova aba; o site não incorpora players nem faz download dos vídeos.
