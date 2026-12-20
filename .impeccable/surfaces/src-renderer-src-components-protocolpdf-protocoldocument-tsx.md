---
version: 1
slug: "src-renderer-src-components-protocolpdf-protocoldocument-tsx"
primary_target: "src/renderer/src/components/ProtocolPDF/ProtocolDocument.tsx"
related_targets: ["src/renderer/src/components/ProtocolPDF/protocolLayout.ts", "src/renderer/src/components/ProtocolPDF/ProtocolDocument.test.tsx"]
---

# Protocolo para assinatura na devolução

Mode: Operate. Refinamento do PDF existente, destinado à impressão e ao preenchimento manual pelos gestores da Obra da Piedade.

Restrição confirmada pelo usuário em 20/12/2026: **sempre uma única folha**, mesmo com muitas casas de oração ou atendimentos. Preservar A4 paisagem, logotipo, instituição, data da reunião, agrupamento por casa, todos os prontuários e as marcações C/T/A/R. Não filtrar atendimentos pela situação de devolução.

Direção: documento acromático, cabeçalho institucional discreto, título legível, casas identificadas sobre cinza claro, números em negrito e linhas contínuas para data e assinatura. Ajustar colunas, linhas, quantidade por bloco e escala ao volume; preservar nomes completos e identificar continuações. A densidade necessária para uma folha reduz inevitavelmente os espaços de escrita e a tipografia em reuniões extensas.

Verificação: renderizar o PDF real, conferir visualmente a folha e testar as caixas finais do renderizador. Exigir uma página A4, todos os prontuários exatamente uma vez, todas as datas, assinaturas, marcações e casas, sem conteúdo fora do papel. Cobrir vazio, um atendimento, muitos atendimentos na mesma casa, muitas casas e nomes extensos. O modal e o protocolo de valores ficam fora do escopo.

Revisão final: aprovada após inspeção do PDF renderizado, seis cenários de integração com conferência das caixas finais, TypeScript e build Vite. Os volumes extremos dos testes são verificações de limite; o usuário esclareceu que o uso real fica abaixo de 240 atendimentos. Não foram criados ativos visuais novos; preservado o logotipo existente.
