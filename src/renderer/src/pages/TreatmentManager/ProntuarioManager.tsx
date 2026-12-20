import { usePaginatedList } from '../../hooks/usePaginatedList'
import { getProntuariosPage } from '../../services/prontuarioService'
import type { ProntuarioFilters } from '../../services/prontuarioService'
import {
  Button,
  Flex,
  Tag,
  Stack,
  Text,
  Box,
  SelectRoot,
  SelectLabel,
  SelectTrigger,
  SelectValueText,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectPositioner,
  Portal,
  NativeSelect,
  Field,
  Checkbox,
  SimpleGrid
} from '@chakra-ui/react'
import {
  PageHeader,
  PageContainer,
  SyncButton,
  BaseTable,
  DrawerForm,
  Input
} from '@shared/components'
import { OperationWorkspace } from '../../shared/components/OperationWorkspace'
import { FiEye, FiEdit } from 'react-icons/fi'
import { useState, useEffect } from 'react'
import { useProntuarios } from '../../hooks/prontuario'
import { useUnities } from '../../hooks/unity'
import { createListCollection } from '@ark-ui/react/collection'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createProntuarioSchema, CreateProntuario } from '../../schemas/prontuarioSchema'
import { ProntuarioDetail } from './ProntuarioDetail'
import { useTutorialContext } from '../../contexts/TutorialContext'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'

const defaults: CreateProntuario = { number: 0, unityId: 1, ministry: false, status: 'active' }
const date = (value: string) => new Date(value).toLocaleDateString('pt-BR')

export const ProntuarioManager = () => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ProntuarioFilters['status'] | ''>('')
  const [pendingDelivery, setPendingDelivery] = useState('')
  const [editing, setEditing] = useState<Prontuario | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [returnToDetail, setReturnToDetail] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const { startTutorial, hasSeenTutorial } = useTutorialContext()
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty, isSubmitting }
  } = useForm<CreateProntuario>({
    resolver: zodResolver(createProntuarioSchema),
    defaultValues: defaults
  })
  const { createProntuario, updateProntuario } = useProntuarios({
    fetchAll: false,
    fetchActive: false
  })
  const filters: ProntuarioFilters = {
    status: status || undefined,
    hasPendingDelivery: pendingDelivery === '' ? undefined : pendingDelivery === 'pending'
  }
  const list = usePaginatedList({
    queryKey: ['prontuarios', 'page', filters],
    search: search.trim(),
    queryFn: (request) => getProntuariosPage(request, filters)
  })
  const { unities } = useUnities()
  useUnsavedChanges(open && isDirty && !isSubmitting)
  const units = createListCollection({
    items: unities.map((unit) => ({ label: unit.name, value: String(unit.id) }))
  })
  useEffect(() => {
    if (!hasSeenTutorial('prontuarioManager')) startTutorial('prontuarioManager')
  }, [])
  const canSwitch = () =>
    !isSubmitting && (!open || !isDirty || window.confirm('Descartar as alterações não salvas?'))
  const close = () => {
    setOpen(false)
    setEditing(null)
    reset(defaults)
    setSaveError(null)
    if (returnToDetail) setDetailOpen(true)
    setReturnToDetail(false)
  }
  const edit = (item: Prontuario | null, fromDetail = false) => {
    if (!canSwitch()) return
    setNotice(null)
    setReturnToDetail(fromDetail)
    setDetailOpen(false)
    setEditing(item)
    reset(
      item
        ? {
            number: item.number,
            unityId: item.unityId,
            ministry: item.ministry,
            status: item.status
          }
        : defaults
    )
    setSaveError(null)
    setOpen(true)
  }
  const view = (item: Prontuario) => {
    if (!canSwitch()) return
    close()
    setNotice(null)
    setSelectedId(item.id)
    setDetailOpen(true)
  }
  const submit = async (data: CreateProntuario) => {
    setSaveError(null)
    try {
      if (editing) {
        await updateProntuario.mutateAsync({ id: editing.id, ...data })
        setNotice('Prontuário atualizado com sucesso.')
      } else {
        await createProntuario.mutateAsync(data)
        setNotice('Prontuário adicionado com sucesso.')
      }
      close()
    } catch {
      setSaveError(
        'Não foi possível salvar o prontuário. Seus dados foram mantidos. Tente novamente.'
      )
    }
  }
  const hasFilters = !!(search.trim() || status || pendingDelivery)
  const clearFilters = () => {
    setSearch('')
    setStatus('')
    setPendingDelivery('')
  }
  const columns: Column<Prontuario>[] = [
    { header: 'Número', accessor: 'number' },
    {
      header: 'Status',
      customRender: (item) => (
        <Tag.Root colorPalette={item.status === 'active' ? 'green' : 'gray'}>
          {item.status === 'active' ? 'Ativo' : 'Inativo'}
        </Tag.Root>
      )
    },
    {
      header: 'Pendências',
      customRender: (item) => (
        <Tag.Root colorPalette={item.hasPendingDelivery ? 'orange' : 'green'}>
          {item.hasPendingDelivery ? 'Pendente' : 'Em dia'}
        </Tag.Root>
      )
    },
    {
      header: 'Unidade',
      customRender: (item) =>
        unities.find((unit) => unit.id === item.unityId)?.name || `Unidade ${item.unityId}`
    },
    { header: 'Ministério', customRender: (item) => (item.ministry ? 'Sim' : 'Não') },
    { header: 'Criado em', customRender: (item) => date(item.createdAt) },
    {
      header: 'Ações',
      customRender: (item) => (
        <Flex gap={1}>
          <Button
            variant="ghost"
            aria-label={`Ver prontuário ${item.number}`}
            onClick={(e) => {
              e.stopPropagation()
              view(item)
            }}
          >
            <FiEye />
          </Button>
          <Button
            variant="ghost"
            aria-label={`Editar prontuário ${item.number}`}
            onClick={(e) => {
              e.stopPropagation()
              edit(item)
            }}
          >
            <FiEdit />
          </Button>
        </Flex>
      )
    }
  ]
  return (
    <PageContainer isFixed display="flex" flexDirection="column" gap={3}>
      <Box id="prontuarios-header">
        <PageHeader title="Prontuários">
          <Flex gap={2} align="center">
            <SyncButton />
            <Button id="prontuarios-add-btn" colorPalette="blue" onClick={() => edit(null)}>
              Adicionar prontuário
            </Button>
          </Flex>
        </PageHeader>
      </Box>
      <Flex id="prontuarios-search" gap={2} align="end" flexShrink={0} wrap="wrap">
        <Box width={{ base: 'full', md: '320px' }}>
          <Input
            label="Buscar prontuário"
            placeholder="Número, pendente ou em dia"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Box>
        <Field.Root gap={1} width={{ base: 'full', sm: '180px' }}>
          <Field.Label htmlFor="prontuarios-status" fontSize="sm" color="fg.muted">
            Status
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              id="prontuarios-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
            >
              <option value="">Todos</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>
        <Field.Root gap={1} width={{ base: 'full', sm: '180px' }}>
          <Field.Label htmlFor="prontuarios-pending" fontSize="sm" color="fg.muted">
            Pendências
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              id="prontuarios-pending"
              value={pendingDelivery}
              onChange={(e) => setPendingDelivery(e.target.value)}
            >
              <option value="">Todas</option>
              <option value="pending">Pendente</option>
              <option value="current">Em dia</option>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>
        {(search || status || pendingDelivery) && (
          <Button variant="ghost" onClick={clearFilters}>
            Limpar filtros
          </Button>
        )}
      </Flex>
      {notice && !detailOpen && !open && (
        <Text role="status" fontSize="sm" color="green.fg">
          {notice}
        </Text>
      )}
      <OperationWorkspace
        open={open}
        panel={
          <DrawerForm
            isOpen={open}
            onClose={close}
            title={editing ? `Editar prontuário #${editing.number}` : 'Novo prontuário'}
            primaryLabel={editing ? 'Salvar alterações' : 'Adicionar prontuário'}
            secondaryLabel={returnToDetail ? 'Voltar aos detalhes' : 'Cancelar'}
            onPrimaryAction={handleSubmit(submit)}
            isLoading={isSubmitting || createProntuario.isPending || updateProntuario.isPending}
            isDirty={isDirty}
            error={saveError}
          >
            <Stack gap={3}>
              <Input
                label="Número do Prontuário"
                type="number"
                min={1}
                step={1}
                onFocus={(e) => e.target.select()}
                {...register('number', { valueAsNumber: true })}
                error={errors.number?.message}
                disabled={isSubmitting}
              />
              <Controller
                name="unityId"
                control={control}
                render={({ field }) => (
                  <Field.Root invalid={!!errors.unityId} gap={1}>
                    <SelectRoot
                      disabled={isSubmitting}
                      collection={units}
                      value={[String(field.value)]}
                      onValueChange={(details) => field.onChange(Number(details.value[0]))}
                    >
                      <SelectLabel>Unidade</SelectLabel>
                      <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                        <SelectValueText placeholder="Selecione a unidade" />
                      </SelectTrigger>
                      <Portal>
                        <SelectPositioner>
                          <SelectContent>
                            {units.items.map((unit) => (
                              <SelectItem key={unit.value} item={unit}>
                                <SelectItemText>{unit.label}</SelectItemText>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </SelectPositioner>
                      </Portal>
                    </SelectRoot>
                    {errors.unityId && (
                      <Field.ErrorText role="alert">{errors.unityId.message}</Field.ErrorText>
                    )}
                  </Field.Root>
                )}
              />
              <Field.Root gap={1} invalid={!!errors.status}>
                <Field.Label fontSize="sm" color="fg.muted">
                  Status
                </Field.Label>
                <NativeSelect.Root size="sm" disabled={isSubmitting}>
                  <NativeSelect.Field {...register('status')}>
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                {errors.status && (
                  <Field.ErrorText role="alert">{errors.status.message}</Field.ErrorText>
                )}
              </Field.Root>
              <Controller
                name="ministry"
                control={control}
                render={({ field }) => (
                  <Checkbox.Root
                    disabled={isSubmitting}
                    checked={field.value}
                    onCheckedChange={(details) => field.onChange(!!details.checked)}
                  >
                    <Checkbox.HiddenInput ref={field.ref} onBlur={field.onBlur} />
                    <Checkbox.Control />
                    <Checkbox.Label>Ministério</Checkbox.Label>
                  </Checkbox.Root>
                )}
              />
              {editing && (
                <Box as="details" fontSize="sm" pt={2} borderTopWidth="1px" borderColor="border">
                  <summary>Informações do cadastro</summary>
                  <SimpleGrid columns={2} gap={2} mt={2}>
                    <Text color="fg.muted">Criado em {date(editing.createdAt)}</Text>
                    {editing.updatedAt && (
                      <Text color="fg.muted">Atualizado em {date(editing.updatedAt)}</Text>
                    )}
                  </SimpleGrid>
                </Box>
              )}
            </Stack>
          </DrawerForm>
        }
      >
        <Box id="prontuarios-table" h="full">
          <BaseTable
            data={list.items}
            pagination={list.pagination}
            columns={columns}
            isLoading={list.isLoading}
            error={
              list.isError ? 'Não foi possível carregar os prontuários. Tente novamente.' : null
            }
            onRetry={() => {
              void list.refetch()
            }}
            onRowClick={view}
            emptyMessage={
              hasFilters
                ? 'Nenhum prontuário corresponde aos filtros'
                : 'Nenhum prontuário cadastrado'
            }
            emptyDescription={
              hasFilters
                ? 'Limpe os filtros para ver todos os prontuários.'
                : 'Adicione um prontuário para começar.'
            }
            emptyAction={
              <Button variant="outline" onClick={hasFilters ? clearFilters : () => edit(null)}>
                {hasFilters ? 'Limpar filtros' : 'Adicionar prontuário'}
              </Button>
            }
          />
        </Box>
      </OperationWorkspace>
      <ProntuarioDetail
        prontuarioId={selectedId}
        open={detailOpen}
        notice={notice}
        restoreFocus={!returnToDetail}
        onClose={() => {
          setDetailOpen(false)
          setSelectedId(null)
        }}
        onEdit={(item) => edit(item, true)}
      />
    </PageContainer>
  )
}
