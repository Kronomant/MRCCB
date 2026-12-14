import { Button } from '@chakra-ui/react'
import { DrawerForm } from '@shared/components'
import { ReunionRecordForm } from './ReunionRecordForm'
import { RecordType } from '../../hooks/records/useRecords'

interface ReunionAttendanceDrawerProps {
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  record: RecordType
  isClosed: boolean
  splitPayments?: boolean
  prontuarioSearch: string
  isNewProntuario: boolean
  selectedUnityId: number | null
  filteredProntuarios: any[]
  collection: any
  unities: any[]
  onSaveRecord: () => void
  onRecordChange: (updates: Partial<RecordType>) => void
  onProntuarioSelect: (val: string) => void
  onProntuarioSearch: (val: string) => void
  onUnityChange: (id: number | null) => void
  onToggleDelivery: (id: number, current: boolean) => void
  isSaving?: boolean
  isDirty?: boolean
  saveError?: string | null
  prontuarioError?: string | null
}

export const ReunionAttendanceDrawer = ({
  drawerOpen,
  setDrawerOpen,
  record,
  isClosed,
  splitPayments,
  prontuarioSearch,
  isNewProntuario,
  selectedUnityId,
  filteredProntuarios,
  collection,
  unities,
  onSaveRecord,
  onRecordChange,
  onProntuarioSelect,
  onProntuarioSearch,
  onUnityChange,
  onToggleDelivery,
  isSaving,
  isDirty,
  saveError,
  prontuarioError
}: ReunionAttendanceDrawerProps) => {
  return (
    <DrawerForm
      isLoading={isSaving}
      isDirty={isDirty}
      error={saveError}
      isOpen={drawerOpen}
      onClose={() => setDrawerOpen(false)}
      title={record.id === 0 ? 'Novo Atendimento' : 'Editar Atendimento'}
      primaryLabel="Salvar"
      secondaryLabel="Cancelar"
      onPrimaryAction={onSaveRecord}
      headerActions={
        isClosed &&
        record.id !== 0 && (
          <Button
            type="button"
            size="sm"
            colorPalette={record.delivered ? 'gray' : 'orange'}
            onClick={() => onToggleDelivery(record.id, record.delivered)}
          >
            {record.delivered ? 'DEVOLVIDO' : 'DEVOLVER'}
          </Button>
        )
      }
    >
      <ReunionRecordForm
        prontuarioError={prontuarioError}
        isClosed={isClosed}
        splitPayments={splitPayments}
        record={record}
        prontuarioSearch={prontuarioSearch}
        isNewProntuario={isNewProntuario}
        selectedUnityId={selectedUnityId}
        filteredProntuarios={filteredProntuarios}
        collection={collection}
        unities={unities}
        onRecordChange={onRecordChange}
        onProntuarioSelect={onProntuarioSelect}
        onProntuarioSearch={onProntuarioSearch}
        onUnityChange={onUnityChange}
      />
    </DrawerForm>
  )
}
