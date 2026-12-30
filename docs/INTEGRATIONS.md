# Conectar PlayStation e ativar roadmaps

## 1. Obter o token Sony e a ID online

1. Entre na sua conta em [PlayStation](https://www.playstation.com/), usando o seu navegador habitual.
2. No mesmo navegador autenticado, abra a [página de sessão Sony](https://ca.account.sony.com/api/v1/ssocookie).
3. A resposta deve conter um campo `npsso`. Copie somente o valor, sem aspas, para inseri-lo no Terminal. Não cole a resposta no chat.
4. Abra seu perfil PlayStation e copie a **ID online**, o nome público do perfil. O endereço de e-mail é outro identificador e não funciona nesse campo.

Este fluxo segue a [autenticação manual do psn-api](https://psn-api.achievements.app/authentication/authenticating-manually). NPSSO dá acesso à sessão: não compartilhe nem inclua em screenshots. Se a página Sony retornar erro, confirme o login no mesmo navegador ou tente outro, conforme a documentação da biblioteca. A integração é independente e não tem vínculo com a Sony.

## 2. Criar a chave de projeto da OpenAI

1. Entre na [plataforma da OpenAI](https://platform.openai.com/).
2. Use ou crie um projeto para o Platina. Confira a organização/projeto selecionados antes de criar a chave.
3. Acesse a [cobrança da API](https://platform.openai.com/settings/organization/billing/overview) e confira o saldo da organização da chave. Pro e Business elegíveis podem [resgatar créditos de API da assinatura](https://developers.openai.com/api/docs/guides/chatgpt-api-credits) antes de comprar créditos; é necessário ativar o benefício e vincular a organização correta. Plus não inclui esses créditos de API. Se não houver benefício disponível, configure o pagamento/créditos da API. Os sistemas de cobrança são separados; não é necessário contratar ChatGPT para usar a API.
4. Em [API keys](https://platform.openai.com/api-keys), crie uma chave, por exemplo `Platina-local`. A chave é exibida por inteiro somente na criação; guarde-a em local privado.
5. Garanta acesso ao modelo escolhido, leitura do modelo para o diagnóstico e criação de Responses para a pesquisa. Se usar uma chave com permissões restritas, confira essas permissões no projeto.

Referências: [primeiros passos](https://developers.openai.com/api/docs/quickstart), [chaves da API](https://help.openai.com/en/articles/4936850-where-do-i-find-my-openai-api-key), [modelo padrão](https://developers.openai.com/api/docs/models/gpt-5.4-mini). Custos de pesquisa e geração variam com tokens e chamadas de busca; este projeto não fixa um preço por roadmap.

## 3. Inserir localmente

No seu próprio Terminal:

```sh
cd caminho/para/Platina
npm run setup
```

Cole NPSSO e chave OpenAI quando solicitados. A entrada é oculta: não aparecem caracteres nem o valor digitado. Enter pula uma integração ou mantém o valor existente. RAWG é opcional neste momento. Informe a ID online quando solicitada. O assistente preserva outras configurações e grava `.env` com permissão 600. Não há chave Sony de desenvolvedor a criar neste fluxo: usa-se o NPSSO da própria sessão.

O modelo padrão de uma configuração nova é `gpt-5.4-mini`, com suporte documentado a `web_search` e saída estruturada. `OPENAI_MODEL` explícito é preservado. Não coloque chaves em variáveis `VITE_*`: elas seriam destinadas ao frontend.

## 4. Validar e conectar

```sh
npm run doctor -- --live
```

Esse comando verifica os serviços configurados sem exibir segredos. A consulta ao modelo confirma chave e acesso, mas não confirma créditos para gerar texto. O teste completo mínimo de ferramenta e saída estruturada é separado e pode ser cobrado:

```sh
npm run doctor -- --live-ai
```

Depois reinicie `npm run dev`. Abra [Platina local](http://localhost:5173), clique em **Conectar PlayStation**, informe sua ID online e importe. Em um jogo importado, use **Pesquisar novo roadmap**. Confira uma lista base completa, fontes e estratégia antes de repetir para outros jogos. Não é preciso rodar o teste mínimo se você preferir validar diretamente pela primeira geração completa no site.

## 5. Catálogo ampliado opcional

1. Abra [RAWG API](https://rawg.io/apidocs) e clique em **Get API Key**. Entre na conta ou escolha **Sign up** para criar uma.
2. Escolha o plano **Free**, destinado a projetos pessoais e não comerciais. A página consultada em 2026-12-30 informa até 20 mil requisições por mês e exige link para RAWG nas páginas que usam seus dados. O cadastro público pede e-mail, usuário e senha, sem campo de cartão; a etapa de emissão da chave após login não foi validada nesta sessão.
3. Se forem solicitados dados do projeto, use nome `Platina`, descrição de catálogo pessoal de jogos PS5 e a URL pública do [repositório](https://github.com/lucaslopes0603/Platina).
4. Copie somente a chave e, no próprio Terminal dentro da pasta do projeto, execute:

```sh
npm run setup:rawg
npm run doctor:rawg
```

O primeiro comando pede **apenas RAWG**, com entrada oculta, e preserva PSN, OpenAI, modelo e outras configurações. Enter sai sem alterar o arquivo. Também funciona `npm run setup -- --rawg`. Não envie a chave no chat nem a coloque em argumentos de comando.

O segundo faz uma consulta ao catálogo PS5 para validar a chave e a resposta. Não chama PSN ou OpenAI; consome uma consulta da cota RAWG. Depois pare o servidor com Ctrl+C e execute `npm run dev` novamente para carregar a chave. Não é preciso reconectar a conta PlayStation.

O rodapé do site inclui link ativo para RAWG. Sem a chave, a PSN importada e os guias existentes continuam disponíveis, e o catálogo editorial tem 12 jogos. RAWG fornece busca/capas/metadados, não gera roadmaps e não substitui a lista de troféus PSN. A integração não garante cobertura integral de todos os lançamentos.

## Informação segura para trazer ao chat

Pode informar “configurei o NPSSO”, “a chave foi salva” ou a mensagem de erro controlada do doctor/site. Não envie `.env`, tokens, chave inteira, respostas brutas de autenticação ou imagens da página de sessão Sony.

## Saldo esgotado e benefício de assinatura

HTTP 429 com código `credit_balance_exhausted` e tipo `insufficient_quota` indica falta de saldo/cota; aguardar um minuto não resolve esse erro. Resgate um benefício elegível ou adicione créditos na organização da chave. Não repita a geração enquanto o saldo não estiver disponível.

Para Pro/Business elegíveis, o benefício pode ser ativado em ChatGPT → Configurações → Cobrança, ou na cobrança da API. Confirme a organização destinatária e confira a concessão em Credit grants. A elegibilidade documentada inclui assinatura paga ativa há pelo menos sete dias, titularidade da assinatura/workspace e da organização API e mesmo e-mail no vínculo. Créditos têm validade e limites; a disponibilidade concreta deve ser conferida na conta do usuário.
