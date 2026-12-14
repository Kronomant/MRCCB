import { Flex, Button, Tag, Text, Checkbox, Box } from '@chakra-ui/react'
import { FiEye, FiTrash2 } from 'react-icons/fi'
import { BaseTable } from '@shared/components'
import { RecordType } from '../../hooks/records/useRecords'
import { REUNION_LABEL_COLORS } from '@reunion/constants'

type Column<T> = globalThis.Column<T>

interface ReunionAttendanceTableProps {
  filteredRecords: RecordType[]
  isLoading: boolean
  error?: string | null
  onRetry?: () => void
  isDeleting?: boolean
  hasFilters?: boolean
  onClearFilters?: () => void
  onAddRecord?: () => void
  isClosed: boolean
  splitPayments?: boolean
  drawerOpen: boolean
  onViewRecord: (record: RecordType) => void
  onDeleteRecord: (id: number) => void
  onToggleDelivery: (id: number, current: boolean) => void
}

export const ReunionAttendanceTable = ({
  error,
  onRetry,
  isDeleting,
  hasFilters,
  onClearFilters,
  onAddRecord,
  filteredRecords,
  isLoading,
  isClosed,
  splitPayments = false,
  drawerOpen,
  onViewRecord,
  onDeleteRecord,
  onToggleDelivery
}: ReunionAttendanceTableProps) => {
  const columns: Column<RecordType>[] = [
    {
      header: 'Prontuário',
      accessor: 'prontuarioNumber',
      customRender: (row: RecordType) => (
        <Flex>
          {row.prontuarioNumber}
          {row.ministerio === true ? (
            <Tag.Root colorPalette="blue" ml={2}>
              Ministério
            </Tag.Root>
          ) : null}
        </Flex>
      )
    },
    {
      header: splitPayments ? 'Espécie (R$)' : 'Valor (R$)',
      accessor: 'valor',
      customRender: (row: RecordType) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(row.valor)
    },
    ...(splitPayments
      ? [{
          header: 'Cartão (R$)',
          customRender: (row: RecordType) =>
            new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(row.valorCartao ?? 0)
        }]
      : []),
    { header: 'Cestas', accessor: 'cestas' },
    {
      header: 'Características',
      accessor: 'labels',
      customRender: (row: RecordType) => (
        <Flex gap={1} wrap="wrap">
          {row.labels.map((label: string) => (
            <Tag.Root colorPalette={REUNION_LABEL_COLORS[label] || 'gray'} key={label}>
              {label}
            </Tag.Root>
          ))}
        </Flex>
      )
    },
    ...(isClosed
      ? [
          {
            header: 'Devolvido',
            accessor: 'delivered' as keyof RecordType,
            customRender: (row: RecordType) => (
              <Checkbox.Root
                aria-label={`Marcar prontuário ${row.prontuarioNumber} como ${row.delivered ? 'pendente' : 'devolvido'}`}
                checked={row.delivered}
                onCheckedChange={() => onToggleDelivery(row.id, row.delivered)}
                onClick={(e) => {
                  e.stopPropagation()
                }}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
              </Checkbox.Root>
            )
          }
        ]
      : []),
    {
      header: 'Ações',
      customRender: (row: RecordType) => (
        <Flex gap={2}>
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Editar atendimento do prontuário ${row.prontuarioNumber}`}
            onClick={(e) => {
              e.stopPropagation()
              onViewRecord(row)
            }}
          >
            <FiEye />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            colorPalette="red"
            disabled={isDeleting}
            aria-label={`Excluir atendimento do prontuário ${row.prontuarioNumber}`}
            onClick={(e) => {
              e.stopPropagation()
              onDeleteRecord(row.id)
            }}
          >
            <FiTrash2 />
          </Button>
        </Flex>
      )
    }
  ]

  return (
    <Box id="reunion-table" w="full" h="full" transition="width 0.4s cubic-bezier(.4,0,.2,1)">
      <BaseTable
        drawerOpen={drawerOpen}
        data={filteredRecords}
        columns={columns}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        emptyMessage={
          hasFilters ? 'Nenhum atendimento corresponde à busca' : 'Nenhum atendimento registrado'
        }
        emptyDescription={
          hasFilters
            ? 'Limpe a busca para ver todos os atendimentos.'
            : isClosed
              ? 'Esta reunião foi encerrada sem atendimentos.'
              : 'Adicione o primeiro atendimento desta reunião.'
        }
        emptyAction={
          hasFilters ? (
            <Button variant="outline" onClick={onClearFilters}>
              Limpar busca
            </Button>
          ) : !isClosed && onAddRecord ? (
            <Button variant="outline" onClick={onAddRecord}>
              Adicionar atendimento
            </Button>
          ) : undefined
        }
      />
    </Box>
  )
}
