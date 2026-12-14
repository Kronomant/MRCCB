/** @vitest-environment jsdom */
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useReunionTable } from './useReunionTable'

const mocks = vi.hoisted(() => ({ remove: vi.fn(), delivery: vi.fn() }))
vi.mock('../../hooks/records/useRecords', () => ({
  useRecords: () => ({
    records: [
      { id: 1, prontuarioNumber: 101, delivered: true },
      { id: 2, prontuarioNumber: 102, delivered: false }
    ],
    deleteAtendimento: { mutateAsync: mocks.remove, isPending: false },
    toggleDelivery: { mutateAsync: mocks.delivery }
  })
}))
beforeEach(() => vi.clearAllMocks())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('useReunionTable', () => {
  it('não exclui um atendimento quando a confirmação é recusada', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { result } = renderHook(() => useReunionTable(1))
    await act(async () => {
      await result.current.handleDelete(1)
    })
    expect(mocks.remove).not.toHaveBeenCalled()
  })
  it('identifica o prontuário ao confirmar e mostra falha ao excluir', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    mocks.remove.mockRejectedValueOnce(new Error('falha'))
    const { result } = renderHook(() => useReunionTable(1))
    await act(async () => {
      await result.current.handleDelete(2)
    })
    expect(confirm.mock.calls[0][0]).toContain('102')
    expect(result.current.operationError).toContain('Não foi possível excluir')
    expect(result.current.records.length).toBe(2)
  })
  it('combina busca com devoluções pendentes e permite limpar o filtro', () => {
    const { result } = renderHook(() => useReunionTable(1))
    act(() => {
      result.current.setSearch('10')
      result.current.setDeliveryFilter('pending')
    })
    expect(result.current.filteredRecords.map((item) => item.id)).toEqual([2])
    act(() => result.current.setDeliveryFilter('all'))
    expect(result.current.filteredRecords.length).toBe(2)
  })
})
