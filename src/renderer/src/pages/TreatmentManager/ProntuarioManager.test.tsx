/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoke } from '@tauri-apps/api/core'
import { ProntuarioManager } from './ProntuarioManager'

vi.unmock('@chakra-ui/react')
vi.unmock('react-icons/fi')
vi.unmock('@ark-ui/react/collection')
vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }))
vi.mock('../../contexts/TutorialContext', () => ({
  useTutorialContext: () => ({ startTutorial: vi.fn(), hasSeenTutorial: () => true })
}))
vi.mock('../../hooks/useUnsavedChanges', () => ({ useUnsavedChanges: vi.fn() }))
vi.mock('@shared/components', async () => {
  const { Input } = await import('../../shared/components/Input/Input')
  const { DrawerForm } = await import('../../shared/components/DrawerForm/DrawerForm')
  const { PageHeader } = await import('../../shared/components/PageHeader/Header')
  const { PageContainer } = await import('../../shared/components/PageContainer/PageContainer')
  return {
    Input,
    DrawerForm,
    PageHeader,
    PageContainer,
    SyncButton: () => null,
    BaseTable: ({ data, columns }: { data: Prontuario[]; columns: Column<Prontuario>[] }) => (
      <div>
        {data.map((row) => (
          <div key={row.id}>
            {columns.map((col) => (
              <div key={col.header}>{col.customRender?.(row)}</div>
            ))}
          </div>
        ))}
      </div>
    )
  }
})

let record: Prontuario
let failSave: boolean
beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) =>
    window.setTimeout(() => fn(0), 0)
  )
  vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  record = {
    id: 42,
    number: 1042,
    unityId: 1,
    ministry: false,
    status: 'active',
    createdAt: '2026-12-14T12:00:00Z',
    updatedAt: '2026-12-14T12:00:00Z'
  }
  failSave = false
  vi.mocked(invoke).mockReset()
  vi.mocked(invoke).mockImplementation(async (command, args) => {
    if (command === 'prontuario_get_page')
      return { items: [{ ...record }], total: 1, page: 1, pageSize: 25 }
    if (command === 'prontuario_get_by_id') return { ...record }
    if (command === 'unity_get_all') return [{ id: 1, name: 'Unidade Central' }]
    if (command === 'prontuario_update') {
      if (failSave) throw new Error('offline')
      record = { ...record, ...(args as { data: Partial<Prontuario> }).data }
      return { ...record }
    }
    return []
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  })
  render(
    <ChakraProvider value={defaultSystem}>
      <QueryClientProvider client={client}>
        <ProntuarioManager />
      </QueryClientProvider>
    </ChakraProvider>
  )
}
async function editFromDetails() {
  fireEvent.click(await screen.findByRole('button', { name: 'Ver prontuário 1042' }))
  await screen.findByRole('heading', { name: 'Prontuário #1042' })
  fireEvent.click(screen.getByRole('button', { name: 'Editar prontuário' }))
  await screen.findByRole('region', { name: 'Editar prontuário #1042' })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  const field = screen.getByLabelText('Número do Prontuário') as HTMLInputElement
  await waitFor(() => expect(document.activeElement).toBe(field))
  return field
}

describe('edição a partir dos detalhes do prontuário', () => {
  it('mantém na listagem a edição iniciada por ela e impede números inválidos', async () => {
    setup()
    fireEvent.click(await screen.findByRole('button', { name: 'Editar prontuário 1042' }))
    const field = screen.getByLabelText('Número do Prontuário')
    fireEvent.change(field, { target: { value: '0' } })
    // Submit the form directly so schema validation is exercised in addition to native min=1.
    fireEvent.submit(screen.getByRole('region', { name: 'Editar prontuário #1042' }))
    expect((await screen.findByRole('alert')).textContent).toBe(
      'O número do prontuário deve ser maior que zero.'
    )
    expect(vi.mocked(invoke).mock.calls.some(([command]) => command === 'prontuario_update')).toBe(
      false
    )
    fireEvent.change(field, { target: { value: '2042' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    await screen.findByText('Prontuário atualizado com sucesso.')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByRole('region', { name: /Editar prontuário/ })).toBeNull()
  })

  it('retorna ao modal com os dados atualizados e confirmação depois de salvar', async () => {
    setup()
    const field = await editFromDetails()
    expect(field.value).toBe('1042')
    fireEvent.change(field, { target: { value: '2042' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    await screen.findByRole('heading', { name: 'Prontuário #2042' })
    expect(screen.getByRole('status').textContent).toBe('Prontuário atualizado com sucesso.')
    expect(screen.queryByRole('region', { name: /Editar prontuário/ })).toBeNull()
  })

  it('preserva a edição ao recusar descarte e volta aos dados originais quando confirmado', async () => {
    setup()
    const field = await editFromDetails()
    fireEvent.change(field, { target: { value: '2042' } })
    vi.mocked(window.confirm).mockReturnValue(false)
    fireEvent.click(screen.getByRole('button', { name: 'Voltar aos detalhes' }))
    expect(field.value).toBe('2042')
    expect(screen.getByRole('region', { name: /Editar prontuário/ })).toBeTruthy()
    vi.mocked(window.confirm).mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: 'Voltar aos detalhes' }))
    await screen.findByRole('heading', { name: 'Prontuário #1042' })
    expect(vi.mocked(invoke).mock.calls.some(([command]) => command === 'prontuario_update')).toBe(
      false
    )
  })

  it('mantém os campos preenchidos na falha e retorna aos detalhes após tentar novamente', async () => {
    setup()
    const field = await editFromDetails()
    fireEvent.change(field, { target: { value: '2042' } })
    failSave = true
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Seus dados foram mantidos')
    expect(field.value).toBe('2042')
    failSave = false
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    await screen.findByRole('heading', { name: 'Prontuário #2042' })
  })
})
