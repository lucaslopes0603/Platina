# Platina

Aplicação local para organizar jornadas de platina de PlayStation 5, com painel responsivo, biblioteca, favoritos, conquistas, anotações e roadmaps por pesquisa.

## Executar

Requer Node.js 22.13+ e npm.

```sh
git clone https://github.com/lucaslopes0603/Platina.git
cd Platina
npm ci
npm run dev
```

Abra http://localhost:5173. Para a versão otimizada, execute `npm run build` e `npm start`.

Código disponível no [repositório público do Platina](https://github.com/lucaslopes0603/Platina). As configurações locais e a jornada pessoal do navegador não fazem parte do repositório.

## Conectar suas contas e retomar o projeto

Execute `npm run setup` **no seu próprio Terminal** para inserir NPSSO e chave OpenAI com entrada oculta, sem expor os valores no chat. O `.env` é gravado com permissão 600 e fica ignorado. Enter preserva valores existentes. Depois execute `npm run doctor -- --live`, reinicie o servidor e conecte a PlayStation pelo site. A ID online é o nome público do perfil, não o e-mail.

O [guia de integrações](docs/INTEGRATIONS.md) explica login Sony, criação da chave e cobrança da API. `npm run doctor -- --live-ai` faz um teste mínimo de pesquisa com possível cobrança; o diagnóstico local `npm run doctor` não usa rede.

Para continuar em outra sessão, use `npm run context` ou leia o [índice de documentação](docs/INDEX.md). O [estado atual](docs/STATUS.md) distingue implementação de validação real. `npm run docs:check` verifica os links locais e `npm run check` reúne documentação, testes e build.

A [skill própria](skills/platina-project/SKILL.md) inclui [prompts reutilizáveis](skills/platina-project/references/prompts.md) para retomar, implementar, conectar PSN e revisar guias. Instale com `npm run skill:install`; depois use `$platina-project`. O prompt do produto, separado dessa skill, está em `server/prompts/roadmap.mjs`.

Para criar, atualizar ou revisar o guia de um jogo, use a [skill de roadmaps](skills/platina-roadmap/SKILL.md). Instale com `npm run skill:install:roadmap` e invoque `$platina-roadmap`. Ela orienta a pesquisa assistida nesta conversa, com lista PSN, estratégias, perdíveis e revisão de fontes; não é executada automaticamente pelo botão de geração do site.

## O que funciona imediatamente

- Catálogo local de 12 jogos, busca por nome, filtros e ordenação.
- Biblioteca com estados “Em andamento”, “Para jogar” e “Platinado”, favoritos e acompanhamento manual.
- Guia editorial de exemplo de Ghost of Tsushima com três etapas e oito conquistas selecionadas, imagens oficiais, spoilers protegidos e referências.
- Roadmaps salvos, anotações e exportação JSON da jornada. Dados persistidos neste navegador via localStorage.
- Três jogos com progresso ilustrativo, identificados como demonstração. Em Configurações, use “Apagar exemplos e começar do zero” para iniciar uma biblioteca pessoal.

## Ativar os serviços

Cinco guias podem ser abertos em **Meus roadmaps** sem adicionar cartão ou créditos de API: Sonic X Shadow Generations, GTA VI, Persona 5 Royal, Minecraft PS5 e Amnesia: The Bunker (PS4 compatível com PS5). Cada um tem 4 etapas, cobertura do grupo base PSN e fontes; veja [edições e limites da pesquisa](docs/GUIDES.md). Novos guias podem ser preparados nesta conversa. O botão de geração automática pela API continua exigindo saldo disponível.

Copie `.env.example` para `.env`, configure as integrações desejadas e reinicie o servidor. As chaves não são enviadas ao navegador, exportadas ou versionadas. A tela de configurações mostra a disponibilidade de cada serviço.

### PlayStation Network — prioridade desta versão

Use a [documentação de autenticação do psn-api](https://psn-api.achievements.app/authentication/authenticating-manually). A integração utiliza uma biblioteca independente, sem OAuth oficial oferecido pela Sony para esta aplicação.

1. Entre na sua própria conta em [PlayStation](https://www.playstation.com/).
2. No mesmo navegador autenticado, abra o endpoint de sessão indicado pela documentação: `https://ca.account.sony.com/api/v1/ssocookie`.
3. Coloque o valor privado `npsso` em `PSN_NPSSO` no `.env` local. Esse token dá acesso à sessão; trate-o como uma senha, nunca cole no chat nem no frontend.
4. Reinicie e clique em “Conectar PlayStation”. Informe sua ID online. O perfil e os troféus precisam permitir leitura pela conta autenticada.

A importação pagina a biblioteca, seleciona jogos PS5 e lê o grupo de troféus do jogo base separadamente de DLC. Nomes, ícones, requisitos e estado de cada troféu são importados. Ao reconectar, o progresso é sincronizado novamente. Jogos que não responderem são contabilizados como ignorados. O primeiro vínculo substitui os jogos demonstrativos. Uma sessão expirada pede atualização do token.

Com um perfil conectado, o site atualiza ao abrir, ao voltar à aba e a cada 5 minutos enquanto estiver visível e online. Retornos próximos respeitam um intervalo de 60 segundos; o botão **Atualizar conquistas** permite consultar imediatamente. A faixa mostra a última atualização. Falhas preservam os dados anteriores, e atualizações mantêm favoritos, fila, guias, anotações e a etapa/filtro abertos.

Não foi possível validar a importação contra uma conta real: nenhuma credencial foi fornecida. O código e os contratos foram conferidos contra a biblioteca e a documentação. Mudanças e restrições da API da Sony podem exigir manutenção.

### Pesquisa e geração de roadmaps

Defina `OPENAI_API_KEY`. `OPENAI_MODEL` usa `gpt-5.4-mini` por padrão e deve suportar Responses API, `web_search` e saída estruturada. A escolha foi conferida na documentação oficial; o acesso efetivo depende da conta. A pesquisa web é obrigatória e sua execução é conferida antes de salvar o guia. O prompt está separado e versionado em `server/prompts/roadmap.mjs`.

O servidor pesquisa a web, solicita todas as conquistas do jogo base e orienta o modelo a detalhar cada requisito, pré-requisito, estratégia, perdíveis e fontes. Se o jogo foi importado da PSN, o servidor compara o conjunto de IDs do resultado com a lista oficial e preserva nomes, ícones e tipos oficiais. Não aceita listas incompletas ou duplicadas nesse fluxo. Imagens externas devem vir das fontes pesquisadas; o modelo pode retornar `null` quando não houver imagem verificada. Os roadmaps gerados são identificados por data e permanecem sujeitos a revisão humana.

O servidor limita a geração simultânea e mantém um cache em memória. O navegador salva os guias prontos. Não há resposta de IA simulada: sem a chave, a ação fica indisponível e o guia editorial continua acessível. As chamadas têm custo na conta da OpenAI. A geração real não foi testada sem chave.

### Catálogo ampliado

Obtenha uma chave em [RAWG](https://rawg.io/apidocs) e defina `RAWG_API_KEY`. A busca consulta jogos da plataforma PS5 (`platforms=187`) sem expor a chave ao navegador. Os metadados de troféus desconhecidos permanecem vazios até pesquisa ou importação.

O catálogo local **não contém todos os jogos de PS5**. A busca externa retorna até 40 resultados por consulta; a cobertura depende da base RAWG. Não existe promessa de cobertura integral ou catálogo oficial Sony. Um jogo sem lista verificada não deve receber conquistas inventadas.

## Verificação

```sh
npm test
npm run build
```

Os testes unitários conferem IDs PSN, fontes válidas, cobertura da lista oficial e dados desconhecidos. Para o teste de navegador, com o servidor em execução:

```sh
npx playwright install chromium
CHROME_PATH=/caminho/do/chromium node scripts/browser-test.mjs
```

O teste de navegador cobre pesquisa, adicionar jogos, filtros, favoritos, roadmaps, spoilers, progresso persistente, anotações, navegação mobile, overflow e erros de API.

## Limites e próximos passos para publicação

Esta entrega executa no computador local, vinculada a `127.0.0.1`. Não há cadastro multiusuário, banco de dados compartilhado nem autenticação própria de aplicação. Antes de oferecer o serviço publicamente, implemente contas e sessões, armazenamento por usuário, proteção de segredos e cotas por usuário. Para uso pessoal, os dados atuais são locais ao navegador; a sincronização automática depende do site/servidor disponíveis e dos dados já enviados à PSN.

Imagens promocionais e ícones pertencem aos respectivos titulares. A procedência está em `public/images/SOURCES.json`. As fontes editoriais estão nos próprios guias. Projeto independente, sem vínculo com a Sony.
