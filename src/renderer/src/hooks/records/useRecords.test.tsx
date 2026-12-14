/** @vitest-environment jsdom */
import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRecords } from './useRecords'
import { TestWrapper } from '../../utils/TestWrapper'

const state = vi.hoisted(() => ({ atendimentos: [] as Atendimento[] }))
vi.mock('../reunion/useReunion', () => ({
  useReunion: () => ({ reunions: { data: { value: 1000, date: '2026-12-13' } } })
}))
vi.mock('../atendimento/useAtendimentos', () => ({
  useAtendimentos: () => ({ atendimentos: { data: state.atendimentos } })
}))

afterEach(cleanup)

describe('totais por forma de pagamento', () => {
  it('separa o caixa físico do total dos atendimentos, incluindo cartão sem espécie', () => {
    state.atendimentos = [
      { id: 1, value: 150.5, cardValue: 80.25, foodBasketQuantity: 1 },
      { id: 2, value: 0, cardValue: 20.25, foodBasketQuantity: 0 }
    ] as Atendimento[]
    const { result } = renderHook(() => useRecords(1), { wrapper: TestWrapper })
    expect(result.current.summary).toMatchObject({
      totalAtribuido: 1000, totalEspecie: 150.5, totalCartao: 100.5,
      totalGasto: 251, cestas: 1, atendimentos: 2
    })
    expect(result.current.records[0]).toMatchObject({ valor: 150.5, valorCartao: 80.25 })
  })

  it('mantém os valores dos registros antigos sem cartão', () => {
    state.atendimentos = [{ id: 1, value: 150.5, foodBasketQuantity: 0 }] as Atendimento[]
    const { result } = renderHook(() => useRecords(1), { wrapper: TestWrapper })
    expect(result.current.summary).toMatchObject({ totalEspecie: 150.5, totalCartao: 0, totalGasto: 150.5 })
    expect(result.current.records[0].valorCartao).toBe(0)
  })
})
