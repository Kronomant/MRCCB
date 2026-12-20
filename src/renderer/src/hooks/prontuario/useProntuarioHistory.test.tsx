/** @vitest-environment jsdom */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoke } from '@tauri-apps/api/core'
import { useProntuarioHistory } from './useProntuarioHistory'
import { useProntuarios } from './useProntuarios'

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }))

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return { client, wrapper }
}
beforeEach(() => {
  vi.mocked(invoke).mockReset()
})
afterEach(cleanup)

describe('dados do modal de prontuário', () => {
  it('só carrega histórico com um prontuário selecionado e o modal aberto', async () => {
    vi.mocked(invoke).mockResolvedValue([])
    const { wrapper } = setup()
    const { result, rerender } = renderHook(({ id, open }) => useProntuarioHistory(id, open), {
      wrapper,
      initialProps: { id: 42, open: false }
    })
    expect(invoke).not.toHaveBeenCalled()
    rerender({ id: 0, open: true })
    expect(invoke).not.toHaveBeenCalled()
    rerender({ id: 42, open: true })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invoke).toHaveBeenCalledWith('atendimento_get_by_prontuario', { prontuarioId: 42 })
    expect(invoke).toHaveBeenCalledWith('delivery_get_by_prontuario', { prontuarioId: 42 })
  })

  it('não mistura o histórico anterior ao trocar de prontuário durante o carregamento', async () => {
    const pending: Array<(value: unknown) => void> = []
    vi.mocked(invoke).mockImplementation(async (_command, args) => {
      if ((args as { prontuarioId: number }).prontuarioId === 1) {
        return new Promise((resolve) => pending.push(resolve))
      }
      return [{ prontuarioId: 2 }]
    })
    const { wrapper } = setup()
    const { result, rerender } = renderHook(({ id }) => useProntuarioHistory(id, true), {
      wrapper,
      initialProps: { id: 1 }
    })
    rerender({ id: 2 })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.atendimentos[0].prontuarioId).toBe(2)
    await act(async () => pending.forEach((resolve) => resolve([{ prontuarioId: 1 }])))
    expect(result.current.data?.atendimentos[0].prontuarioId).toBe(2)
    expect(result.current.data?.deliveries[0].prontuarioId).toBe(2)
  })

  it('expõe a falha sem apresentar totais parciais e permite tentar novamente', async () => {
    vi.mocked(invoke).mockImplementation(async (command) => {
      if (command === 'delivery_get_by_prontuario') throw new Error('offline')
      return [{ prontuarioId: 42, value: 100 }]
    })
    const { wrapper } = setup()
    const { result } = renderHook(() => useProntuarioHistory(42, true), { wrapper })
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.data).toBeUndefined()
    vi.mocked(invoke).mockResolvedValue([])
    await act(async () => {
      await result.current.refetch()
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual({ atendimentos: [], deliveries: [] })
  })

  it('atualiza os dados em cache e invalida detalhes e histórico depois da edição', async () => {
    const { client, wrapper } = setup()
    const previous = {
      id: 42,
      number: 1042,
      unityId: 1,
      ministry: false,
      status: 'active',
      hasPendingDelivery: true
    }
    client.setQueryData(['prontuario', 42], previous)
    client.setQueryData(['prontuario', 42, 'history'], { atendimentos: [], deliveries: [] })
    client.setQueryData(['prontuarios', 'page'], { items: [previous] })
    vi.mocked(invoke).mockResolvedValue({ ...previous, number: 2042, status: 'inactive' })
    const { result } = renderHook(() => useProntuarios({ fetchAll: false, fetchActive: false }), {
      wrapper
    })
    await act(async () => {
      await result.current.updateProntuario.mutateAsync({
        id: 42,
        number: 2042,
        status: 'inactive'
      })
    })
    expect(client.getQueryData(['prontuario', 42])).toMatchObject({
      number: 2042,
      status: 'inactive'
    })
    for (const key of [
      ['prontuario', 42],
      ['prontuario', 42, 'history'],
      ['prontuarios', 'page']
    ]) {
      expect(client.getQueryState(key)?.isInvalidated).toBe(true)
    }
  })
})
