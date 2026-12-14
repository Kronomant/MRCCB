/** @vitest-environment jsdom */
import { cleanup, render, screen } from '@testing-library/react'
import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { afterEach, expect, it, vi } from 'vitest'
import { BaseTable } from './BaseTable'

vi.unmock('@chakra-ui/react')
afterEach(cleanup)

it('mantém a tabela e cabeçalhos durante a troca de página, com skeletons e navegação bloqueada', () => {
  const columns: Column<{ id: number; name: string }>[] = [{ header: 'Unidade', accessor: 'name' }]
  const pagination = {
    page: 1,
    pageSize: 25,
    total: 80,
    onPageChange: vi.fn(),
    onPageSizeChange: vi.fn()
  }
  const view = (loading: boolean, data: { id: number; name: string }[], page: number) => (
    <ChakraProvider value={defaultSystem}>
      <BaseTable
        columns={columns}
        data={data}
        isLoading={loading}
        pagination={{ ...pagination, page }}
        onRowClick={vi.fn()}
      />
    </ChakraProvider>
  )
  const { rerender } = render(view(false, [{ id: 1, name: 'Unidade antiga' }], 1))
  const table = screen.getByRole('table')
  const header = screen.getByRole('columnheader', { name: 'Unidade' })
  rerender(view(true, [{ id: 1, name: 'Unidade antiga' }], 2))
  expect(screen.getByRole('table')).toBe(table)
  expect(screen.getByRole('columnheader', { name: 'Unidade' })).toBe(header)
  expect(table.getAttribute('aria-busy')).toBe('true')
  expect(table.querySelectorAll('tbody tr').length).toBe(25)
  expect(screen.getByRole('status').textContent).toBe('Carregando registros…')
  expect(screen.queryByText('Unidade antiga')).toBeNull()
  expect((screen.getByRole('button', { name: 'Próxima' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText('26–50 de 80')).toBeTruthy()
  rerender(view(false, [{ id: 26, name: 'Unidade seguinte' }], 2))
  expect(screen.getByRole('table')).toBe(table)
  expect(table.getAttribute('aria-busy')).toBe('false')
  expect(screen.getByRole('button', { name: 'Unidade seguinte' })).toBeTruthy()
})
