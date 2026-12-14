import { Flex, Button, NativeSelect, Field } from '@chakra-ui/react'
import { FiPlus } from 'react-icons/fi'
import { Input } from '@shared/components'

interface ReunionAttendanceToolbarProps {
  search: string
  setSearch: (val: string) => void
  isClosed: boolean
  onAddRecord: () => void
  deliveryFilter?: string
  setDeliveryFilter?: (val: string) => void
}
export const ReunionAttendanceToolbar = ({
  search,
  setSearch,
  isClosed,
  onAddRecord,
  deliveryFilter = 'all',
  setDeliveryFilter
}: ReunionAttendanceToolbarProps) => (
  <Flex id="reunion-search" mb={3} gap={2} align="end" wrap="wrap" flexShrink={0}>
    <Input
      label="Pesquisar atendimento"
      placeholder="Número do prontuário"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      width="240px"
    />
    {isClosed && setDeliveryFilter && (
      <Field.Root w="180px" gap={1}>
        <Field.Label fontSize="sm" color="fg.muted">
          Devolução
        </Field.Label>
        <NativeSelect.Root size="sm">
          <NativeSelect.Field
            value={deliveryFilter}
            onChange={(e) => setDeliveryFilter(e.target.value)}
          >
            <option value="all">Todos</option>
            <option value="pending">Pendentes</option>
            <option value="returned">Devolvidos</option>
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Field.Root>
    )}
    {(search || deliveryFilter !== 'all') && (
      <Button
        variant="ghost"
        onClick={() => {
          setSearch('')
          setDeliveryFilter?.('all')
        }}
      >
        Limpar
      </Button>
    )}
    {!isClosed && (
      <Button id="reunion-add-btn" colorPalette="blue" onClick={onAddRecord}>
        <FiPlus /> Adicionar atendimento
      </Button>
    )}
  </Flex>
)
