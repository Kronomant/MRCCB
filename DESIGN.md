---
name: "Gestão da Obra da Piedade"
description: "Sistema observado na aplicação Chakra UI, com extensão para relatórios anuais."
colors:
  canvas-light: "#ffffff"
  canvas-dark: "#1b1b1f"
  soft-light: "#f8f8f8"
  soft-dark: "#222222"
  muted-light: "#f2f2f2"
  muted-dark: "#282828"
  ink-light: "#222222"
  ink-dark: "rgba(255, 255, 255, 0.87)"
  report-blue-light: "#2463a6"
  report-blue-dark: "#7ab8f5"
  comparison-light: "#6e7785"
  comparison-dark: "#c4c9d1"
  warning-light: "#8a4b0f"
  warning-dark: "#efb66f"
  report-border-light: "#e2e5e9"
  report-border-dark: "#3b3e45"
  report-muted-light: "#626872"
  report-muted-dark: "#b4b7bf"
  selection-light: "#dbeafe"
  selection-dark: "#14204a"
  selection-ink-light: "#173da6"
  focus-blue: "#3b82f6"
typography:
  page-title:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"'
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.375
  section-title:
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  metric:
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.025em"
  metric-narrow:
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.025em"
  body:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
    fontSize: "0.875rem"
    lineHeight: 1.6
  filter-label:
    fontSize: "0.8125rem"
    fontWeight: 500
  note:
    fontSize: "0.75rem"
rounded:
  md: "0.375rem"
  lg: "0.5rem"
  xl: "0.75rem"
  dashboard-filter: "10px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "7": "1.75rem"
  "8": "2rem"
components:
  button-outline:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "2.25rem"
  button-ghost:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "2.25rem"
  button-solid:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "2.25rem"
  report-select:
    backgroundColor: "{colors.canvas-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 0.625rem"
  report-search:
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 0.625rem 0 2rem"
  navigation-selected:
    backgroundColor: "{colors.selection-light}"
    textColor: "{colors.selection-ink-light}"
    rounded: "{rounded.md}"
    padding: "0.5rem"
  chart-panel:
    rounded: "{rounded.xl}"
    padding: "1.25rem"
  annual-metric:
    typography: "{typography.metric}"
  report-table:
    rounded: "{rounded.lg}"
---

# Design System: Gestão da Obra da Piedade

## Overview

**Creative North Star:** Não estabelecido. Este registro descreve o sistema existente, sem atribuir uma metáfora ou preferência estética nova ao usuário.

A aplicação usa Chakra UI, tipografia sans serif e superfícies neutras com temas claro e escuro. A extensão anual mantém o cabeçalho, os controles compactos, a navegação lateral e a preferência de tema da aplicação. Hierarquia vem de tamanho, peso, espaçamento e bordas.

O dashboard apresenta medidas em linha, composição dos gastos, gráficos e tabelas. Os componentes abaixo descrevem esse vocabulário observado; as regras específicas de relatório se aplicam à extensão anual, sem substituir as receitas Chakra nas demais páginas.

**Key Characteristics:**

- Superfícies neutras em temas claro e escuro.
- Azul para seleção e série principal; cinza para comparação.
- Bordas completas, curvas discretas e ausência de sombra nos painéis do relatório.
- Números tabulares, valores alinhados e controles com rótulos visíveis.

Evidência: `src/renderer/src/styles/_base.scss`; `shared/components/ui/theme.ts`, `PageHeader/Header.tsx`, `PageContainer/PageContainer.tsx` e `Sidebar` sob `src/renderer/src`; `pages/Dashboard/dashboard.scss`, `Dashboard.tsx`, `components/AnnualCharts.tsx` e `components/ReportTables.tsx`. Valores de receitas herdadas foram conferidos no pacote Chakra instalado. Capturas amostradas: `.impeccable/review/dashboard/final-light/1440x1000.png` e `final-dark/390x844.png`. O escopo é o shell compartilhado e o relatório anual, não uma auditoria de todas as páginas.

## Colors

A paleta combina fundos acromáticos com azul de seleção e dados; o âmbar identifica estados de atenção, incluindo devoluções pendentes, avisos de dados e erros recuperáveis.

### Primary

- **Azul do relatório:** `report-blue-light` e `report-blue-dark` são os valores de `--dashboard-accent`, usados na série principal, no checkbox e nos ícones de extremos.
- **Azul de seleção:** `selection-light` e `selection-dark` resolvem `blue.subtle` do Chakra na navegação; `selection-ink-light` resolve `blue.fg` no tema claro. Na seleção escura, o texto é branco e o ícone usa `#e2e8f0`.
- **Azul de foco:** `focus-blue` resolve `blue.focusRing`; seleção de texto usa `blue.subtle` e `blue.fg`. O azul primitivo `--blue-500` de `_base.scss` é uma escala distinta e não substitui o azul do gráfico.

### Neutral

- **Canvas:** `canvas-light` / `canvas-dark`, por `--color-background`, alimentam `bg` e `bg.panel`.
- **Superfície suave:** `soft-light` / `soft-dark`, por `--color-background-soft`, compõem filtros, cabeçalhos e rodapés de tabela, estados vazios e hover de linhas.
- **Superfície rebaixada:** `muted-light` / `muted-dark`, por `--color-background-mute`, compõem a barra lateral.
- **Texto e apoio:** `ink-light` / `ink-dark` são o texto global. O relatório usa seus próprios `report-muted-light` / `report-muted-dark`; fora dele, `fg.muted` mantém `rgba(60, 60, 67, 0.78)` no claro e `rgba(235, 235, 245, 0.6)` no escuro.
- **Bordas do relatório:** `report-border-light` / `report-border-dark` não substituem o token `border` herdado pelo Chakra.
- **Comparação:** `comparison-light` / `comparison-dark` identificam a segunda série. O traço da linha usa segmentos `[6, 5]`; barras distinguem anos pela cor e legenda.

### Semantic

- **Atenção e aviso:** `warning-light` / `warning-dark` destacam devoluções pendentes quando positivas, as células correspondentes, avisos de qualidade dos dados e ícones de erro recuperável.

### Named Rules

**The Paired Theme Rule.** Aplicar os pares claro/escuro pelo modo vigente, mantendo o papel de cada cor em ambos os temas.

**The Series Identity Rule.** Usar azul para o ano selecionado e cinza para o ano comparado; manter o tracejado da comparação no gráfico de linhas.

## Typography

**Display / Body Fonts:** Inter com os fallbacks sans serif registrados no frontmatter. Não há uma família display separada. O corpo global declara a sequência mais ampla em `_base.scss`; headings e componentes Chakra usam a sequência da biblioteca. A presença efetiva de Inter depende da fonte disponível no ambiente.

### Hierarchy

- **Page title:** `page-title`, para o h1 compartilhado; `Heading size="xl"` com peso semibold e entrelinha short.
- **Section title:** `section-title`, para os h2 do relatório. Os h3 usam o corpo compacto com peso 600.
- **Metric:** `metric`, reduzido a `metric-narrow` até 767px; valores anuais sem caixa decorativa individual.
- **Body:** `body`, para o relatório; os controles Chakra em tamanho sm mantêm a entrelinha herdada de sua receita, de 1.25rem.
- **Filter label / table body:** 0.8125rem; rótulos de filtros com peso 500. Subtítulos de seção e período usam esse tamanho com texto de apoio.
- **Note:** `note`, para notas, composição, comparação e cabeçalhos de tabela.
- **Chart text:** legendas de 12px e rótulos mensais de 11px. Chart.js mantém sua família padrão; não recebe uma fonte explícita do dashboard.

**The Numeric Alignment Rule.** Manter `font-variant-numeric: tabular-nums` no relatório e alinhar as colunas numéricas à direita.

## Layout

O `PageContainer` ocupa a área disponível, permite rolagem vertical e oculta overflow horizontal da página. O relatório centraliza conteúdo com largura máxima de 1600px. Usa padding de 1rem na base e 1.5rem a partir de `md` do Chakra (48rem). O cabeçalho permite quebra de linha, com gap de 0.75rem.

A barra lateral mede 216px expandida ou 72px recolhida; o estado de recolhimento é persistido. Itens têm altura mínima de 40px, padding de 0.5rem e intervalos de 0.5rem. Ela preserva os logotipos existentes por tema.

Os filtros usam três colunas proporcionais de 0.7fr, 0.7fr e 1.6fr, com gap e padding de 1rem. As três medidas usam colunas de 1fr, 1.3fr e 1fr e gap de 1.5rem. Os quatro componentes de gastos formam uma grade com gap de 1rem. O relatório combina passos de 0.25rem, com alguns ajustes de 0.375rem, 0.625rem e 0.875rem nos controles e textos.

Os gráficos usam duas colunas com gap de 1.25rem. Até 1199px, passam a uma coluna e a composição dos gastos coloca o título acima da grade. Até 767px, os filtros usam duas colunas e a casa ocupa toda a linha; medidas ficam empilhadas, com rótulo e valor em lados opostos; gastos usam duas colunas e extremos usam uma coluna. O canvas mede 260px de altura, ou 240px no intervalo estreito.

Tabelas preservam as colunas numéricas e rolam horizontalmente dentro de sua própria região focalizável. A primeira coluna permite quebra de texto entre 160px e 280px; células usam padding de 0.75rem por 0.875rem.

## Elevation & Depth

O relatório é plano: painéis e tabelas usam bordas de 1px e diferenças de tom, sem sombras. A seleção da navegação é uma superfície azul suave.

**Shadow Vocabulary:** nenhum `box-shadow` estrutural nos filtros, gráficos, medidas ou tabelas amostrados. O outline de foco global tem 2px e offset de 2px; é indicação de interação, não elevação. Componentes sobrepostos fora do escopo continuam usando as receitas Chakra existentes.

## Shapes

Controles e navegação usam `md`; tabelas e avisos usam `lg`; gráficos usam `xl`. A barra de filtros usa sua medida específica de 10px. Não converter todas essas formas em um único raio.

Os gráficos usam pontos de raio 3px, chegando a 5px no hover; barras têm raio de 3px e largura máxima de 26px. Ícones são SVG das bibliotecas já usadas, com rótulos acessíveis em ações sem texto.

## Components

**Buttons — compactos e familiares.** As receitas compartilhadas usam tamanho sm, texto de 0.875rem, raio `md`, altura de 2.25rem. O padding segue a receita Chakra resultante, combinando base e variantes. Atualizar usa ghost; exportar usa outline; tentar novamente usa solid. Hover, foco e disabled são herdados do Chakra: ghost/outline ganham a superfície sutil da paleta; solid reduz a opacidade de seu fundo; disabled usa opacidade 0.5 e cursor de bloqueio. O dashboard não acrescenta outro tratamento de active.

**Inputs and selects — nativos e rotulados.** O relatório usa select HTML e campo de busca de 40px, borda de 1px, raio `md` e padding horizontal de 0.625rem. A busca reserva 2rem à esquerda para o ícone. Hover usa a cor de texto de apoio na borda; foco segue o outline global azul. Não há estado de validação próprio desses filtros. As receitas de input/select Chakra nas outras páginas permanecem distintas.

**Navigation — uma seleção contínua.** Cada item combina ícone e texto de 0.875rem; no modo recolhido o texto fica oculto e tooltip preserva o nome. A seleção usa azul suave, sem sombra. O código não declara um novo estado visual de hover ou active para o item; foco vem da regra global.

**Chart panels — recipientes de leitura.** Borda completa, raio `xl` e padding de 1.25rem, reduzido para 1rem por 0.75rem até 767px. Cabeçalho contém título, descrição e botão de download quadrado de 36px com raio `md`. Esse botão usa fundo muted no hover e soft no active. Gráficos não têm animação de entrada; a interação consulta o mesmo índice sem exigir interseção direta.

**Annual measures — valores em fluxo.** Rótulo, número semibold, nota e comparação opcional ficam sobre o canvas, com separador inferior no grupo. Composição dos gastos reutiliza rótulos menores e valores de 1rem semibold. Não há hover, active ou aparência de botão nas medidas.

**Tables and monthly disclosure — conferência detalhada.** Cabeçalho e total usam superfície soft; linhas de corpo recebem soft no hover. Comparações aparecem em linhas menores de texto de apoio. O detalhe mensal usa details/summary nativo, borda superior e chevron que gira 180 graus em 160ms ease-out; a transição é removida com reduced motion.

**States — texto junto à tarefa.** Carregamento usa os Skeleton existentes; estado vazio usa painel soft com borda; erro oferece nova tentativa e texto explicativo. Atualizar e exportar seguem as condições disabled do código. O âmbar mantém o papel semântico de atenção nos avisos de dados e nos ícones de erro.

## Do's and Don'ts

### Do:

- **Do** preservar o par claro/escuro e os aliases de superfície de cada tema.
- **Do** manter números tabulares e alinhamento à direita nas colunas numéricas.
- **Do** usar 40px nos filtros nativos e outline de foco de 2px com offset de 2px.
- **Do** preservar a comparação cinza com tracejado [6, 5] no gráfico de linhas.
- **Do** manter a rolagem horizontal dentro da tabela e os rótulos visíveis dos filtros.

### Don't:

- **Don't** substituir o azul do relatório pelo primitivo --blue-500 da escala global.
- **Don't** acrescentar sombra estrutural aos painéis planos do relatório.
- **Don't** adicionar animação de entrada aos gráficos anuais.
- **Don't** uniformizar os raios md, lg, xl e 10px dos componentes existentes.

Defeitos ou drift não canonizados nem reparados: nenhum identificado nesta amostragem documental. O escopo não substitui a revisão funcional e visual das demais páginas.
