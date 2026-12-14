import {
  Stack,
  Checkbox,
  SelectRoot,
  SelectLabel,
  SelectTrigger,
  SelectValueText,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectPositioner,
  ComboboxRoot,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxItem,
  ComboboxItemText,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxControl,
  ComboboxPositioner,
  ComboboxIndicatorGroup,
  ComboboxClearTrigger,
  Portal,
  SimpleGrid,
  Text
} from '@chakra-ui/react'
import { createListCollection } from '@ark-ui/react/collection'
import { CurrencyInput, Input } from '@shared/components'
import { RecordType } from '../../hooks/records/useRecords'
import { REUNION_LABEL_COLORS } from '@reunion/constants'

type CollectionItem = { label: string; value: string }

interface ReunionRecordFormProps {
  prontuarioError?: string | null
  isClosed?: boolean
  splitPayments?: boolean
  record: RecordType
  prontuarioSearch: string
  isNewProntuario: boolean
  selectedUnityId: number | null
  filteredProntuarios: CollectionItem[]
  collection: ReturnType<typeof createListCollection<CollectionItem>>
  unities: Unity[] | undefined
  onRecordChange: (updates: Partial<RecordType>) => void
  onProntuarioSelect: (val: string) => void
  onProntuarioSearch: (val: string) => void
  onUnityChange: (id: number) => void
}

export const ReunionRecordForm = ({
  prontuarioError,
  isClosed = false,
  splitPayments = false,
  record,
  prontuarioSearch,
  isNewProntuario,
  selectedUnityId,
  filteredProntuarios,
  collection,
  unities,
  onRecordChange,
  onProntuarioSelect,
  onProntuarioSearch,
  onUnityChange
}: ReunionRecordFormProps) => {
  return (
    <Stack gap={3}>
      <ComboboxRoot
        collection={collection}
        value={
          record.prontuarioId
            ? [String(record.prontuarioId)]
            : isNewProntuario && record.prontuarioNumber
              ? [`new-${record.prontuarioNumber}`]
              : []
        }
        onValueChange={(details) => onProntuarioSelect(details.value[0] || '')}
        onInputValueChange={(details) => onProntuarioSearch(details.inputValue)}
        inputValue={prontuarioSearch}
        allowCustomValue
        invalid={!!prontuarioError}
      >
        <ComboboxLabel>Prontuário</ComboboxLabel>
        <ComboboxControl>
          <ComboboxInput
            id="atendimento-prontuario"
            aria-label="Prontuário"
            aria-describedby={prontuarioError ? 'atendimento-prontuario-error' : undefined}
            placeholder="Número do prontuário"
          />
          <ComboboxIndicatorGroup>
            <ComboboxClearTrigger aria-label="Limpar prontuário" />
            <ComboboxTrigger aria-label="Mostrar prontuários" />
          </ComboboxIndicatorGroup>
        </ComboboxControl>
        <Portal>
          <ComboboxPositioner>
            <ComboboxContent>
              {filteredProntuarios.map((item) => (
                <ComboboxItem
                  key={item.value}
                  item={item}
                  onPointerDown={(e) => e.preventDefault()}
                >
                  <ComboboxItemText>
                    {item.value.startsWith('new-') ? `+ Criar "${item.label}"` : item.label}
                  </ComboboxItemText>
                  <ComboboxItemIndicator />
                </ComboboxItem>
              ))}
            </ComboboxContent>
          </ComboboxPositioner>
        </Portal>
      </ComboboxRoot>
      {prontuarioError && (
        <Text id="atendimento-prontuario-error" role="alert" color="red.fg" fontSize="sm">
          {prontuarioError}
        </Text>
      )}

      <SelectRoot
        collection={createListCollection<CollectionItem>({
          items: (unities || []).map((u) => ({ label: u.name, value: String(u.id) }))
        })}
        value={[selectedUnityId ? String(selectedUnityId) : '']}
        onValueChange={(details: { value: string[] }) => onUnityChange(Number(details.value[0]))}
      >
        <SelectLabel>Unidade</SelectLabel>
        <SelectTrigger>
          <SelectValueText placeholder="Selecione a unidade" />
        </SelectTrigger>
        <Portal>
          <SelectPositioner>
            <SelectContent>
              {(unities || []).map((u) => (
                <SelectItem key={u.id} item={{ label: u.name, value: String(u.id) }}>
                  <SelectItemText>{u.name}</SelectItemText>
                </SelectItem>
              ))}
            </SelectContent>
          </SelectPositioner>
        </Portal>
      </SelectRoot>

      <SimpleGrid columns={2} gap={3} alignItems="start">
        <CurrencyInput
          label={splitPayments ? 'Valor em espécie' : 'Valor'}
          value={record.valor}
          onChange={(val) => onRecordChange({ valor: val })}
        />

        {splitPayments && (
          <CurrencyInput
            label="Valor em cartão"
            value={record.valorCartao ?? 0}
            onChange={(val) => onRecordChange({ valorCartao: val })}
          />
        )}

        {isClosed && (
          <CurrencyInput
            label="Valor de roupas"
            value={record.valorRoupas ?? 0}
            onChange={(val) => onRecordChange({ valorRoupas: val })}
          />
        )}

        <Input
          label="Quantidade de Cestas"
          type="number"
          min={0}
          step={1}
          value={record.cestas}
          onFocus={(e) => e.target.select()}
          onChange={(e) => onRecordChange({ cestas: Number(e.target.value) })}
        />
      </SimpleGrid>

      <SimpleGrid columns={2} gapX={2} gapY={0} mt={1}>
        <Checkbox.Root
          checked={record.ministerio}
          onCheckedChange={(details) => onRecordChange({ ministerio: !!details.checked })}
        >
          <Checkbox.HiddenInput />
          <Checkbox.Control />
          <Checkbox.Label>Ministério</Checkbox.Label>
        </Checkbox.Root>

        {Object.keys(REUNION_LABEL_COLORS).map((flag) => (
          <Checkbox.Root
            key={flag}
            checked={record.labels.includes(flag)}
            onCheckedChange={(details) => {
              const checked = !!details.checked
              const newLabels = checked
                ? [...record.labels, flag]
                : record.labels.filter((l) => l !== flag)
              onRecordChange({ labels: newLabels })
            }}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>{flag}</Checkbox.Label>
          </Checkbox.Root>
        ))}
      </SimpleGrid>
    </Stack>
  )
}
