import React, { useState, useEffect, useRef } from 'react'
import {
  Box,
  Button,
  Flex,
  Stack,
  Text,
  Heading,
  Separator,
  Grid,
  GridItem,
  SimpleGrid
} from '@chakra-ui/react'
import {
  CashCountGrid,
  CashTicketForm,
  CashExpenseForm,
  CashClosingSummary
} from '../../components/CashRegister'
import { useCashRegister } from '../../hooks/cash/useCashRegister'
import { useCashTickets } from '../../hooks/cash/useCashTickets'
import { useCashExpenses } from '../../hooks/cash/useCashExpenses'
import { CurrencyInput } from '@shared/components'
import { ClosingModal } from '../../components/ClosingPDF'
import {
  FiSave,
  FiLock,
  FiFileText,
  FiCheck,
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiActivity,
  FiUnlock,
  FiHelpCircle
} from 'react-icons/fi'
import { useTutorialContext } from '../../contexts/TutorialContext'

import { RecordType } from '../../hooks/records/useRecords'

interface CashRegisterTabProps {
  reunionId: number
  reunionStatus?: string
  summary: {
    totalGasto: number
    totalEspecie: number
    cestas: number
    atendimentos: number
  }
  reunionDate?: string
  records?: RecordType[]
  unities?: Unity[]
  prontuarios?: Prontuario[]
  basketValue?: number
}

type TabView = 'opening' | 'transactions' | 'closing' | 'summary'
type StepState = 'active' | 'completed' | 'locked'

const STEPS: { key: TabView; label: string }[] = [
  { key: 'opening', label: 'Abertura' },
  { key: 'transactions', label: 'Lançamentos' },
  { key: 'closing', label: 'Fechamento' },
  { key: 'summary', label: 'Resumo' }
]

function resolveStepState(
  stepKey: TabView,
  currentView: TabView,
  cashRegister?: { status: string } | null
): StepState {
  if (stepKey === currentView) return 'active'
  switch (stepKey) {
    case 'opening':
      return cashRegister ? 'completed' : 'locked'
    case 'transactions':
    case 'closing':
      return cashRegister ? 'completed' : 'locked'
    case 'summary':
      return cashRegister?.status === 'closed' ? 'completed' : 'locked'
  }
}

const CashStatCard: React.FC<{
  label: string
  value: string
  accent: string
  icon: React.ElementType
}> = ({ label, value, accent, icon: Icon }) => (
  <Box bg="bg.subtle" px={4} py={3} rounded="md" border="1px solid" borderColor="border">
    <Flex justify="space-between" align="center" mb={1}>
      <Text fontSize="xs" color="fg.muted" fontWeight="medium">
        {label}
      </Text>
      <Box color={accent}>
        <Icon size={14} />
      </Box>
    </Flex>
    <Text fontWeight="bold" fontSize="lg" lineHeight="tight">
      {value}
    </Text>
  </Box>
)

const CashStepper: React.FC<{
  currentView: TabView
  cashRegister?: { status: string } | null
  onNavigate: (v: TabView) => void
  onHelpClick: () => void
}> = ({ currentView, cashRegister, onNavigate, onHelpClick }) => (
  <Flex
    id="cash-stepper"
    align="center"
    mb={3}
    p={4}
    bg="bg.subtle"
    rounded="lg"
    border="1px solid"
    borderColor="border"
  >
    {STEPS.map((step, index) => {
      const state = resolveStepState(step.key, currentView, cashRegister)
      const isClickable = state === 'completed'
      const isLast = index === STEPS.length - 1
      return (
        <React.Fragment key={step.key}>
          <Flex
            id={`cash-step-${step.key}`}
            direction="column"
            align="center"
            flex="0 0 auto"
            gap={1}
            px={2}
            cursor={isClickable ? 'pointer' : 'default'}
            onClick={() => isClickable && onNavigate(step.key)}
          >
            <Box
              w="32px"
              h="32px"
              rounded="full"
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontWeight="bold"
              fontSize="sm"
              transition="all 0.2s"
              bg={state === 'active' ? 'blue.500' : state === 'completed' ? 'green.500' : undefined}
              color={state === 'locked' ? 'fg.subtle' : 'white'}
              border={state === 'locked' ? '2px solid' : 'none'}
              borderColor="border"
            >
              {state === 'completed' ? <FiCheck size={14} /> : index + 1}
            </Box>
            <Text
              fontSize="xs"
              fontWeight={state === 'active' ? 'bold' : 'medium'}
              whiteSpace="nowrap"
              color={
                state === 'active' ? 'blue.500' : state === 'completed' ? 'green.500' : 'fg.subtle'
              }
            >
              {step.label}
            </Text>
          </Flex>
          {!isLast && (
            <Box
              flex="1"
              h="2px"
              mx={1}
              mb={4}
              bg={state === 'completed' ? 'green.500' : 'border'}
              transition="background 0.3s"
            />
          )}
        </React.Fragment>
      )
    })}
    <Box ml="auto" pl={4}>
      <Box
        id="cash-register-help-btn"
        as="button"
        color="fg.muted"
        _hover={{ color: 'blue.500' }}
        transition="color 0.2s"
        title="Ajuda e Tutorial"
        onClick={onHelpClick}
        display="flex"
        alignItems="center"
      >
        <FiHelpCircle size={18} />
      </Box>
    </Box>
  </Flex>
)

export const CashRegisterTab: React.FC<CashRegisterTabProps> = ({
  reunionId,
  summary,
  reunionDate,
  records = [],
  unities = [],
  prontuarios = [],
  basketValue = 0
}) => {
  const {
    cashRegister,
    isLoading: isRegLoading,
    createCashRegister,
    updateOpening,
    closeCashRegister,
    reopenCashRegister
  } = useCashRegister(reunionId)

  const { tickets, totalTickets, createTicket, deleteTicket } = useCashTickets(reunionId)

  const { expenses, totalExpenses, createExpense, deleteExpense } = useCashExpenses(reunionId)

  const { startTutorial, hasSeenTutorial } = useTutorialContext()

  const [view, setView] = useState<TabView>('opening')
  const [openingValues, setOpeningValues] = useState({
    openingValue: 0,
    availableValue: 0
  })
  const [closingPhysicalValue, setClosingPhysicalValue] = useState(0)
  const [openingCounts, setOpeningCounts] = useState<Record<number, number>>({})
  const [closingCounts, setClosingCounts] = useState<Record<number, number>>({})
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false)

  const lastInitializedReunionIdRef = useRef<number | null>(null)
  const lastCashRegisterStatusRef = useRef<string | null>(null)
  const lastCashRegisterIdRef = useRef<number | null>(null)

  const handleHelpClick = () => startTutorial('cashRegister')

  useEffect(() => {
    if (!hasSeenTutorial('cashRegister')) {
      startTutorial('cashRegister')
    }
  }, [])

  useEffect(() => {
    if (isRegLoading) return

    const currentStatus = cashRegister?.status ?? null
    const currentId = cashRegister?.id ?? null

    const isNewReunion = reunionId !== lastInitializedReunionIdRef.current
    const isStatusChanged = currentStatus !== lastCashRegisterStatusRef.current
    const isIdChanged = currentId !== lastCashRegisterIdRef.current

    if (isNewReunion || isStatusChanged || isIdChanged) {
      lastInitializedReunionIdRef.current = reunionId
      lastCashRegisterStatusRef.current = currentStatus
      lastCashRegisterIdRef.current = currentId

      if (cashRegister) {
        setOpeningValues({
          openingValue: cashRegister.openingValue,
          availableValue: cashRegister.availableValue
        })
        setOpeningCounts(cashRegister.openingCounts || {})
        setClosingCounts(cashRegister.closingCounts || {})
        setClosingPhysicalValue(cashRegister.closingValue ?? 0)
      } else {
        setOpeningValues({
          openingValue: 0,
          availableValue: 0
        })
        setOpeningCounts({})
        setClosingCounts({})
        setClosingPhysicalValue(0)
      }

      if (isNewReunion) {
        if (cashRegister) {
          if (cashRegister.status === 'closed') {
            setView('summary')
          } else {
            setView('transactions')
          }
        } else {
          setView('opening')
        }
      }
    }
  }, [cashRegister, isRegLoading, reunionId])

  const saldoDisponivel = cashRegister?.availableValue || 0
  const totalSaidas = summary.totalEspecie + totalTickets + totalExpenses
  const saldoEstimado = saldoDisponivel - totalSaidas
  const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const handleCreateOpening = async () => {
    await createCashRegister.mutateAsync({
      reunionId,
      openingValue: openingValues.openingValue,
      availableValue: openingValues.availableValue,
      openingCounts
    })
    setView('transactions')
  }

  const handleUpdateOpening = async () => {
    await updateOpening.mutateAsync({
      id: cashRegister!.id!,
      data: {
        openingValue: openingValues.openingValue,
        availableValue: openingValues.availableValue,
        openingCounts
      }
    })
    setView('transactions')
  }

  const handleReopen = async () => {
    await reopenCashRegister.mutateAsync(cashRegister!.id)
    setView('closing')
  }

  const handleClose = async () => {
    const totalOut = summary.totalEspecie + totalTickets + totalExpenses
    const expectedValue = (cashRegister?.availableValue || 0) - totalOut
    const difference = closingPhysicalValue - expectedValue

    await closeCashRegister.mutateAsync({
      id: cashRegister!.id,
      data: {
        closingValue: closingPhysicalValue,
        difference,
        closingCounts
      }
    })
    setView('summary')
  }

  if (isRegLoading) return <Text>Carregando caixa...</Text>

  // --- VIEW: ABERTURA ---
  if (view === 'opening') {
    return (
      <Stack gap={0} h="100%">
        <CashStepper
          currentView={view}
          cashRegister={cashRegister}
          onNavigate={setView}
          onHelpClick={handleHelpClick}
        />
        <Box flex="1" overflowY="auto" minH="0" pb={4}>
          <Grid templateColumns={{ base: '1fr', lg: 'repeat(12, minmax(0, 1fr))' }} gap={3}>
            <GridItem colSpan={{ base: 1, lg: 7 }}>
              <CashCountGrid
                onTotalChange={(total: number) =>
                  setOpeningValues((prev) => ({ ...prev, openingValue: total }))
                }
                onCountsChange={setOpeningCounts}
                initialCounts={openingCounts}
              />
            </GridItem>
            <GridItem colSpan={{ base: 1, lg: 5 }}>
              <Stack
                gap={3}
                p={4}
                border="1px solid"
                borderColor="border"
                rounded="lg"
                bg="bg.subtle"
              >
                <Heading size="md">
                  {cashRegister ? 'Editar Abertura' : 'Abertura de Caixa'}
                </Heading>
                <Stack gap={4}>
                  <CurrencyInput
                    label="Valor Total em Caixa (espécie)"
                    value={openingValues.openingValue}
                    onChange={(val: number) =>
                      setOpeningValues((prev) => ({ ...prev, openingValue: val }))
                    }
                  />
                  <CurrencyInput
                    label="Valor Disponibilizado para Reunião (espécie)"
                    value={openingValues.availableValue}
                    onChange={(val: number) =>
                      setOpeningValues((prev) => ({ ...prev, availableValue: val }))
                    }
                  />
                  <Text fontSize="sm" color="fg.muted">
                    Informe apenas dinheiro em espécie. Valores em cartão não entram no saldo do caixa.
                  </Text>
                  {cashRegister ? (
                    <Button
                      colorPalette="blue"
                      size="sm"
                      onClick={handleUpdateOpening}
                      loading={updateOpening.isPending}
                      disabled={openingValues.availableValue <= 0}
                    >
                      <FiSave style={{ marginRight: '8px' }} /> Salvar Alterações
                    </Button>
                  ) : (
                    <Button
                      colorPalette="blue"
                      size="sm"
                      onClick={handleCreateOpening}
                      loading={createCashRegister.isPending}
                      disabled={openingValues.availableValue <= 0}
                    >
                      <FiSave style={{ marginRight: '8px' }} /> Abrir Caixa
                    </Button>
                  )}
                </Stack>
              </Stack>
            </GridItem>
          </Grid>
        </Box>
      </Stack>
    )
  }

  // --- VIEW: LANÇAMENTOS (TRANSACTIONS) ---
  if (view === 'transactions') {
    return (
      <Stack gap={0} h="100%">
        <CashStepper
          currentView={view}
          cashRegister={cashRegister}
          onNavigate={setView}
          onHelpClick={handleHelpClick}
        />
        <Box flex="1" overflowY="auto" minH="0" pb={4}>
          <SimpleGrid columns={{ base: 2, lg: 4 }} gap={3} mb={3}>
            <CashStatCard
              label="Saldo Disponível"
              value={formatBRL(saldoDisponivel)}
              accent="blue.500"
              icon={FiDollarSign}
            />
            <CashStatCard
              label="Total Passagens"
              value={formatBRL(totalTickets)}
              accent="purple.500"
              icon={FiTrendingUp}
            />
            <CashStatCard
              label="Total Despesas"
              value={formatBRL(totalExpenses)}
              accent="orange.500"
              icon={FiTrendingDown}
            />
            <CashStatCard
              label="Saldo Estimado"
              value={formatBRL(saldoEstimado)}
              accent={saldoEstimado >= 0 ? 'green.500' : 'red.500'}
              icon={FiActivity}
            />
          </SimpleGrid>

          <Flex
            justify="space-between"
            align="center"
            mb={3}
            p={4}
            bg="bg.subtle"
            border="1px solid"
            borderColor="border"
            rounded="md"
          >
            <Box>
              <Heading size="sm">Controle de Fluxo</Heading>
              <Text color="fg.muted" fontSize="sm">
                Registre as passagens e notas de gasto da reunião.
              </Text>
            </Box>
            <Button
              colorPalette="orange"
              variant="outline"
              size="sm"
              onClick={() => setView('closing')}
            >
              <FiLock style={{ marginRight: '8px' }} /> Fechar Caixa
            </Button>
          </Flex>

          <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, minmax(0, 1fr))' }} gap={3}>
            <GridItem>
              <Box h="100%" border="1px solid" borderColor="border" rounded="lg" p={4}>
                <Box mb={4}>
                  <Heading size="sm" color="blue.500">
                    Passagens de Voluntários
                  </Heading>
                  <Text fontSize="xs" color="fg.muted">
                    Transporte de voluntários em trânsito
                  </Text>
                </Box>
                <CashTicketForm
                  tickets={tickets}
                  onAdd={(data: any) =>
                    createTicket.mutate({
                      ...data,
                      reunionId,
                      cashRegisterId: cashRegister!.id
                    })
                  }
                  onDelete={(id: number) => deleteTicket.mutate(id)}
                />
              </Box>
            </GridItem>
            <GridItem>
              <Box h="100%" border="1px solid" borderColor="border" rounded="lg" p={4}>
                <Box mb={4}>
                  <Heading size="sm" color="orange.500">
                    Notas de Gasto
                  </Heading>
                  <Text fontSize="xs" color="fg.muted">
                    Despesas avulsas com nota fiscal
                  </Text>
                </Box>
                <CashExpenseForm
                  expenses={expenses}
                  onAdd={(data: any) =>
                    createExpense.mutate({
                      ...data,
                      reunionId,
                      cashRegisterId: cashRegister!.id
                    })
                  }
                  onDelete={(id: number) => deleteExpense.mutate(id)}
                />
              </Box>
            </GridItem>
          </Grid>
        </Box>
      </Stack>
    )
  }

  // --- VIEW: FECHAMENTO (CLOSING) ---
  if (view === 'closing') {
    return (
      <Stack gap={0} h="100%">
        <CashStepper
          currentView={view}
          cashRegister={cashRegister}
          onNavigate={setView}
          onHelpClick={handleHelpClick}
        />
        <Box flex="1" overflowY="auto" minH="0" pb={4}>
          <Grid templateColumns={{ base: '1fr', lg: 'repeat(12, minmax(0, 1fr))' }} gap={3}>
            <GridItem colSpan={{ base: 1, lg: 7 }}>
              <CashCountGrid
                onTotalChange={(total: number) => setClosingPhysicalValue(total)}
                onCountsChange={setClosingCounts}
                initialCounts={closingCounts}
              />
            </GridItem>
            <GridItem colSpan={{ base: 1, lg: 5 }}>
              <Stack gap={3}>
                <CashClosingSummary
                  availableValue={cashRegister!.availableValue}
                  totalAttendances={summary.totalEspecie}
                  totalBasketsValue={0}
                  totalTickets={totalTickets}
                  totalExpenses={totalExpenses}
                  physicalValue={closingPhysicalValue}
                />
                <Button
                  colorPalette="red"
                  size="sm"
                  onClick={handleClose}
                  loading={closeCashRegister.isPending}
                >
                  <FiLock style={{ marginRight: '8px' }} /> Confirmar Fechamento
                </Button>
              </Stack>
            </GridItem>
          </Grid>
        </Box>
      </Stack>
    )
  }

  // --- VIEW: RESUMO FINAL (SUMMARY) ---
  if (view === 'summary') {
    return (
      <Stack gap={0} h="100%">
        <CashStepper
          currentView={view}
          cashRegister={cashRegister}
          onNavigate={setView}
          onHelpClick={handleHelpClick}
        />
        <Box flex="1" overflowY="auto" minH="0" pb={4}>
          <Flex justify="space-between" align="center" mb={4}>
            <Box>
              <Heading size="md">Caixa Encerrado</Heading>
              <Text color="fg.muted">O relatório financeiro desta reunião está pronto.</Text>
            </Box>
            <Flex gap={2}>
              <Button
                colorPalette="orange"
                variant="outline"
                onClick={handleReopen}
                loading={reopenCashRegister.isPending}
              >
                <FiUnlock style={{ marginRight: '8px' }} /> Reabrir Caixa
              </Button>
              <Button colorPalette="green" onClick={() => setIsPDFModalOpen(true)}>
                <FiFileText style={{ marginRight: '8px' }} /> Exportar Fechamento (PDF)
              </Button>
            </Flex>
          </Flex>

          <Separator mb={3} />

          <Box maxW="600px" mx="auto" w="100%">
            <CashClosingSummary
              availableValue={cashRegister!.availableValue}
              totalAttendances={summary.totalEspecie}
              totalBasketsValue={0}
              totalTickets={totalTickets}
              totalExpenses={totalExpenses}
              physicalValue={cashRegister!.closingValue || 0}
            />
          </Box>
        </Box>

        {cashRegister && (
          <ClosingModal
            isOpen={isPDFModalOpen}
            onClose={() => setIsPDFModalOpen(false)}
            cashRegister={cashRegister}
            tickets={tickets}
            expenses={expenses}
            summary={summary}
            reunionDate={reunionDate}
            records={records}
            unities={unities}
            prontuarios={prontuarios}
            basketValue={basketValue}
          />
        )}
      </Stack>
    )
  }

  return null
}
