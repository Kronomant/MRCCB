import { useState } from 'react'
import { usePaginatedList } from '../../hooks/usePaginatedList'
import { getReunionsPage } from '../../services/reunionService'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ReunionStatus } from '../../types/reunion-status'
import { useReunions } from '../../hooks/reunion/useReunions'
import { reunionFormSchema, ReunionFormData } from '../../schemas/reunionSchema'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'

const defaultReunion: Reunion = {
  id: 0,
  name: '',
  value: 0,
  basketValue: 200,
  treatmentQuantity: 0,
  foodBasketQuantity: 0,
  date: '',
  status: ReunionStatus.NEW
}

export function useReunionManager() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedReunion, setSelectedReunion] = useState<Reunion>(defaultReunion)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)
  const [startDateInput, setStartDateInput] = useState('')
  const [endDateInput, setEndDateInput] = useState('')
  const [statusInput, setStatusInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<
    { startDate?: string; endDate?: string; status?: string } | undefined
  >(undefined)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting, isDirty }
  } = useForm<ReunionFormData>({
    resolver: zodResolver(reunionFormSchema),
    defaultValues: defaultReunion
  })

  const { createReunion, updateReunion, deleteReunion } = useReunions(undefined, {
    fetchAll: false
  })
  const reunions = usePaginatedList({
    queryKey: ['reunions', 'page', activeFilter],
    search: searchQuery.trim(),
    queryFn: (request) => getReunionsPage(request, activeFilter)
  })
  useUnsavedChanges(drawerOpen && isDirty && !isSubmitting)

  const handleFilter = () => {
    setActiveFilter({
      startDate: startDateInput || undefined,
      endDate: endDateInput || undefined,
      status: statusInput || undefined
    })
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const clearFilters = () => {
    setSearchQuery('')
    setStartDateInput('')
    setEndDateInput('')
    setStatusInput('')
    setActiveFilter(undefined)
  }

  const handleRowClick = (reunion: Reunion) => {
    if (drawerOpen && isDirty && !window.confirm('Descartar as alterações não salvas?')) return
    setEditError(null)
    setSelectedReunion(reunion)
    reset(reunion)
    setIsEditMode(false)
    setDrawerOpen(true)
  }

  const handleDelete = async () => {
    if (selectedReunion.id && selectedReunion.id !== 0) {
      if (confirm('Tem certeza que deseja excluir esta reunião?')) {
        try {
          await deleteReunion.mutateAsync(selectedReunion.id)
          handleCloseDrawer()
        } catch {
          setEditError('Não foi possível excluir esta reunião. Tente novamente.')
        }
      }
    }
  }

  const handleAddNew = () => {
    if (drawerOpen && isDirty && !window.confirm('Descartar as alterações não salvas?')) return
    setEditError(null)
    setSelectedReunion(defaultReunion)
    reset(defaultReunion)
    setIsEditMode(true)
    setDrawerOpen(true)
  }

  const handleStartOrAccess = async () => {
    try {
      if (selectedReunion.status === ReunionStatus.NEW) {
        await updateReunion.mutateAsync({
          ...selectedReunion,
          status: ReunionStatus.IN_PROGRESS
        })
        setSelectedReunion((prev) => ({ ...prev, status: ReunionStatus.IN_PROGRESS }))
        navigate(`/reunioes/${selectedReunion.id}`)
      } else if (
        selectedReunion.status === ReunionStatus.IN_PROGRESS ||
        selectedReunion.status === ReunionStatus.FINISHED
      ) {
        navigate(`/reunioes/${selectedReunion.id}`)
      }
    } catch {
      setEditError('Não foi possível iniciar a reunião. Tente novamente.')
    }
  }

  const handleEditToggle = () => {
    try {
      const status = selectedReunion.status
      if (status === ReunionStatus.FINISHED) {
        setEditError('Reuniões encerradas não podem ser editadas.')
        return
      }
      if (status === ReunionStatus.NEW) {
        setEditError('Inicie a reunião antes de editar.')
        return
      }
      setIsEditMode(true)
      setEditError(null)
    } catch (error) {
      console.error('Erro ao entrar em modo de edição:', error)
      setEditError('Ocorreu um erro ao ativar o modo de edição.')
    }
  }

  const handleCloseDrawer = () => {
    setEditError(null)
    setDrawerOpen(false)
    setIsEditMode(false)
    reset(defaultReunion)
    setSelectedReunion(defaultReunion)
  }

  const onSubmit = async (data: ReunionFormData) => {
    setEditError(null)
    try {
      let savedReunion: Reunion

      if (selectedReunion.id === 0) {
        await createReunion.mutateAsync(data)
        handleCloseDrawer()
        return
      } else {
        savedReunion = await updateReunion.mutateAsync({
          id: selectedReunion.id || 0,
          ...data
        })
        setSelectedReunion(savedReunion)
        reset(savedReunion)
      }
      setIsEditMode(false)
    } catch (error) {
      setEditError('Não foi possível salvar a reunião. Seus dados foram mantidos. Tente novamente.')
    }
  }

  const getDrawerContent = () => {
    const isNewReunion = selectedReunion.id === 0
    const isFinished = selectedReunion.status === ReunionStatus.FINISHED
    const canEdit = isNewReunion || (isEditMode && !isFinished)

    if (isNewReunion) {
      return {
        title: 'Nova Reunião',
        primaryLabel: 'Salvar',
        primaryAction: handleSubmit(onSubmit),
        secondaryLabel: 'Cancelar',
        canEdit
      }
    }

    if (isEditMode) {
      return {
        title: 'Editar Reunião',
        primaryLabel: 'Salvar alterações',
        primaryAction: handleSubmit(onSubmit),
        secondaryLabel: 'Cancelar',
        canEdit
      }
    }

    const title = 'Detalhes da Reunião'

    if (selectedReunion.status === ReunionStatus.NEW) {
      return {
        title,
        primaryLabel: 'Iniciar e acessar',
        primaryAction: handleStartOrAccess,
        secondaryLabel: 'Fechar',
        canEdit
      }
    }

    if (selectedReunion.status === ReunionStatus.IN_PROGRESS) {
      return {
        title,
        primaryLabel: 'Acessar Reunião',
        primaryAction: handleStartOrAccess,
        secondaryLabel: 'Fechar',
        canEdit
      }
    }

    return {
      title,
      primaryLabel: 'Visualizar Reunião',
      primaryAction: handleStartOrAccess,
      secondaryLabel: 'Fechar',
      canEdit
    }
  }

  const { title, primaryLabel, primaryAction, secondaryLabel, canEdit } = getDrawerContent()
  const canShowEditButton =
    selectedReunion.status !== ReunionStatus.NEW && selectedReunion.id !== 0 && !isEditMode

  return {
    drawerOpen,
    isEditMode,
    selectedReunion,
    register,
    control,
    errors,
    isSubmitting:
      isSubmitting || createReunion.isPending || updateReunion.isPending || deleteReunion.isPending,
    isDirty,
    isLoading: reunions.isLoading,
    loadError: reunions.isError ? 'Não foi possível carregar as reuniões. Tente novamente.' : null,
    retry: reunions.refetch,
    hasFilters: !!(
      searchQuery ||
      activeFilter?.startDate ||
      activeFilter?.endDate ||
      activeFilter?.status
    ),
    clearFilters,
    reunions: reunions.items,
    pagination: reunions.pagination,
    handleRowClick,
    handleAddNew,
    handleCloseDrawer,
    handleEditToggle,
    handleDelete,
    title,
    primaryLabel,
    secondaryLabel,
    onPrimaryAction: primaryAction,
    canEdit,
    canShowEditButton,
    editError,
    startDateInput,
    setStartDateInput,
    endDateInput,
    setEndDateInput,
    handleFilter,
    statusInput,
    setStatusInput,
    searchQuery,
    handleSearch
  }
}

export type ReunionManagerViewProps = ReturnType<typeof useReunionManager>
