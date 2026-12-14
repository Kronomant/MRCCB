import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ClosingDocument } from './ClosingDocument'
import { ValuesProtocolDocument } from '../ValuesProtocolPDF/ValuesProtocolDocument'
import { makeRecord } from '../../reunion/components/testUtils'

vi.mock('@react-pdf/renderer', () => {
  const Block = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
  return { Document: Block, Page: Block, View: Block, Text: Block, Image: () => null,
    StyleSheet: { create: (styles: unknown) => styles } }
})

const currency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const records = [
  makeRecord({ id: 1, prontuarioId: 1, valor: 100, cestas: 1, valorRoupas: 25.75 }),
  makeRecord({ id: 2, prontuarioId: 1, valor: 50, valorRoupas: 10.25 }),
  makeRecord({ id: 3, prontuarioId: 2, valor: 20, valorRoupas: 12.50 }),
]

describe('roupas nas exportações', () => {
  it('soma cartão na assistência e mantém apenas espécie nas saídas da auditoria', () => {
    const mixed = [makeRecord({ id: 1, prontuarioId: 1, valor: 150, valorCartao: 800 })]
    const protocol = renderToStaticMarkup(<ValuesProtocolDocument records={mixed}
      unities={[{ id: 1, name: 'Casa A' }] as Unity[]}
      prontuarios={[{ id: 1, unityId: 1 }] as Prontuario[]}
      date="2026-12-13" basketValue={200} />)
    expect(protocol).toContain(currency(950))
    expect(protocol).toContain(`Espécie: ${currency(150)} / Cartão: ${currency(800)}`)
    const closing = renderToStaticMarkup(<ClosingDocument institutionName="Teste" date="2026-12-13"
      openingValue={1000} availableValue={1000} openingCounts={null}
      closingValue={800} closingCounts={null} closingDifference={0}
      tickets={[]} expenses={[]} totalAttendances={150} totalTickets={20} totalExpenses={30}
      atendimentoCount={1} cestasCount={0} records={mixed} />)
    expect(closing).toContain(`TOTAL SAÍDAS</div><div>${currency(200)}`)
    expect(closing).toContain(`Saldo Esperado</div><div>${currency(800)}`)
  })
  it('inclui roupas por atendimento, casa de oração e no total da assistência', () => {
    const html = renderToStaticMarkup(<ValuesProtocolDocument records={records}
      unities={[{ id: 1, name: 'Casa A' }, { id: 2, name: 'Casa B' }] as Unity[]}
      prontuarios={[{ id: 1, unityId: 1 }, { id: 2, unityId: 2 }] as Prontuario[]}
      date="2026-11-12" basketValue={200} />)
    for (const value of [25.75, 10.25, 12.50, 36, 48.50, 386, 32.50, 418.50]) {
      expect(html).toContain(currency(value))
    }
    expect(html).toContain('Val. Roupas:')
    expect(html).toContain('Total Roupas:')
  })

  it('atualiza roupas no fechamento sem mudar saídas, saldo ou diferença do caixa', () => {
    const props = { institutionName: 'Teste', date: '2026-11-12', openingValue: 1000,
      availableValue: 1000, openingCounts: null, closingValue: 800, closingCounts: null,
      closingDifference: 30, tickets: [], expenses: [], totalAttendances: 170,
      atendimentoCount: 3, cestasCount: 1, totalTickets: 40, totalExpenses: 20 }
    const before = renderToStaticMarkup(<ClosingDocument {...props} records={records} />)
    const after = renderToStaticMarkup(<ClosingDocument {...props}
      records={records.map(record => ({ ...record, valorRoupas: 100 }))} />)
    expect(before).toContain(`Valor total de roupas: ${currency(48.50)}`)
    expect(after).toContain(`Valor total de roupas: ${currency(300)}`)
    for (const html of [before, after]) {
      expect(html).toContain(`TOTAL SAÍDAS</div><div>${currency(230)}`)
      expect(html).toContain(`Saldo Esperado</div><div>${currency(770)}`)
      expect(html).toContain(`DIFERENÇA</div><div>${currency(30)}`)
    }
  })
})
