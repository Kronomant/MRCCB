# Guia de Estilo (Renderer)

## Paleta e Tokens
- Utilize tokens do sistema: `bg`, `bg.muted`, `fg`, `fg.muted`.
- Para estados/ações, prefira `colorPalette` (ex.: `blue`, `teal`, `gray`, `green`).
- Destaques leves: fundos `.50` (ex.: `blue.50`) e textos `.600/.700`.

## Espaçamento e Layout
- Nas telas de operação desktop, use campos e botões de 36px e texto de 14px. Em telas estreitas, mantenha inputs de 16px; com ponteiro de toque, preserve alvos de pelo menos 44px.
- Use `gap={2|3}` (8–12px) dentro de grupos e `gap={4}` (16px) entre regiões. O padding padrão da página é 16px; o do formulário lateral é 12px.
- Os labels ficam acima dos controles, com 4px de separação. Evite labels flutuantes ou margens individuais acumuladas nos campos.
- Use `OperationWorkspace` nas listagens e na reunião: o painel de 400px ocupa a altura disponível abaixo do cabeçalho, com cabeçalho/rodapé fixos e somente o corpo rolável. A lista tem sua própria rolagem.
- Prefira `flex={1}` e `minH={0}` a alturas fixas como `70vh`. Abaixo de 780px de largura útil, o formulário se sobrepõe à lista, e o conteúdo encoberto fica `inert`.
- Linhas de tabela têm altura mínima de 44px, podendo crescer para acomodar características e texto longo. Valores monetários usam formatação pt-BR e alinhamento numérico.
- O menu lateral alterna entre 216px (expandido) e 72px (recolhido), lembrando a preferência local. No modo recolhido, manter nomes acessíveis e tooltips nos ícones, além do indicador da rota ativa.
- Estruture com `Flex`, `Stack` e `Box`, evitando CSS manual quando possível.
- Raio padrão: `borderRadius="md|lg"`.

## Componentes
- `Card.Root` + `Card.Body` para blocos de ação/agrupamento.
- `Button` com `variant="solid|outline"` e `colorPalette` semântico.
- `Heading` e `Text` para títulos e descrições, respeitando `size` e hierarquia visual.

## Acessibilidade
- Sempre defina `alt` para imagens e `aria-label` em botões icônicos.
- Evite texto em cores com contraste insuficiente; teste com WCAG AA.
- Tamanho de alvo tocável ≥ 44x44px; densidade desktop não deve reduzir áreas de toque.
- Formulários fechados não permanecem na árvore acessível. Ao abrir, focar o primeiro campo; Escape fecha menus antes do painel e devolve o foco ao acionador.
- Ícones de ação devem identificar o objeto, por exemplo “Excluir atendimento do prontuário 101”.
- Exibir falhas junto à tarefa, preservar os campos e indicar como tentar novamente. Confirmar exclusões e avisar sobre alterações não salvas ao fechar ou navegar.

## Animações
- Suaves e discretas: `transition: transform/box-shadow 200–300ms ease`.
- Evite animações intrusivas ou contínuas.

## Responsividade
- Mobile primeiro: direções `Stack` em `column` e mudança para `row` a partir de `md`.
- Dimensões fluidas: `w="100%"`, `maxW` para contêineres.

## Boas Práticas
- Evite cores arbitrárias; use paletas do tema.
- Mantenha consistência de linguagem visual entre páginas.
- Reutilize componentes existentes (Input, PageHeader, DrawerForm) quando aplicável.
