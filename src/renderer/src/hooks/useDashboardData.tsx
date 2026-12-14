import { useQuery } from '@tanstack/react-query'
import { getAllAtendimentos } from '../services/atendimentoService'
import { getAllProntuarios } from '../services/prontuarioService'
import { getAllUnities } from '../services/unityService'
import { getAllReunions } from '../services/reunionService'

export const useDashboardData = (): {
  atendimentos: Atendimento[]
  prontuarios: Prontuario[]
  unities: Unity[]
  reunions: Reunion[]
  isLoading: boolean
  isError: boolean
  isFetching: boolean
  refresh: () => Promise<void>
} => {
  const atendimentosQuery = useQuery({
    queryKey: ['atendimentos', 'all'],
    queryFn: getAllAtendimentos,
    refetchOnMount: 'always'
  })

  const prontuariosQuery = useQuery({
    queryKey: ['prontuarios', 'all'],
    queryFn: getAllProntuarios
  })

  const unitiesQuery = useQuery({
    queryKey: ['unities'],
    queryFn: getAllUnities
  })

  const reunionsQuery = useQuery({
    queryKey: ['reunions', 'dashboard'],
    queryFn: () => getAllReunions()
  })

  const queries = [atendimentosQuery, prontuariosQuery, unitiesQuery, reunionsQuery]
  const isLoading = queries.some((query) => query.isPending)
  const isError = queries.some((query) => query.isError)

  return {
    atendimentos: atendimentosQuery.data || [],
    prontuarios: prontuariosQuery.data || [],
    unities: unitiesQuery.data || [],
    reunions: reunionsQuery.data || [],
    isLoading,
    isError,
    isFetching: queries.some((query) => query.isFetching),
    refresh: async () => {
      await Promise.all(queries.map((query) => query.refetch()))
    }
  }
}
