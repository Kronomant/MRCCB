import { useState, useMemo, useCallback } from 'react'
import { useRecords, RecordType } from '../../hooks/records/useRecords'

export const useReunionTable = (reunionId: number) => {
  const [search, setSearch] = useState('')
  const [deliveryFilter, setDeliveryFilter] = useState('all')
  const [operationError, setOperationError] = useState<string | null>(null)

  const { records, deleteAtendimento, toggleDelivery } = useRecords(reunionId)

  const filteredRecords = useMemo(
    () =>
      records.filter(
        (r) =>
          String(r.prontuarioNumber).includes(search.trim()) &&
          (deliveryFilter === 'all' || (deliveryFilter === 'returned' ? r.delivered : !r.delivered))
      ),
    [records, search, deliveryFilter]
  )

  const handleDelete = useCallback(
    async (id: number) => {
      const record = records.find((item) => item.id === id)
      if (
        !window.confirm(
          `Excluir o atendimento do prontuário ${record?.prontuarioNumber ?? id} desta reunião? Esta ação não pode ser desfeita.`
        )
      )
        return
      setOperationError(null)
      try {
        await deleteAtendimento.mutateAsync(id)
      } catch {
        setOperationError('Não foi possível excluir o atendimento. Tente novamente.')
      }
    },
    [deleteAtendimento, records]
  )

  const handleToggleDelivery = async (
    atendimentoId: number,
    currentStatus: boolean,
    updateRecordLocally?: (updates: Partial<RecordType>) => void
  ) => {
    try {
      setOperationError(null)
      await toggleDelivery.mutateAsync({ atendimentoId, currentStatus })
      if (updateRecordLocally) {
        updateRecordLocally({ delivered: !currentStatus })
      }
    } catch (err) {
      setOperationError('Não foi possível atualizar a devolução. Tente novamente.')
    }
  }

  return {
    deliveryFilter,
    setDeliveryFilter,
    operationError,
    isDeleting: deleteAtendimento.isPending,
    search,
    setSearch,
    records,
    filteredRecords,
    handleDelete,
    handleToggleDelivery
  }
}
