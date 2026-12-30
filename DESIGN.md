---
name: Platina
description: Painel operacional para acompanhar jogos, troféus e roadmaps.
colors:
  accent: "#c6f46b"
  background: "#101211"
  sidebar: "#151814"
  surface: "#191c19"
  text: "#f0f1ee"
  muted: "#92988f"
  border: "#2b2e29"
  primary-ink: "#1d2810"
  primary-hover: "#d6ff87"
  secondary: "#242823"
  secondary-text: "#e5e8e1"
typography:
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  page-title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "32px"
    fontWeight: 750
    lineHeight: 1.25
    letterSpacing: "-1.2px"
  section-title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    letterSpacing: "-0.3px"
  button:
    fontFamily: "Manrope, sans-serif"
    fontSize: "11px"
    fontWeight: 750
  metric:
    fontFamily: "Manrope, sans-serif"
    fontSize: "32px"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "-1px"
rounded:
  control: "7px"
  field: "6px"
  tag: "4px"
  cover: "9px"
  panel: "10px"
  dialog: "14px"
spacing:
  button: "11px 17px"
  button-small: "8px 12px"
  main: "17px 36px 0"
  dialog: "28px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "{spacing.button}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-text}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "{spacing.button}"
---

# Design System: Platina

## Overview

**Creative North Star: "Biblioteca pessoal de conquistas"**

Painel operacional para consulta durante ou entre sessões de jogo, frequentemente à noite. Grafite esverdeado reduz luminosidade; texto marfim mantém legibilidade e verde limão identifica ações e progresso.

A informação principal está em frases e capas reconhecíveis. Ícones Lucide com traço consistente acompanham arte oficial dos jogos com procedência registrada. A barra de progresso conecta biblioteca e guia.

**Key Characteristics:**
- Densidade operacional com hierarquia compacta.
- Grafite esverdeado, texto marfim e verde limão funcional.
- Capas oficiais reconhecíveis e progresso numérico.
- Estados explícitos de demonstração e integração.

## Colors

Superfícies escuras esverdeadas sustentam o conteúdo; o destaque identifica ações e progresso.

### Primary
- **Verde limão** (`accent`): ação principal, progresso, foco e navegação selecionada. Botão principal usa `primary-ink` e clareia para `primary-hover` no hover.

### Neutral
- **Grafite** (`background`): fundo da aplicação.
- **Grafite da navegação** (`sidebar`): sidebar fixa.
- **Superfície** (`surface`): valor declarado no CSS; painéis também usam tons locais esverdeados.
- **Marfim** (`text`): texto principal.
- **Cinza vegetal** (`muted`): token secundário; componentes usam variações locais conforme contexto.
- **Borda vegetal** (`border`): token de borda; divisórias também usam variações locais.
- **Controle secundário** (`secondary`, `secondary-text`): ações complementares.

**The Functional Accent Rule.** Use verde limão para ação, seleção, foco e progresso.

## Typography

Manrope hospedada localmente, pesos 400–800, com fallback sans-serif. Títulos compactos e dados com números tabulares; não há segunda família tipográfica.

### Hierarchy
- **Page title:** `page-title` define a base; o título da página varia entre 27 e 37 px nos breakpoints existentes.
- **Section title:** `section-title` define a base; seções variam por contexto e largura.
- **Body:** `body` define a raiz; textos operacionais geralmente usam 10–13 px, com metadados menores em regiões densas.
- **Button:** `button` mantém rótulos compactos e fortes.
- **Metric:** `metric` aplica números tabulares nos indicadores; títulos e valores têm tracking negativo.

## Layout

Sidebar de 236 px e cabeçalho de 81 px na base. Área principal com largura máxima de 1660 px, padding base `main` e dashboard em duas colunas (`minmax(0, 1fr) 290px`, gap de 26 px). Biblioteca do painel com três colunas; coleção com quatro.

Em 1200 px a sidebar passa a 205 px e a coleção usa três colunas. Em 1000 px o painel lateral passa para baixo do conteúdo. Em 760 px a sidebar torna-se um menu lateral, o workspace perde a margem esquerda e o cabeçalho mede 68 px. Em 480 px métricas e biblioteca usam duas colunas; o painel lateral usa uma coluna. Em 1550 px a sidebar mede 250 px e o painel lateral 320 px.

## Elevation & Depth

Bordas discretas e camadas tonais separam regiões. Gradientes escuros sobre a arte preservam a leitura do jogo em andamento. Sem sombras luminosas.

### Shadow Vocabulary
- **Popover:** `0 18px 35px #0008` em notificações.
- **Dialog:** `0 25px 80px #0009` em diálogos, com backdrop `#050a06c9` e blur de 6 px.
- **Toast:** `0 7px 25px #0008` em confirmações.

Movimento: botões e links transitam em 0,2 s; capas aproximam para `scale(1.055)` em 0,6 s; progresso muda em 0,6 s com `cubic-bezier(.16,1,.3,1)`. `prefers-reduced-motion` desliga transições e animações.

## Shapes

Controles usam `control`, campos usam `field`, tags usam `tag`, capas usam `cover`, painéis usam `panel` e diálogos usam `dialog`. Divisórias e contornos têm 1 px. Avatares, favoritos e indicadores de status são circulares. Capas e heróis recortam conteúdo com `overflow: hidden`.

## Components

- **Buttons:** altura mínima de 42 px, variante pequena de 34 px e ícone opcional. Primário em verde limão; secundário com contorno `#373c31`, hover `#30362a` e borda `#566047`. Botões pressionados descem 1 px. Desabilitados usam opacidade de 0,45 e cursor de indisponibilidade.
- **Navigation:** itens com altura mínima de 45 px, padding de 13 px e raio de 7 px. Seleção usa fundo `#c6f46b10` e texto verde limão; hover usa `#242b1d`. No celular, a navegação fechada é inerte; aberta, prende o foco, fecha com Escape e devolve o foco ao botão de menu.
- **Chips:** tags de 8 px, peso 750, padding de 5 × 8 px e raio de 4 px. Variante verde usa fundo `#c6f46b13`; plataforma e estado têm variações próprias.
- **Inputs:** campos de diálogo com fundo `#121b0e`, borda `#435437`, texto `#e1ecd7`, raio de 6 px e padding de 12 × 13 px. Labels acima dos campos. Busca tem atalho Cmd/Ctrl+K e estados vazios.
- **Game cards:** arte oficial recortada, plataforma e favorito sobre a capa, nome, edição, contagem e progresso abaixo. CTA da capa aparece no hover e em `focus-within`.
- **Progress:** trilho de 4 px, ou 3 px nas capas, fundo `#7482633d` e preenchimento verde limão com raio de 4 px. Porcentagem e contagem acompanham a barra.
- **Dialogs:** painel de até 540 px, raio de 14 px e padding de 28 px. Prendem o foco, fecham com Escape e devolvem foco ao acionador.
- **Feedback:** favoritos respondem de imediato; toasts confirmam ações. Troféus ocultos exigem revelação explícita e mantêm o rótulo acessível “Troféu oculto” antes da revelação. Demonstração e integrações indisponíveis têm estados identificados e explicação.

Foco global visível usa contorno de 2 px em verde limão com afastamento de 4 px. A busca aplica o contorno no campo composto via `focus-within`, com afastamento de 3 px e borda verde limão.

## Do's and Don'ts

### Do:
- **Do** use verde limão para ação, seleção, foco e progresso.
- **Do** mantenha números tabulares nos indicadores.
- **Do** registre a procedência dos ativos raster em `public/images/SOURCES.json`.
- **Do** identifique demonstração e disponibilidade de integrações.
- **Do** respeite `prefers-reduced-motion`.

### Don't:
- **Don't** use sombras luminosas decorativas.
- **Don't** revele troféus ocultos sem ação explícita.
- **Don't** apresente progresso de demonstração como importação real da PSN.
- **Don't** remova a procedência da arte oficial.

Capturas e evidências de revisão ficam em `.impeccable/review/`. Tokens acima refletem `src/styles.css`; valores locais e overrides responsivos continuam descritos nas seções correspondentes.
