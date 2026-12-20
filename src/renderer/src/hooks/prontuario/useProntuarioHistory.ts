import { useQuery } from '@tanstack/react-query'
import { invoke } from '@tauri-apps/api/core'

export function useProntuarioHistory(prontuarioId: number, enabled: boolean) {
  return useQuery({
    queryKey: ['prontuario', prontuarioId, 'history'],
    staleTime: 0,
    enabled: enabled && prontuarioId > 0,
    queryFn: async () => {
      const [atendimentos, deliveries] = await Promise.all([
        invoke<Atendimento[]>('atendimento_get_by_prontuario', { prontuarioId }),
        invoke<ProntuarioDeliveryData[]>('delivery_get_by_prontuario', { prontuarioId })
      ])
      return { atendimentos: atendimentos ?? [], deliveries: deliveries ?? [] }
    }
  })
}
