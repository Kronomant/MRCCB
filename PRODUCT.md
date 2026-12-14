# Gestão da Obra da Piedade

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Gestores que acompanham os atendimentos da Obra da Piedade e os gastos por casa de oração.

## Product Purpose

Registrar reuniões e atendimentos e permitir aos gestores compreender o histórico do ano vigente e comparar anos.

## Operating Context

Interface React em aplicativo desktop Tauri, em português do Brasil. O dashboard consulta os registros existentes de atendimentos, reuniões, prontuários e casas de oração.

## Capabilities and Constraints

- O dashboard abre no ano vigente e permite selecionar outros anos e casas de oração.
- Os gastos incluem espécie, cartão, cestas e roupas. Cada componente também deve aparecer separadamente (confirmado pelo usuário em 14/12/2026).
- O valor das cestas usa o preço registrado em cada reunião, conforme o relatório de valores existente.
- Sem devolução significa atendimento sem a marcação de devolvido na tela da reunião (confirmado pelo usuário em 14/12/2026).
- Os indicadores contam atendimentos, não pessoas únicas.
- Os meses com mais e menos atendimentos devem ser identificáveis.
- A casa de oração é vinculada pelo cadastro atual do prontuário; não existe um vínculo histórico separado no atendimento.

## Product Principles

- Um período e uma casa de oração orientam todos os indicadores.
- Totais devem permitir conferência pelos componentes, meses e casas.
- Comparações devem informar quando o ano está em andamento.
- Ausências de vínculo ou de dados não devem ser confundidas com valores conhecidos.
