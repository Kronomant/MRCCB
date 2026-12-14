# Ajustes de design e operação — 12/12/2026

Escopo: renderer desktop. Preservadas a marca institucional, as regras atuais de edição após o encerramento e as alterações já existentes de roupas e relatórios.

## Densidade

- Controles desktop de 36px; texto de 14px e alvos de toque de 44px.
- Espaços de 8–12px entre campos e 16px entre regiões, com labels estáticos.
- Valores e características distribuídos em duas colunas no atendimento.
- Painel de 400px usando toda a altura de trabalho abaixo do cabeçalho. Salvar/Cancelar sempre visíveis; rolagem restrita ao corpo quando necessária.
- Listagens usando o espaço restante da janela, sem `70vh`; linhas mínimas de 44px.
- Resumo da reunião agrupado em contagens, valores e devoluções, sem uma cor por métrica.
- Formulários de caixa com menos padding e grids adaptáveis; contagem de cédulas preservada.

## Achados tratados

| IDs da avaliação | Ajuste |
|---|---|
| F1 | Confirmação identificando o prontuário antes da exclusão; falha visível |
| F2 | Unidade integrada ao estado do formulário sem resetar outros campos |
| F3 | Texto de encerramento/reabertura descreve as ações já permitidas, sem impor novos bloqueios |
| F4 | Painel fechado desmontado, foco inicial, Escape e retorno de foco; lista encoberta inerte em largura menor |
| F5 | Erro de prontuário junto ao campo e bloqueio de gravação sem prontuário válido |
| F6 | Nome/número da primeira coluna com botão acessível por teclado |
| F7 | Gravação com indicação de andamento e proteção contra envio concorrente |
| F8 | Mensagens de falha nos formulários e dados mantidos para nova tentativa |
| F9 | Removido o botão sem comportamento; filtro real de devolução em reuniões encerradas |
| F10 | Seleção da navegação derivada da rota, com `aria-current` |
| F11 | Estados separados de carregamento, erro, vazio e busca sem resultado, com ações de recuperação |
| F12 | Português consistente, Ministério por extenso e valores em reais com centavos |
| F13 | Nome, data e status da reunião permanecem no cabeçalho |
| F14 | Resumo compacto com grupos e rótulos de valores distintos de contagens |
| F15 | Tutorial atualizado para as interações implementadas |
| F16 | Ajuda iniciada para a tela atual |
| F17 | Configurações com erro de leitura e nova tentativa |
| F18 | Caminho em uso separado do configurado para o próximo reinício, inclusive ao retornar à tela |
| F19 | Iniciar e acessar a reunião em uma ação |
| F20 | Controles com nomes específicos e áreas adequadas para mouse/toque |
| F21 | Entrada descreve atendimentos, valores, cestas e devoluções |
| F22 | Confirmação de descarte ao fechar/navegar e proteção de saída da janela |
| F24 | CTA teal com contraste corrigido; protocolos usam fundos mais escuros para texto branco |

F23 não fazia parte da contagem de defeitos: ações em lote continuam como oportunidade futura.

## Validação

- TypeScript: aprovado.
- Vitest: 136 testes aprovados, incluindo novos casos de foco/Escape, painel fechado, falha de gravação, preservação de roupas, exclusão cancelada e envio concorrente.
- Build do renderer: aprovado; aviso existente sobre tamanho do bundle.
- Prévia isolada com dados fictícios em memória, sem uso do banco real: cadastro mantém o número ao trocar unidade, grava e fecha após sucesso; falha simulada conserva o valor e explica a recuperação.
- Na versão final em 1280×720, o formulário normal teve corpo de 514px e conteúdo de 514px; o formulário com roupas também coube sem rolagem. As ações permaneceram visíveis em viewport de 650×400, usado para representar a área CSS reduzida de ampliação, e o conteúdo encoberto ficou inerte.
- Capturas finais: 1300×800 e 1280×720, home clara, reunião clara e reunião encerrada escura. O scan estático de layout e o detector da home clara não retornaram achados.
- ESLint padrão bloqueado pela configuração preexistente (`Unexpected array`). Uma execução diagnóstica com a configuração achatada também encontrou débitos de lint nos arquivos; não é uma validação aprovada.

As interações foram verificadas no navegador com fixtures; os comandos nativos e a persistência SQLite não foram executados nesta revisão de frontend. A PWA não integra este escopo.
