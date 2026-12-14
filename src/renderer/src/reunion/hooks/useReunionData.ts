import { useNavigate } from 'react-router-dom'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { useRecords } from '../../hooks/records/useRecords'
import { useProntuarios } from '../../hooks/prontuario'
import { useUnities } from '../../hooks/unity'
import { updateReunion } from '../../services/reunionService'
import { ReunionStatus } from '../../types/reunion-status'

export const useReunionData = (reunionId: number) => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    records: hookRecords,
    summary,
    isLoading,
    loadError,
    retry,
    reunions
  } = useRecords(reunionId)

  const { getProntuariosForReunion } = useProntuarios({
    fetchAll: false,
    fetchActive: false // active fetched in form when drawer opens
  })

  const { data: reunionProntuarios } = getProntuariosForReunion(hookRecords)
  const { unities } = useUnities()

  const updateReunionMutation = useMutation({
    mutationFn: updateReunion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reunion', reunionId] })
      queryClient.invalidateQueries({ queryKey: ['reunions'] })
    }
  })

  const handleCloseReunion = async () => {
    try {
      const currentReunion = reunions.data
      if (!currentReunion) return

      await updateReunionMutation.mutateAsync({
        ...currentReunion,
        status: ReunionStatus.FINISHED
      })

      navigate('/reunioes', { state: { notice: `Reunião ${currentReunion.name} encerrada.` } })
    } catch (err) {
      throw new Error(
        'Não foi possível encerrar a reunião. Confira a conexão com o banco e tente novamente.'
      )
    }
  }

  const handleReopenReunion = async () => {
    try {
      const currentReunion = reunions.data
      if (!currentReunion) return

      await updateReunionMutation.mutateAsync({
        ...currentReunion,
        status: ReunionStatus.IN_PROGRESS
      })
    } catch (err) {
      throw new Error('Não foi possível reabrir a reunião. Tente novamente.')
    }
  }

  return {
    navigate,
    isLoading,
    loadError,
    retry,
    summary,
    records: hookRecords,
    prontuarios: reunionProntuarios || [],
    unities,
    reunionStatus: reunions.data?.status,
    reunion: reunions.data,
    handleCloseReunion,
    handleReopenReunion
  }
}
