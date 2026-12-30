# Prompts próprios do Platina

Adapte os campos entre colchetes ao pedido real e retire o que não se aplicar. Estes são prompts para o agente de desenvolvimento; não substituem automaticamente o prompt do produto.

## Retomar uma sessão

```text
Use $platina-project. Leia AGENTS.md e execute npm run context na raiz do Platina.
Meu objetivo agora é [objetivo]. Confirme o estado pelo código e pelos testes
relevantes. Continue a partir do que existe, preserve as decisões confirmadas
e resolva a tarefa. Ao encerrar, registre evidência e próximo passo em STATUS
e SESSION_LOG, sem incluir dados privados.
```

## Implementar uma funcionalidade

```text
Use $platina-project para implementar [comportamento] em [fluxo do usuário].
O jogador deve conseguir [ação observável] e ver [resultado].
Preserve [comportamentos existentes relevantes]. Considere vazio, carregamento,
erro e retomada do progresso quando esses estados fizerem parte do fluxo.
Critério de conclusão: [exemplo verificável]. Inspecione o contrato atual,
implemente, valide o comportamento e atualize a documentação afetada.
```

## Conectar ou diagnosticar a PlayStation

```text
Use $platina-project para [conectar/diagnosticar] a PSN no Platina.
Use o doctor para verificar a configuração sem mostrar segredos. O usuário
insere NPSSO no próprio Terminal pelo setup. Não confunda e-mail e ID online.
Valide uma importação real se houver credencial e permissão de rede; confira
grupo base, edição PS5, troféus conquistados e importações parciais. Registre
somente status e evidência não sensível. Se houver bloqueio, explique o passo
exato necessário sem declarar a conta conectada.
```

## Gerar um roadmap real para um jogo

```text
Use $platina-project. Quero gerar no Platina o roadmap de [jogo e edição PS5],
com estilo [balanced/efficient/spoilerfree]. Use o fluxo real do servidor e a
lista importada da PSN quando disponível. Verifique primeiro a configuração;
não substitua a chamada real por um guia escrito no chat. Confirme cobertura
da lista base, etapas úteis, fontes, perdíveis, spoilers e estratégia de pelo
menos uma conquista difícil. Não faça geração em lote.
```

## Revisar a qualidade de um roadmap

```text
Use $platina-project para revisar [guia/artefato] de [jogo e edição PS5].
Compare com a lista oficial e com as fontes efetivamente consultadas.
Identifique lacunas, passos vagos, requisitos de DLC indevidos, spoilers
e imagens sem correspondência. Separe fatos confirmados de incertezas.
Corrija o guia ou a implementação apenas dentro de [escopo autorizado].
Relate problemas concretos e a evidência usada.
```

## Preparar um guia sem créditos de API

```text
Use $platina-project para pesquisar [jogo PS5] nesta sessão e publicar no
Platina sem chamar API de geração paga. Prepare a lista pública com
roadmap:prepare, confira requisitos e fontes com as ferramentas da sessão
e escreva o guia local em data/roadmaps/. Use source: session-research,
valide a cobertura oficial e publique com roadmap:publish. Não salve perfil
ou progresso pessoal nos arquivos. Confira o guia em Meus roadmaps e deixe
explícito que novos guias dependem de pesquisa assistida, não de geração
automática do site.
```

## Evoluir o prompt de produção

```text
Use $platina-project para melhorar o prompt de geração em
server/prompts/roadmap.mjs. O problema observado é [falha e exemplo não privado].
Preserve schema e contrato, a menos que a correção exija mudança explícita.
Atualize a versão, reproduza a falha e avalie cobertura e utilidade da saída.
Sem credenciais, teste a construção do pedido e os validadores e declare
a avaliação externa como pendente.
```

## Revisar interface e acessibilidade

```text
Use $platina-project para ajustar [tela/fluxo] conforme [problema observado].
Siga DESIGN.md. Valide desktop/mobile, teclado, foco, spoilers em nomes
acessíveis e persistência de filtros/etapas quando o progresso muda.
Preserve a identidade e o conteúdo confirmado. Mostre o resultado e registre
a evidência dos estados efetivamente testados.
```

## Fechar e preparar a próxima sessão

```text
Use $platina-project para registrar esta entrega no harness. Confira alterações,
testes executados e estado real das integrações. Atualize STATUS e SESSION_LOG;
atualize DECISIONS ou ARCHITECTURE somente se mudaram. Execute docs:check.
Entregue uma passagem curta com objetivo, o que funciona, pendências e próxima
ação. Não copie segredos nem dados de conta.
```
