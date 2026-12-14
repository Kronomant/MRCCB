/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CashRegisterTab } from './CashRegisterTab'

const close = vi.hoisted(() => vi.fn().mockResolvedValue(undefined))
vi.mock('react-icons/fi', async (importOriginal) => await importOriginal())
vi.mock('@chakra-ui/react', () => {
  const Block = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
  return { Box: Block, Flex: Block, Stack: Block, Text: Block, Heading: Block,
    Separator: Block, Grid: Block, GridItem: Block, SimpleGrid: Block,
    Button: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) =>
      <button onClick={onClick}>{children}</button> }
})
vi.mock('../../hooks/cash/useCashRegister', () => ({
  useCashRegister: () => ({
    cashRegister: { id: 1, reunionId: 1, availableValue: 1000, openingValue: 1000, status: 'open' },
    isLoading: false, closeCashRegister: { mutateAsync: close },
    createCashRegister: {}, updateOpening: {}, reopenCashRegister: {}
  })
}))
vi.mock('../../hooks/cash/useCashTickets', () => ({
  useCashTickets: () => ({ tickets: [], totalTickets: 20, createTicket: {}, deleteTicket: {} })
}))
vi.mock('../../hooks/cash/useCashExpenses', () => ({
  useCashExpenses: () => ({ expenses: [], totalExpenses: 30, createExpense: {}, deleteExpense: {} })
}))
vi.mock('../../contexts/TutorialContext', () => ({
  useTutorialContext: () => ({ startTutorial: vi.fn(), hasSeenTutorial: () => true })
}))
vi.mock('../../components/ClosingPDF', () => ({ ClosingModal: () => null }))
vi.mock('../../components/CashRegister', () => ({
  CashTicketForm: () => null,
  CashExpenseForm: () => null,
  CashCountGrid: ({ onTotalChange }: { onTotalChange: (value: number) => void }) =>
    <input aria-label="Dinheiro contado" onChange={event => onTotalChange(Number(event.target.value))} />,
  CashClosingSummary: ({ totalAttendances }: { totalAttendances: number }) =>
    <div>Saídas dos atendimentos: {totalAttendances}</div>
}))

afterEach(cleanup)

describe('auditoria do caixa físico', () => {
  it('usa somente espécie no saldo, resumo e diferença do fechamento', async () => {
    render(<CashRegisterTab reunionId={1}
      summary={{ totalGasto: 950, totalEspecie: 150, cestas: 0, atendimentos: 1 }} />)
    expect(screen.getByText('R$ 800,00')).toBeDefined()
    fireEvent.click(screen.getByText('Fechar Caixa'))
    expect(screen.getByText('Saídas dos atendimentos: 150')).toBeDefined()
    fireEvent.change(screen.getByLabelText('Dinheiro contado'), { target: { value: '800' } })
    fireEvent.click(screen.getByText('Confirmar Fechamento'))
    await waitFor(() => expect(close).toHaveBeenCalledWith({
      id: 1, data: { closingValue: 800, difference: 0, closingCounts: {} }
    }))
  })
})
