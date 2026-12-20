---
name: Gestão da Obra da Piedade
description: Sistema observado nos componentes compartilhados, no relatório anual e na consulta e edição de prontuários.
colors:
  canvas-light: "#ffffff"
  canvas-dark: "#1b1b1f"
  soft-light: "#f8f8f8"
  soft-dark: "#222222"
  muted-light: "#f2f2f2"
  muted-dark: "#282828"
  ink-light: "#222222"
  ink-dark: rgba(255, 255, 255, 0.87)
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
  action-blue: "#2563eb"
  text-muted-light: rgba(60, 60, 67, 0.78)
  text-muted-dark: rgba(235, 235, 245, 0.6)
typography:
  page-title:
    fontFamily: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"
    fontSize: 1.25rem
    fontWeight: 600
    lineHeight: 1.375
  section-title:
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.4
  metric:
    fontSize: 1.75rem
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.025em
  metric-narrow:
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.025em
  body:
    fontFamily: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif
    fontSize: 0.875rem
    lineHeight: 1.6
  filter-label:
    fontSize: 0.8125rem
    fontWeight: 500
  note:
    fontSize: 0.75rem
rounded:
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  dashboard-filter: 10px
  sm: 0.25rem
spacing:
  "1": 0.25rem
  "2": 0.5rem
  "3": 0.75rem
  "4": 1rem
  "5": 1.25rem
  "6": 1.5rem
  "7": 1.75rem
  "8": 2rem
components:
  button-outline:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 2.25rem
  button-ghost:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 2.25rem
  button-solid:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 2.25rem
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.canvas-light}"
  report-select:
    backgroundColor: "{colors.canvas-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 0.625rem
  report-search:
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 0.625rem 0 2rem
  navigation-selected:
    backgroundColor: "{colors.selection-light}"
    textColor: "{colors.selection-ink-light}"
    rounded: "{rounded.md}"
    padding: 0.5rem
  chart-panel:
    rounded: "{rounded.xl}"
    padding: 1.25rem
  annual-metric:
    typography: "{typography.metric}"
  report-table:
    rounded: "{rounded.lg}"
  form-input:
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 2.25rem
    padding: 0 0.625rem
  native-select:
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    height: 2.25rem
    padding: 0 2rem 0 0.625rem
  status-badge:
    typography: "{typography.note}"
    rounded: "{rounded.sm}"
    padding: 0 0.375rem
  record-dialog:
    rounded: "{rounded.md}"
  editing-panel:
    rounded: "{rounded.md}"
    width: 400px
---

# Design System: Gestão da Obra da Piedade

## Overview

**Creative North Star:** Descrição objetiva do sistema existente, sem metáfora, conforme escolha do usuário em 14/12/2026.

A aplicação usa Chakra UI, tipografia sans serif, superfícies neutras e temas claro e escuro. Tamanho, peso, espaçamento e bordas estabelecem a hierarquia. Azul orienta ações e seleção; estados combinam cor e texto.

Este registro cobre componentes compartilhados, relatório anual e padrões de consulta e edição. Regras específicas de páginas ficam nos surface briefs. Extensões de sombra, movimento, exemplos e evidências ficam em `.impeccable/design.json`.

**Key Characteristics:**

- Superfícies neutras com pares claro/escuro.
- Controles compactos, rótulos visíveis e estados explícitos.
- Relatórios planos, números tabulares e valores alinhados.
- Consulta em modal e edição em painel lateral, com ações persistentes.

Fontes de tokens: `src/renderer/src/styles/_base.scss`, `src/renderer/src/shared/components/ui/theme.ts`, `src/renderer/src/pages/Dashboard/dashboard.scss`, `src/renderer/src/pages/Dashboard/components/AnnualCharts.tsx` e `node_modules/@chakra-ui/react/dist/cjs/theme/tokens/colors.cjs`. Valores herdados correspondem ao pacote instalado. A documentação não altera a interface nem substitui uma auditoria de todas as páginas.

## Colors

A paleta combina fundos acromáticos, azul de ação e cores semânticas.

### Primary

- **Ação:** `action-blue` resolve `blue.solid`; não é o azul do relatório nem o primitivo CSS `--blue-500`.
- **Relatório:** o par `report-blue` resolve `--dashboard-accent`, usado na série selecionada, no checkbox e nos extremos.
- **Seleção e foco:** `selection-light` / `selection-dark` resolvem `blue.subtle`; `selection-ink-light` resolve `blue.fg` no claro. A navegação selecionada escura conserva texto branco e ícone claro. `focus-blue` resolve `blue.focusRing`.

### Neutral

Os pares `canvas`, `soft` e `muted` alimentam `bg`, `bg.subtle` e `bg.muted`; `bg.panel` é alias do canvas. `ink` alimenta `fg` e `text-muted` alimenta `fg.muted`. O relatório usa seus próprios pares `report-border` e `report-muted`. O par `comparison` identifica o segundo ano.

### Semantic

O par `warning` pertence ao relatório. Componentes Chakra usam verde para ativo, entregue e sucesso; cinza para inativo; laranja para pendente; azul para devolvido; vermelho para erro. A situação também aparece escrita.

**The Paired Theme Rule.** Aplicar os pares claro/escuro pelo modo vigente, mantendo o papel de cada cor em ambos os temas.

**The Series Identity Rule.** Usar azul para o ano selecionado e cinza para comparação; manter o tracejado da comparação no gráfico de linhas.

Tokens de componentes com cores explícitas representam o tema claro; no escuro, aplicar o par correspondente ou o alias semântico vigente.

## Typography

O corpo global declara Inter com fallbacks de sistema; sua presença depende do ambiente. Componentes Chakra e Chart.js conservam suas famílias configuradas. Não há fonte display separada.

- **Página/modal:** 1.25rem, peso 600; o cabeçalho compartilhado usa entrelinha short.
- **Seção:** relatório com 1rem, peso 600 e entrelinha 1.4; seções compactas com 0.875rem e peso 600.
- **Medida anual:** `metric`, reduzida a `metric-narrow` até 767px.
- **Corpo/controles:** 0.875rem; entrelinha global 1.6, preservando as receitas dos controles.
- **Rótulo/nota:** filtros de relatório usam `filter-label`; formulários usam 0.875rem; metadados usam `note`. Gráficos usam legendas de 12px e meses de 11px.

**The Numeric Alignment Rule.** Manter `font-variant-numeric: tabular-nums` nos relatórios e históricos e alinhar as colunas numéricas à direita.

## Layout

O shell ocupa a janela e controla a rolagem internamente. A barra lateral mede 216px expandida ou 72px recolhida. O container compartilhado usa padding de 1rem, largura disponível e `min-width: 0`; páginas operacionais fixas deixam a rolagem para tabela e formulário.

O relatório limita o conteúdo a 1600px. Filtros usam colunas 0.7fr/0.7fr/1.6fr. Gráficos passam de duas para uma coluna até 1199px. Até 767px, filtros e gastos usam duas colunas, a casa ocupa a linha e medidas anuais ficam empilhadas. O canvas mede 260px, reduzido a 240px na faixa estreita.

O workspace reserva 416px para um painel de edição de 400px quando o container tem pelo menos 780px. Abaixo disso, o painel sobrepõe a lista, que fica inerte. Fontes: `src/renderer/src/styles/main.scss` e `src/renderer/src/shared/components/OperationWorkspace.tsx`.

O modal tem largura máxima de 1080px, altura limitada à viewport dinâmica, corpo rolável e ações persistentes. Cadastro: uma coluna, depois duas em `sm`; resumo: duas, depois três. A tabela mantém rolagem horizontal interna. Fonte: `src/renderer/src/pages/TreatmentManager/ProntuarioDetail.tsx`.

A escala principal avança em 0.25rem. Breakpoints Chakra são mínimos: `sm` 480px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px. Não confundir esses mínimos com os máximos do relatório ou o container de 780px. Ponteiros de toque elevam controles a pelo menos 44px; até 767px, inputs e selects usam fonte de 16px.

## Elevation & Depth

Relatório e painel de edição usam bordas e variação de superfície, sem sombra estrutural. Modais conservam a sombra `lg` do Chakra, documentada no sidecar. **Shadow Vocabulary:** no claro, `0px 8px 16px rgba(24,24,27,0.1), 0px 0px 1px rgba(24,24,27,0.3)`; no escuro, `0px 8px 16px rgba(0,0,0,0.64), 0px 0px 1px inset rgba(212,212,216,0.3)`. Fonte: `node_modules/@chakra-ui/react/dist/cjs/theme/semantic-tokens/shadows.cjs`.

Navegação recolhe em 160ms; itens transitam cor/fundo em 200ms. O chevron mensal gira em 160ms ease-out. Gráficos anuais não têm animação de entrada. O modal usa `motionPreset="none"` e oculta o backdrop fechado. Reduced motion reduz durações globais a 0.01ms e remove a transição do chevron.

## Shapes

Controles compartilhados, navegação e edição usam `md`; tabelas e avisos do relatório usam `lg`; gráficos usam `xl`; filtros do relatório mantêm 10px. O modal herda `l3` (`md`); badges e selects nativos herdam `l2` (`sm`, 4px). Bordas estruturais têm 1px. Ícones usam as bibliotecas SVG existentes; ações sem texto recebem nome acessível.

## Components

**Botões — compactos.** sm, 36px de altura, fonte de 14px, raio `md` e padding horizontal herdado de 14px. Solid usa a cor sólida da paleta; outline usa borda; ghost remove fundo. Hover de outline/ghost usa superfície sutil; solid usa 90% da cor. Disabled e carregamento conservam a receita Chakra.

**Campos — rótulos próximos.** O input compartilhado usa sm de 36px e raio `md`; validação aparece abaixo com `role="alert"`. Selects herdam suas receitas. Filtros HTML do relatório têm 40px e padding horizontal de 0.625rem; a busca reserva 2rem para o ícone. Fonte: `src/renderer/src/shared/components/Input/Input.tsx`.

**Navegação e estados — reconhecimento.** Itens usam texto de 14px, altura mínima de 40px e padding de 8px; recolhidos, preservam tooltip e aria-label. Badges escrevem a situação além da cor. Fonte: `src/renderer/src/shared/components/Sidebar/Sidebar.tsx`.

**Tabelas e relatório — conferência.** A tabela compartilhada usa linhas de 44px, cabeçalho fixo, hover sutil, skeleton, vazio explicativo e erro com nova tentativa; paginação fica fora da rolagem. Gráficos usam borda, raio `xl` e padding de 1.25rem, reduzido na faixa estreita. Medidas anuais ficam em fluxo e valores tabulares alinham à direita. Fonte: `src/renderer/src/shared/components/Table/BaseTable.tsx`.

**Consulta e edição — ações persistentes.** O modal apresenta cadastro, resumo e histórico; o rodapé oferece fechar/editar. O formulário lateral tem cabeçalho, corpo rolável e rodapé de salvar/cancelar. Preserva valores no erro, protege alterações, bloqueia envio concorrente e restaura foco. Fonte: `src/renderer/src/shared/components/DrawerForm/DrawerForm.tsx`.

## Do's and Don'ts

### Do:

- **Do** preservar pares claro/escuro e aliases semânticos.
- **Do** manter números tabulares e valores alinhados à direita.
- **Do** preservar rótulos, nomes acessíveis e foco de 2px com offset de 2px.
- **Do** manter rolagem interna e ações persistentes em consultas e edição.
- **Do** distinguir carregamento, vazio, erro e sucesso sem apagar dados preenchidos.

### Don't:

- **Don't** substituir a paleta do relatório pelo primitivo CSS `--blue-500` ou pela cor dos botões.
- **Don't** acrescentar sombra estrutural aos painéis planos do relatório.
- **Don't** adicionar animação de entrada aos gráficos anuais.
- **Don't** uniformizar os raios `md`, `lg`, `xl` e 10px existentes.
- **Don't** depender somente de cor ou ícone para comunicar uma situação.
