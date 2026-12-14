import React from 'react'
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogCloseTrigger,
  DialogBackdrop,
  DialogPositioner,
  Button,
  Box,
} from '@chakra-ui/react'
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer'
import { ClosingDocument } from './ClosingDocument'
import { format, parseISO } from 'date-fns'
import { RecordType } from '../../hooks/records/useRecords'

interface ClosingModalProps {
  isOpen: boolean
  onClose: () => void
  cashRegister: CashRegister
  tickets: CashTicket[]
  expenses: CashExpense[]
  summary: {
    totalGasto: number
    totalEspecie: number
    cestas: number
    atendimentos: number
  }
  reunionDate?: string
  institutionName?: string
  records?: RecordType[]
  unities?: Unity[]
  prontuarios?: Prontuario[]
  basketValue?: number
}

export const ClosingModal: React.FC<ClosingModalProps> = ({
  isOpen,
  onClose,
  cashRegister,
  tickets,
  expenses,
  summary,
  reunionDate,
  institutionName = 'Congregação Cristã no Brasil - Obra da Piedade',
  records = [],
  unities = [],
  prontuarios = [],
  basketValue = 0,
}) => {
  const date = reunionDate ?? cashRegister.createdAt ?? ''
  const fileName = `Fechamento_${date ? format(parseISO(date), 'yyyy-MM-dd') : 'Reuniao'}.pdf`

  const totalTickets = tickets.reduce((s, t) => s + t.value, 0)
  const totalExpenses = expenses.reduce((s, e) => s + e.value, 0)

  const document = (
    <ClosingDocument
      institutionName={institutionName}
      date={date}
      openingValue={cashRegister.openingValue}
      availableValue={cashRegister.availableValue}
      openingCounts={cashRegister.openingCounts}
      closingValue={cashRegister.closingValue ?? 0}
      closingCounts={cashRegister.closingCounts}
      closingDifference={cashRegister.closingDifference ?? 0}
      tickets={tickets}
      expenses={expenses}
      totalAttendances={summary.totalEspecie}
      atendimentoCount={summary.atendimentos}
      cestasCount={summary.cestas}
      totalTickets={totalTickets}
      totalExpenses={totalExpenses}
      records={records}
      unities={unities}
      prontuarios={prontuarios}
      basketValue={basketValue}
    />
  )

  return (
    <DialogRoot
      open={isOpen}
      onOpenChange={(e) => !e.open && onClose()}
      placement="center"
      size="xl"
    >
      <DialogBackdrop />
      <DialogPositioner>
        <DialogContent
          h="90vh"
          m="0 20% 0 0"
          rounded="md"
          display="flex"
          flexDirection="column"
          overflow="hidden"
        >
          <DialogHeader borderBottomWidth="1px">
            <DialogTitle>Fechamento de Caixa</DialogTitle>
            <DialogCloseTrigger />
          </DialogHeader>

          <DialogBody p={0} flex="1" display="flex" flexDirection="column" overflow="hidden">
            <Box flex="1" w="100%" h="100%" overflow="hidden">
              <PDFViewer width="100%" height="100%" showToolbar={true} style={{ border: 'none' }}>
                {document}
              </PDFViewer>
            </Box>
          </DialogBody>

          <DialogFooter borderTopWidth="1px">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <PDFDownloadLink document={document} fileName={fileName}>
              {({ loading }) => (
                <Button colorScheme="green" disabled={loading}>
                  {loading ? 'Gerando PDF...' : 'Salvar PDF'}
                </Button>
              )}
            </PDFDownloadLink>
          </DialogFooter>
        </DialogContent>
      </DialogPositioner>
    </DialogRoot>
  )
}
