import { describe, expect, it } from 'vitest'
import { getDeliveryStatus, summarizeHistory } from './prontuarioHistory'

const atendimento = (reunionId: number, values: Partial<Atendimento> = {}): Atendimento => ({
  id: reunionId,
  prontuarioId: 42,
  prontuarioNumber: 1042,
  reunionId,
  date: '2026-12-14',
  value: 80,
  cardValue: 20,
  clothesValue: 35,
  foodBasketQuantity: 2,
  devolvido: false,
  aprovedValue: true,
  emergency: false,
  representacao: false,
  repeat: false,
  ministerio: false,
  roupas: false,
  onlyClothes: false,
  createdAt: '',
  updatedAt: '',
  ...values
})
const delivery = (reunionId: number, status: ProntuarioDeliveryStatus): ProntuarioDeliveryData => ({
  prontuarioId: 42,
  reunionId,
  status
})

describe('resumo do prontuário', () => {
  it('separa espécie, cartão, roupas e quantidade de cestas sem somar roupas ao dinheiro', () => {
    const summary = summarizeHistory(
      [atendimento(1), atendimento(2, { value: 0, cardValue: 50 })],
      []
    )
    expect(summary).toMatchObject({ cash: 80, card: 70, clothes: 70, baskets: 4 })
  })
  it('usa devolução como prioridade sobre pendência e reconhece a entrega', () => {
    expect(getDeliveryStatus(atendimento(1, { devolvido: true }), [delivery(1, 'pendente')])).toBe(
      'devolvido'
    )
    expect(getDeliveryStatus(atendimento(2), [delivery(2, 'entregue')])).toBe('entregue')
    expect(getDeliveryStatus(atendimento(3), [])).toBe('pendente')
  })
  it('inclui pendências sem atendimento, sem duplicar reuniões nem contar devolvidos', () => {
    const summary = summarizeHistory(
      [atendimento(1), atendimento(2, { devolvido: true }), atendimento(3)],
      [
        delivery(1, 'pendente'),
        delivery(2, 'pendente'),
        delivery(3, 'entregue'),
        delivery(4, 'pendente')
      ]
    )
    expect(summary.pending).toBe(2)
  })
  it('trata prontuário sem histórico e campos opcionais ausentes', () => {
    expect(summarizeHistory([], [])).toEqual({
      pending: 0,
      cash: 0,
      card: 0,
      clothes: 0,
      baskets: 0
    })
    expect(summarizeHistory([atendimento(1, { cardValue: undefined })], []).card).toBe(0)
  })
})
