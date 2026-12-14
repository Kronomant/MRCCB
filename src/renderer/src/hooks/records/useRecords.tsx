import { useMemo, useCallback } from 'react'
import { useReunion } from '../reunion/useReunion'
import { useAtendimentos } from '../atendimento/useAtendimentos'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invoke } from '@tauri-apps/api/core'

export interface RecordType {
  id: number
  prontuarioId: number
  prontuarioNumber: number
  ministerio: boolean
  roupas: boolean
  valor: number
  valorCartao?: number
  valorRoupas: number
  cestas: number
  labels: string[]
  representacao: boolean
  somenteRoupas: boolean
  valorTotalAprovado: boolean
  delivered: boolean
}

export const useRecords = (reunionId: number) => {
  const queryClient = useQueryClient()
  const { reunions } = useReunion(reunionId)
  const { atendimentos, createAtendimento, updateAtendimento, deleteAtendimento } =
    useAtendimentos(reunionId)

  const toggleDelivery = useMutation({
    mutationFn: async ({
      atendimentoId,
      currentStatus
    }: {
      atendimentoId: number
      currentStatus: boolean
    }) => {
      return await invoke('atendimento_toggle_delivery', {
        id: atendimentoId,
        devolvido: !currentStatus
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['atendimentos', reunionId] })
      queryClient.invalidateQueries({ queryKey: ['reunions'] })
      queryClient.invalidateQueries({ queryKey: ['prontuarios'] })
    }
  })

  const mapAtendimentoToRecord = useCallback((atendimento: Atendimento): RecordType => {
    const labels: string[] = []
    if (atendimento.aprovedValue) labels.push('Valor total aprovado')
    if (atendimento.emergency) labels.push('Emergencial')
    if (atendimento.onlyClothes) labels.push('Somente roupas')
    if (atendimento.representacao) labels.push('Representação')
    if (atendimento.repeat) labels.push('Repetição')
    if (atendimento.roupas) labels.push('Roupas')

    return {
      id: atendimento.id!,
      prontuarioId: atendimento.prontuarioId,
      prontuarioNumber: atendimento.prontuarioNumber,
      ministerio: Boolean(atendimento.ministerio),
      roupas: Boolean(atendimento.roupas),
      valor: atendimento.value,
      valorCartao: atendimento.cardValue ?? 0,
      valorRoupas: atendimento.clothesValue ?? 0,
      cestas: atendimento.foodBasketQuantity,
      labels,
      representacao: atendimento.representacao,
      somenteRoupas: atendimento.onlyClothes,
      valorTotalAprovado: atendimento.aprovedValue,
      delivered: Boolean(atendimento.devolvido)
    }
  }, [])

  const records = useMemo<RecordType[]>(() => {
    return atendimentos?.data ? atendimentos.data.map(mapAtendimentoToRecord) : []
  }, [atendimentos?.data, mapAtendimentoToRecord])

  const summary = useMemo(() => {
    const devolvidoCount = records.filter((r) => r.delivered).length
    return {
      totalAtribuido: reunions.data?.value ?? 0,
      atendimentos: records.length,
      cestas: records.reduce((acc, r) => acc + r.cestas, 0),
      totalEspecie: records.reduce((acc, r) => acc + r.valor, 0),
      totalCartao: records.reduce((acc, r) => acc + (r.valorCartao ?? 0), 0),
      totalGasto: records.reduce((acc, r) => acc + r.valor + (r.valorCartao ?? 0), 0),
      entregues: devolvidoCount,
      data: reunions.data?.date ?? ''
    }
  }, [reunions.data, records])

  return {
    records,
    summary,
    loadError:
      reunions.isError || atendimentos.isError
        ? 'Não foi possível carregar os dados da reunião. Tente novamente.'
        : null,
    retry: () => {
      void reunions.refetch()
      void atendimentos.refetch()
    },
    isLoading: (atendimentos.isLoading || reunions.isLoading) as boolean,
    createAtendimento,
    updateAtendimento,
    deleteAtendimento,
    reunions,
    toggleDelivery
  }
}
