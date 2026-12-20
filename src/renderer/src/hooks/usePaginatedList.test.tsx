/** @vitest-environment jsdom */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoke } from '@tauri-apps/api/core'
import { usePaginatedList } from './usePaginatedList'
import { getUnitiesPage } from '../services/unityService'
import { getProntuariosPage } from '../services/prontuarioService'
import type { ProntuarioFilters } from '../services/prontuarioService'
import { getReunionsPage } from '../services/reunionService'
import { useUnities } from './unity/useUnities'
import { useProntuarios } from './prontuario/useProntuarios'
import { useReunions } from './reunion/useReunions'
import type { PageRequest } from '../types/pagination'

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }))

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  })
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return { client, wrapper }
}

beforeEach(() => {
  vi.mocked(invoke).mockReset()
  vi.mocked(invoke).mockImplementation(async (_command, args) => {
    const request = (args as { request: PageRequest }).request
    return {
      items: [{ id: request.page }],
      total: 80,
      page: request.page,
      pageSize: request.pageSize
    }
  })
})
afterEach(cleanup)

describe('listas paginadas', () => {
  it.each([
    ['unities', 'unity_get_page', getUnitiesPage],
    ['prontuarios', 'prontuario_get_page', getProntuariosPage],
    ['reunions', 'reunion_get_page', getReunionsPage]
  ] as const)(
    'carrega somente a página solicitada de %s e mantém a busca',
    async (root, command, service) => {
      const { wrapper } = setup()
      const { result } = renderHook(
        () =>
          usePaginatedList<Unity | Prontuario | Reunion>({
            queryKey: [root, 'page'],
            search: 'teste',
            queryFn: (request) => service(request)
          }),
        { wrapper }
      )
      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(invoke).toHaveBeenLastCalledWith(
        command,
        expect.objectContaining({
          request: { page: 1, pageSize: 25, search: 'teste' }
        })
      )
      act(() => result.current.pagination.onPageChange(2))
      await waitFor(() => expect(result.current.items[0]?.id).toBe(2))
      expect(invoke).toHaveBeenLastCalledWith(
        command,
        expect.objectContaining({
          request: { page: 2, pageSize: 25, search: 'teste' }
        })
      )
      expect(vi.mocked(invoke).mock.calls.every(([name]) => name === command)).toBe(true)
    }
  )

  it('reinicia a página ao alterar busca, filtros ou tamanho e mantém os critérios ativos', async () => {
    const { wrapper } = setup()
    const { result, rerender } = renderHook(
      ({ search, status }) =>
        usePaginatedList({
          queryKey: ['reunions', 'page', { status }],
          search,
          queryFn: (request) => getReunionsPage(request, { status })
        }),
      { wrapper, initialProps: { search: '', status: 'new' } }
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    act(() => result.current.pagination.onPageChange(3))
    await waitFor(() => expect(result.current.items[0]?.id).toBe(3))
    vi.mocked(invoke).mockClear()
    rerender({ search: 'última', status: 'new' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invoke).toHaveBeenCalledTimes(1)
    expect(invoke).toHaveBeenLastCalledWith('reunion_get_page', {
      request: { page: 1, pageSize: 25, search: 'última' },
      filters: { status: 'new' }
    })
    act(() => result.current.pagination.onPageChange(2))
    await waitFor(() => expect(result.current.items[0]?.id).toBe(2))
    rerender({ search: 'última', status: 'finished' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.pagination.page).toBe(1)
    act(() => result.current.pagination.onPageChange(2))
    await waitFor(() => expect(result.current.items[0]?.id).toBe(2))
    act(() => result.current.pagination.onPageSizeChange(50))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invoke).toHaveBeenLastCalledWith('reunion_get_page', {
      request: { page: 1, pageSize: 50, search: 'última' },
      filters: { status: 'finished' }
    })
  })

  it('combina filtros de prontuários com a busca e reinicia a paginação ao alterá-los', async () => {
    const { wrapper } = setup()
    const { result, rerender } = renderHook(
      ({ filters }: { filters: ProntuarioFilters }) =>
        usePaginatedList({
          queryKey: ['prontuarios', 'page', filters],
          search: '106',
          queryFn: (request) => getProntuariosPage(request, filters)
        }),
      { wrapper, initialProps: { filters: { status: 'active', hasPendingDelivery: true } } }
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    act(() => result.current.pagination.onPageChange(3))
    await waitFor(() => expect(result.current.items[0]?.id).toBe(3))
    for (const filters of [
      { status: 'inactive', hasPendingDelivery: true },
      { status: 'inactive', hasPendingDelivery: false },
      {}
    ] satisfies ProntuarioFilters[]) {
      vi.mocked(invoke).mockClear()
      rerender({ filters })
      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.pagination.page).toBe(1)
      expect(invoke).toHaveBeenCalledTimes(1)
      expect(invoke).toHaveBeenLastCalledWith('prontuario_get_page', {
        request: { page: 1, pageSize: 25, search: '106' },
        filters
      })
      act(() => result.current.pagination.onPageChange(2))
      await waitFor(() => expect(result.current.items[0]?.id).toBe(2))
    }
  })

  it('ajusta a página após exclusão e invalidação da listagem', async () => {
    const { client, wrapper } = setup()
    const { result } = renderHook(
      () =>
        usePaginatedList({
          queryKey: ['unities', 'page'],
          search: '',
          queryFn: getUnitiesPage
        }),
      { wrapper }
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    act(() => result.current.pagination.onPageChange(3))
    await waitFor(() => expect(result.current.items[0]?.id).toBe(3))
    vi.mocked(invoke).mockResolvedValue({ items: [{ id: 26 }], total: 50, page: 2, pageSize: 25 })
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['unities'] })
    })
    await waitFor(() => expect(result.current.pagination.page).toBe(2))
    await waitFor(() =>
      expect(invoke).toHaveBeenLastCalledWith('unity_get_page', {
        request: { page: 2, pageSize: 25, search: '' }
      })
    )
    expect(result.current.pagination.total).toBe(50)
  })

  it('mantém o total e a página solicitada enquanto aguarda a próxima página', async () => {
    const { wrapper } = setup()
    const { result } = renderHook(
      () =>
        usePaginatedList({
          queryKey: ['unities', 'page'],
          search: '',
          queryFn: getUnitiesPage
        }),
      { wrapper }
    )
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    let finish!: (value: unknown) => void
    vi.mocked(invoke).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve
        })
    )
    act(() => result.current.pagination.onPageChange(2))
    expect(result.current.isLoading).toBe(true)
    expect(result.current.pagination).toMatchObject({ page: 2, total: 80, isFetching: true })
    await act(async () => {
      finish({ items: [{ id: 26 }], total: 80, page: 2, pageSize: 25 })
    })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.pagination.page).toBe(2)
    expect(result.current.items[0]?.id).toBe(26)
  })

  it('permite usar as mutações sem carregar listas completas nas telas principais', () => {
    const { wrapper } = setup()
    renderHook(
      () => {
        useUnities({ fetchAll: false })
        useProntuarios({ fetchAll: false, fetchActive: false })
        useReunions(undefined, { fetchAll: false })
      },
      { wrapper }
    )
    expect(invoke).not.toHaveBeenCalled()
  })
})
