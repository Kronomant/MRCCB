/** @vitest-environment jsdom */
import { act, renderHook, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useReunionForm } from './useReunionForm'

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  createProntuario: vi.fn(),
  lookup: vi.fn()
}))
vi.mock('../../hooks/records/useRecords', () => ({
  useRecords: () => ({
    createAtendimento: { mutateAsync: mocks.create },
    updateAtendimento: { mutateAsync: mocks.update },
    reunions: { data: { date: '2026-12-12' } }
  })
}))
vi.mock('../../hooks/prontuario', () => ({
  useProntuarios: () => ({
    activeProntuarios: [{ id: 1, number: 101, unityId: 2, ministry: false }],
    createProntuario: { mutateAsync: mocks.createProntuario }
  })
}))
vi.mock('../../services/prontuarioService', () => ({ getProntuarioByNumber: mocks.lookup }))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.lookup.mockResolvedValue({ id: 1, number: 101 })
})
afterEach(cleanup)

describe('useReunionForm', () => {
  it('explica prontuário vazio ou inválido e não grava atendimento sem prontuário', async () => {
    const { result } = renderHook(() => useReunionForm(1))
    await act(async () => {
      await result.current.handleSave()
    })
    expect(result.current.formState.prontuarioError).toContain('prontuário válido')
    expect(mocks.create).not.toHaveBeenCalled()
    expect(result.current.isSaving).toBe(false)
  })

  it('preserva o formulário em caso de falha, inclusive valor de roupas', async () => {
    mocks.update.mockRejectedValueOnce(new Error('falha'))
    const { result } = renderHook(() => useReunionForm(1))
    act(() =>
      result.current.openForm({
        record: {
          ...result.current.defaultRecord,
          id: 7,
          prontuarioId: 1,
          prontuarioNumber: 101,
          valorRoupas: 45.75
        },
        prontuarioSearch: '101',
        prontuarioError: null,
        selectedUnityId: 2,
        isNewProntuario: false
      })
    )
    await act(async () => {
      await result.current.handleSave()
    })
    expect(result.current.saveError).toContain('Seus dados foram mantidos')
    expect(result.current.drawerOpen).toBe(true)
    expect(result.current.formState.record.valorRoupas).toBe(45.75)
    expect(result.current.formState.selectedUnityId).toBe(2)
  })

  it('bloqueia duas gravações simultâneas e fecha somente após sucesso', async () => {
    let complete!: () => void
    mocks.create.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve
        })
    )
    const { result } = renderHook(() => useReunionForm(1))
    act(() =>
      result.current.openForm({
        record: { ...result.current.defaultRecord, prontuarioId: 1, prontuarioNumber: 101 },
        prontuarioSearch: '101',
        prontuarioError: null,
        selectedUnityId: 2,
        isNewProntuario: false
      })
    )
    let pending!: Promise<void>
    await act(async () => {
      pending = result.current.handleSave()
      await result.current.handleSave()
    })
    expect(mocks.create).toHaveBeenCalledTimes(1)
    expect(result.current.drawerOpen).toBe(true)
    await act(async () => {
      complete()
      await pending
    })
    expect(result.current.drawerOpen).toBe(false)
  })
})
