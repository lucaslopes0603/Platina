# Publicar no contrato atual do Platina

Trabalhe na raiz do repositório. Consulte o código antes de assumir que o contrato continua igual:

- [Validação e schema](../../../server/validation.mjs).
- [Preparação da lista pública](../../../scripts/prepare-roadmap.mjs).
- [Publicação local](../../../scripts/publish-roadmap.mjs).
- [Arquitetura e identidade](../../../docs/ARCHITECTURE.md).
- [Guias existentes e limites](../../../docs/GUIDES.md).

## Lista e artefatos

```sh
npm run roadmap:prepare -- "Nome exato do jogo"
```

O preparador busca a lista usando a integração PSN. Se já houver NPWR público verificado, acrescente `--np-id NPWR…`; não execute o placeholder literalmente. `--ps4` serve à edição explicitamente identificada como PS4 compatível com PS5. Confirme o resultado antes de escrever estratégias. Não substitua um snapshot existente sem necessidade nem salve respostas privadas da conta.

Arquivos em `data/roadmaps/`:

| Arquivo | Conteúdo |
| --- | --- |
| `<slug>.psn.json` | Definições públicas do jogo e grupo base, sem perfil/progresso |
| `<slug>.research.mjs` | Pesquisa original; `default` é o roadmap e `publishedGame` é o jogo da mesma identidade do snapshot |
| `<slug>.guide.json` | Bundle gerado pelo publicador após validar; não editar como fonte |

Use o snapshot para `psn-{trophyId}`, nomes, tipos e ícones. Preserve `trophyHidden` e spoilers editoriais. No guia, inclua resumo, avisos, estimativas contextualizadas, perdíveis, campanhas, etapas, estratégias e fontes. As estratégias locais incluem `references: [{title, url}]` por conquista, além das fontes gerais. Não invente um campo como se a interface já o exibisse; metadados adicionais de autoria só são aceitáveis quando compatíveis com o publicador/leitor atual.

Metadados locais: `source: session-research`, `preview: false`, `officialList: true` quando a lista foi conferida, `authoredAt`/`generatedAt` reais e `revision` nova ao atualizar. Confira a ordem de comparação de revisões no cliente antes de escolher uma identificação. Nunca copie a revisão antiga para uma entrega alterada.

O helper `_authoring.mjs` existente contém data e revisão padrão da primeira entrega. Se reutilizá-lo, confira os metadados finais e defina as datas/revisão corretas no módulo antes de publicar. Não altere o histórico dos outros guias para adequar um guia novo.

Vídeos locais usam `videos: [{title, url, channel, edition, note, checkedAt, verification}]`; `verification: title-description` é a evidência atualmente usada na curadoria por metadados. URLs precisam ser HTTPS de vídeos específicos do YouTube, não buscas. O schema da API paga não contém todos os campos editoriais locais: não transfira esta skill automaticamente para o prompt do servidor.

## Publicação e conferência

```sh
npm run roadmap:publish -- slug-do-jogo
npm run check
```

Substitua o slug pelo artefato real. O publicador valida contra o snapshot, exige origem correta e grava o bundle público. Ele não verifica se as referências sustentam a estratégia: conclua a revisão editorial antes desse comando.

No site, confira o guia em Meus roadmaps e abra uma conquista difícil com fontes/apoio visual. Verifique spoilers, origem, grupo base e preservação do progresso existente. Para mudanças de interface, confira também mobile e teclado. Se algum desses testes não puder ser executado, registre a lacuna em vez de declarar sucesso.

Atualize o harness sem identificadores pessoais. Não é necessário reiniciar o servidor para cada bundle publicado: confirme o comportamento atual de leitura e recarregue a página quando necessário. Não use uma chamada paga como teste desse fluxo.
