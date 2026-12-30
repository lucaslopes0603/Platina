# Operação local

## Comandos

| Comando | Efeito |
| --- | --- |
| `npm install` | Instala dependências |
| `npm run setup` | Insere configuração no próprio Terminal, segredos ocultos |
| `npm run setup:rawg` | Pede somente a chave RAWG; preserva PSN, OpenAI e demais configurações |
| `npm run doctor` | Checa presença e proteção da configuração; não usa rede |
| `npm run doctor:rawg` | Valida somente RAWG com uma consulta PS5; não chama PSN nem OpenAI |
| `npm run doctor -- --live` | Testa autenticação/acesso aos serviços configurados; sem geração de texto |
| `npm run doctor -- --live-ai` | Testa busca e JSON estruturado com uma chamada cobrada |
| `npm run dev` | Inicia interface e API em `http://localhost:5173` |
| `npm run build` e `npm start` | Gera e executa a versão de produção local |
| `npm run context` | Mostra estado, mapa e configuração booleana; sem segredos |
| `npm run docs:check` | Confere arquivos e links locais da documentação |
| `npm run check` | Documentação, testes unitários e build |
| `npm run roadmap:prepare -- "Nome exato do jogo"` | Obtém da PSN somente a lista pública base para uma pesquisa local |
| `npm run roadmap:prepare -- "Nome exato" --np-id NPWR00000_00` | Consulta uma lista pública conhecida e confere título e plataforma; substitua pelo NPWR verificado |
| Acrescentar `--ps4` ao preparador | Usa o serviço PS4 e identifica a edição como compatível com PS5; não a apresenta como nativa PS5 |
| `npm run roadmap:publish -- nome-do-jogo` | Valida e publica uma pesquisa local já escrita; não chama API de IA |
| `npm run skill:install` | Instala a skill por link em `$CODEX_HOME/skills` ou `~/.codex/skills` |
| `npm run skill:install:roadmap` | Instala a skill dedicada `platina-roadmap` por link para o repositório |

## Reiniciar e testar

Após alterar `.env` ou código do servidor, pare com Ctrl+C no Terminal do servidor e rode `npm run dev` novamente. Não inicie outra instância sobre a porta em uso. Confirme o status no site, importe sua PSN e teste um jogo antes de gerar vários guias.

Se esta sessão de agente não tiver permissão de rede, o diagnóstico local funciona; o diagnóstico remoto precisa de execução autorizada ou do Terminal do usuário. Nunca desative TLS ou exponha tokens para diagnosticar uma falha.

## Recuperar falhas

| Sintoma | Ação |
| --- | --- |
| PSN recusou autenticação | Refaça login Sony e atualize NPSSO pelo setup; reinicie |
| Perfil não encontrado | Use ID online, não e-mail; confira privacidade e rede |
| API sem créditos (`credit_balance_exhausted`) | Confira saldo na organização da chave e eventual benefício Pro/Business; não trate como limite temporário |
| Chave recusada | Gere chave no projeto correto, ajuste permissões e atualize pelo setup |
| Modelo indisponível | Confira acesso com doctor e a documentação; escolha outro explicitamente |
| Pesquisa não terminou | Leia o erro do site; não atribua sucesso ao cache ou a um exemplo |
| Porta ocupada | Pare a instância anterior, ou use `PORT` no `.env` e reinicie |
| Biblioteca desapareceu | Confirme navegador e endereço: localhost e 127.0.0.1 têm localStorage separado |
| Conquista nova não apareceu | Use Atualizar conquistas e confira a data/erro da faixa. Se ainda ausente na PSN, sincronize os troféus no console antes de consultar de novo |

## Jornada e testes de navegador

Exporte a jornada pelo botão nas configurações antes de limpar dados do navegador. Essa exportação não contém as chaves do servidor. O arquivo `.env` precisa de tratamento privado separado.

Com o servidor em execução, instale Chromium com `npx playwright install chromium` e execute `node scripts/browser-test.mjs`. Alternativamente, defina `CHROME_PATH` com o caminho do executável. A automação usa um contexto isolado e não altera a biblioteca pessoal aberta no seu navegador.

A suíte de interface simula a indisponibilidade das integrações e desativa chamadas externas nesse contexto; ela não deve gastar saldo nem importar uma conta real. As verificações diretas de erro por falta de credencial só rodam quando a configuração real está ausente. Essa simulação não valida autenticação: a evidência de integração real é separada no histórico.

## Versionamento no GitHub

O código está em [Platina](https://github.com/lucaslopes0603/Platina), branch `main`. A pasta original já tem `origin` configurado e acompanha `origin/main`. Antes de enviar alterações, execute `git status`, revise o diff e rode as verificações pertinentes. Faça commit dos arquivos da tarefa e use `git push`.

Em outra máquina, clone o repositório, execute `npm ci` e configure as integrações pelo `npm run setup` no próprio Terminal. `.env`, dependências, build, logs e resultados locais ficam ignorados; apenas `.env.example` é versionado. Progresso e anotações no localStorage exigem a exportação da jornada, independentemente do clone. Enviar o código ao GitHub não hospeda o servidor nem transporta as credenciais.

## Atualização de conquistas

Perfil conectado e servidor configurado habilitam a atualização automática na abertura, retorno à aba/rede e ciclos de 5 minutos com a página visível. Há proteção de 60 segundos contra consultas automáticas repetidas. O botão Atualizar conquistas consulta sem esse intervalo e não duplica uma requisição em andamento. A data só muda quando chega uma resposta válida; erro ou importação parcial ficam visíveis e o progresso anterior dos jogos não retornados é mantido.

Se uma conquista já aparece no console mas continua ausente na consulta, use Troféus → botão de opções → Sincronizar com a PlayStation Network no PS5 e consulte novamente, conforme o [suporte oficial PlayStation](https://www.playstation.com/pt-br/support/games/how-to-earn-trophies-on-playstation--consoles/). O site lê a rede; não força a sincronização do console nem desbloqueia conquistas.
