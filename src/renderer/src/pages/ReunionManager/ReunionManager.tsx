import {
  Button,
  Flex,
  Tag,
  Box,
  NativeSelect,
  Text,
  SimpleGrid,
  Field,
  Grid,
  Stack
} from '@chakra-ui/react'
import { FiEdit, FiTrash2, FiAlertCircle } from 'react-icons/fi'
import {
  DrawerForm,
  BaseTable,
  Input,
  PageHeader,
  CurrencyInput,
  PageContainer,
  SyncButton
} from '@shared/components'
import { OperationWorkspace } from '../../shared/components/OperationWorkspace'
import { statusMap } from './ReunionManager.helper'
import { ReunionManagerViewProps, useReunionManager } from './useReunionManager'
import { ReunionStatus } from '../../types/reunion-status'
import { Controller } from 'react-hook-form'
import { useTutorialContext } from '../../contexts/TutorialContext'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const columns: Column<Reunion>[] = [
  { header: 'Reunião', accessor: 'name' },
  {
    header: 'Status',
    accessor: 'status',
    customRender: (row) => {
      const status = statusMap[row.status] || { label: row.status, colorScheme: 'gray' }
      const pending = row.treatmentQuantity - (row.deliveredQuantity ?? 0)
      return (
        <Flex gap={1} align="center">
          <Tag.Root colorPalette={status.colorScheme}>{status.label}</Tag.Root>
          {pending > 0 && (
            <Box
              color="orange.fg"
              title={`${pending} prontuários com devolução pendente`}
              aria-label={`${pending} prontuários com devolução pendente`}
            >
              <FiAlertCircle />
            </Box>
          )}
        </Flex>
      )
    }
  },
  { header: 'Qtd. Atendimentos', accessor: 'treatmentQuantity' },
  { header: 'Qtd. Cestas', accessor: 'foodBasketQuantity' },
  { header: 'Valor Atendimentos', customRender: (row) => money(row.totalAtendimentoValue ?? 0) },
  { header: 'Valor Cestas', customRender: (row) => money(row.totalBasketValue ?? 0) },
  {
    header: 'Devoluções',
    accessor: 'deliveredQuantity',
    customRender: (row) => row.deliveredQuantity ?? 0
  },
  {
    header: 'Data',
    customRender: (row) =>
      new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' }).format(
        new Date(row.date)
      )
  }
]
const money = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const ReunionManagerView = (props: ReunionManagerViewProps) => {
  const location = useLocation()
  const {
    drawerOpen,
    selectedReunion,
    register,
    control,
    errors,
    isSubmitting,
    reunions,
    handleRowClick,
    handleAddNew,
    handleCloseDrawer,
    handleEditToggle,
    title,
    primaryLabel,
    secondaryLabel,
    onPrimaryAction,
    canEdit,
    canShowEditButton,
    handleDelete
  } = props
  return (
    <PageContainer isFixed display="flex" flexDirection="column" gap={3}>
      <Box id="reunioes-header">
        <PageHeader title="Reuniões">
          <Flex gap={2} align="center">
            <SyncButton />
            <Button id="reunioes-add-btn" colorPalette="blue" onClick={handleAddNew}>
              Adicionar reunião
            </Button>
          </Flex>
        </PageHeader>
      </Box>
      {location.state?.notice && (
        <Text role="status" fontSize="sm" color="green.fg">
          {location.state.notice}
        </Text>
      )}
      <Grid
        id="reunioes-filters"
        templateColumns="repeat(auto-fit, minmax(145px, 1fr))"
        gap={2}
        alignItems="end"
        flexShrink={0}
      >
        <Box id="reunioes-search">
          <Input
            label="Pesquisar reuniões"
            placeholder="Nome da reunião"
            value={props.searchQuery}
            onChange={(e) => props.handleSearch(e.target.value)}
          />
        </Box>
        <Input
          type="date"
          value={props.startDateInput}
          onChange={(e) => props.setStartDateInput(e.target.value)}
          label="Data inicial"
        />
        <Input
          type="date"
          value={props.endDateInput}
          onChange={(e) => props.setEndDateInput(e.target.value)}
          label="Data final"
        />
        <Field.Root gap={1}>
          <Field.Label fontSize="sm" color="fg.muted">
            Status
          </Field.Label>
          <NativeSelect.Root size="sm">
            <NativeSelect.Field
              value={props.statusInput}
              onChange={(e) => props.setStatusInput(e.currentTarget.value)}
            >
              <option value="">Todos</option>
              <option value={ReunionStatus.NEW}>Prevista</option>
              <option value={ReunionStatus.IN_PROGRESS}>Em andamento</option>
              <option value={ReunionStatus.FINISHED}>Encerrada</option>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>
        <Flex gap={1}>
          <Button variant="outline" onClick={props.handleFilter}>
            Filtrar
          </Button>
          {props.hasFilters && (
            <Button variant="ghost" onClick={props.clearFilters}>
              Limpar
            </Button>
          )}
        </Flex>
      </Grid>
      <OperationWorkspace
        open={drawerOpen}
        panel={
          <DrawerForm
            isOpen={drawerOpen}
            onClose={handleCloseDrawer}
            title={title}
            primaryLabel={primaryLabel}
            secondaryLabel={secondaryLabel}
            onPrimaryAction={onPrimaryAction}
            isLoading={isSubmitting}
            isDirty={props.isDirty}
            error={props.editError}
            headerActions={
              <Flex gap={1}>
                {canShowEditButton && selectedReunion.status !== ReunionStatus.FINISHED && (
                  <Button variant="ghost" onClick={handleEditToggle} aria-label="Editar reunião">
                    <FiEdit />
                  </Button>
                )}
                {selectedReunion.id !== 0 && (
                  <Button
                    variant="ghost"
                    onClick={handleDelete}
                    colorPalette="red"
                    aria-label="Excluir reunião"
                    disabled={isSubmitting}
                  >
                    <FiTrash2 />
                  </Button>
                )}
              </Flex>
            }
          >
            <Stack gap={3}>
              <Input
                label="Nome da reunião"
                disabled={!canEdit}
                {...register('name')}
                error={errors.name?.message}
              />
              <Input
                label="Data"
                type="date"
                disabled={!canEdit}
                {...register('date')}
                error={errors.date?.message}
              />
              <SimpleGrid columns={2} gap={3}>
                <Controller
                  name="value"
                  control={control}
                  render={({ field }) => (
                    <CurrencyInput
                      label={
                        selectedReunion.id === 0 || selectedReunion.splitPayments
                          ? 'Valor da reunião em espécie'
                          : 'Valor da reunião'
                      }
                      disabled={!canEdit}
                      value={field.value}
                      onChange={field.onChange}
                      error={errors.value?.message}
                    />
                  )}
                />
                <Controller
                  name="basketValue"
                  control={control}
                  render={({ field }) => (
                    <CurrencyInput
                      label="Valor da cesta"
                      disabled={!canEdit}
                      value={field.value}
                      onChange={field.onChange}
                      error={errors.basketValue?.message}
                    />
                  )}
                />
              </SimpleGrid>
              {selectedReunion.id !== 0 && (
                <>
                  <SimpleGrid columns={3} gap={2} pt={3} borderTopWidth="1px" borderColor="border">
                    <Box>
                      <Text fontSize="sm" color="fg.muted">
                        Atendimentos
                      </Text>
                      <Text fontWeight="semibold">{selectedReunion.treatmentQuantity}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="fg.muted">
                        Cestas
                      </Text>
                      <Text fontWeight="semibold">{selectedReunion.foodBasketQuantity}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="fg.muted">
                        Devoluções
                      </Text>
                      <Text fontWeight="semibold">{selectedReunion.deliveredQuantity ?? 0}</Text>
                    </Box>
                  </SimpleGrid>
                  {selectedReunion.treatmentQuantity > (selectedReunion.deliveredQuantity ?? 0) && (
                    <Text color="orange.fg" fontSize="sm">
                      {selectedReunion.treatmentQuantity - (selectedReunion.deliveredQuantity ?? 0)}{' '}
                      prontuários com devolução pendente
                    </Text>
                  )}
                </>
              )}
            </Stack>
          </DrawerForm>
        }
      >
        <Box id="reunioes-table" h="full">
          <BaseTable
            data={reunions}
            pagination={props.pagination}
            columns={columns}
            isLoading={props.isLoading}
            error={props.loadError}
            onRetry={() => {
              void props.retry()
            }}
            onRowClick={handleRowClick}
            emptyMessage={
              props.hasFilters
                ? 'Nenhuma reunião corresponde aos filtros'
                : 'Nenhuma reunião cadastrada'
            }
            emptyDescription={
              props.hasFilters
                ? 'Limpe os filtros para voltar à lista completa.'
                : 'Adicione uma reunião para começar a registrar os atendimentos.'
            }
            emptyAction={
              <Button
                variant="outline"
                onClick={props.hasFilters ? props.clearFilters : handleAddNew}
              >
                {props.hasFilters ? 'Limpar filtros' : 'Adicionar reunião'}
              </Button>
            }
          />
        </Box>
      </OperationWorkspace>
    </PageContainer>
  )
}

export const ReunionManager = () => {
  const logic = useReunionManager()
  const { startTutorial, hasSeenTutorial } = useTutorialContext()
  useEffect(() => {
    if (!hasSeenTutorial('reunionManager')) startTutorial('reunionManager')
  }, [])
  return <ReunionManagerView {...logic} />
}
