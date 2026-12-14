/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { TablePagination } from './TablePagination'
import type { TablePagination as PaginationProps } from '../../../types/pagination'

vi.unmock('@chakra-ui/react')
afterEach(cleanup)

function show(overrides: Partial<PaginationProps> = {}) {
  const props = {
    page: 1,
    pageSize: 25,
    total: 2500,
    onPageChange: vi.fn(),
    onPageSizeChange: vi.fn(),
    ...overrides
  }
  const view = render(
    <ChakraProvider value={defaultSystem}>
      <TablePagination {...props} />
    </ChakraProvider>
  )
  return { props, ...view }
}

describe('controle de paginação', () => {
  it('mostra o total e páginas numeradas com limites e navegação acessível', () => {
    const { props } = show()
    expect(screen.getByText('1–25 de 2500')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Anterior' }) as HTMLButtonElement).disabled).toBe(
      true
    )
    expect(screen.getByRole('button', { name: 'Página 1' }).getAttribute('aria-current')).toBe(
      'page'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Página 100' }))
    expect(props.onPageChange).toHaveBeenCalledWith(100)
    fireEvent.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(props.onPageChange).toHaveBeenCalledWith(2)
    expect(screen.getAllByRole('button').length).toBeLessThan(10)
    fireEvent.change(screen.getByRole('combobox', { name: 'Registros por página' }), {
      target: { value: '50' }
    })
    expect(props.onPageSizeChange).toHaveBeenCalledWith(50)
  })

  it('desabilita próxima na última página e mostra a faixa parcial', () => {
    show({ page: 3, total: 63 })
    expect(screen.getByText('51–63 de 63')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Próxima' }) as HTMLButtonElement).disabled).toBe(
      true
    )
  })

  it('trata lista vazia e bloqueia alterações durante carregamento', () => {
    show({ total: 0, isFetching: true })
    expect(screen.getByText('0–0 de 0')).toBeTruthy()
    for (const button of screen.getAllByRole('button'))
      expect((button as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('combobox') as HTMLSelectElement).disabled).toBe(true)
  })
})
