import {
  Box,
  Flex,
  Stack,
  Text,
  Button,
  Badge,
  Table,
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogCloseTrigger,
  DialogBackdrop,
  DialogPositioner,
  Portal,
  SimpleGrid
} from '@chakra-ui/react'
import { FiEdit, FiX } from 'react-icons/fi'
import { useProntuario } from '../../hooks/prontuario'
import { useUnities } from '../../hooks/unity'
import { useProntuarioHistory } from '../../hooks/prontuario/useProntuarioHistory'
import { getDeliveryStatus, summarizeHistory } from './prontuarioHistory'

interface ProntuarioDetailProps {
  prontuarioId: number | null
  open: boolean
  onClose: () => void
  onEdit: (prontuario: Prontuario) => void
  notice?: string | null
  restoreFocus?: boolean
}

const formatDate = (value: string, withTime = false) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return 'Não informada'
  return withTime
    ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    : new Date(value).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const deliveryLabels = { pendente: 'Pendente', entregue: 'Entregue', devolvido: 'Devolvido' }
const deliveryColors = { pendente: 'orange', entregue: 'green', devolvido: 'blue' }

const Datum = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box minW={0}>
    <Text as="dt" fontSize="xs" color="fg.muted" mb={1}>
      {label}
    </Text>
    <Text as="dd" fontSize="sm" fontWeight="medium" overflowWrap="anywhere">
      {children}
    </Text>
  </Box>
)

export const ProntuarioDetail = ({
  prontuarioId,
  open,
  onClose,
  onEdit,
  notice,
  restoreFocus = true
}: ProntuarioDetailProps) => {
  const { prontuario } = useProntuario(prontuarioId ?? 0, open)
  const history = useProntuarioHistory(prontuarioId ?? 0, open)
  const { unities } = useUnities()
  const record = prontuario.data
  const atendimentos = [...(history.data?.atendimentos ?? [])].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id - a.id
  )
  const deliveries = history.data?.deliveries ?? []
  const summary = summarizeHistory(atendimentos, deliveries)

  return (
    <DialogRoot
      open={open}
      onOpenChange={(event) => !event.open && onClose()}
      size="xl"
      placement="center"
      scrollBehavior="inside"
      restoreFocus={restoreFocus}
      motionPreset="none"
      unmountOnExit
    >
      <Portal>
        <DialogBackdrop _closed={{ display: 'none' }} />
        <DialogPositioner padding={{ base: 2, md: 6 }}>
          <DialogContent
            maxW="1080px"
            maxH="calc(100dvh - 32px)"
            bg="bg"
            borderWidth="1px"
            borderColor="border"
            overflow="hidden"
          >
            <DialogHeader
              borderBottomWidth="1px"
              borderColor="border"
              px={{ base: 4, md: 6 }}
              py={4}
              flexShrink={0}
            >
              <Flex align="center" justify="space-between" gap={3} pr={10} wrap="wrap">
                <DialogTitle fontSize="xl" fontWeight="semibold">
                  {record ? `Prontuário #${record.number}` : 'Detalhes do prontuário'}
                </DialogTitle>
                {record && (
                  <Badge colorPalette={record.status === 'active' ? 'green' : 'gray'}>
                    {record.status === 'active' ? 'Ativo' : 'Inativo'}
                  </Badge>
                )}
              </Flex>
              <DialogCloseTrigger asChild position="absolute" top={3} right={3}>
                <Button variant="ghost" aria-label="Fechar detalhes do prontuário" size="sm">
                  <FiX />
                </Button>
              </DialogCloseTrigger>
            </DialogHeader>

            <DialogBody px={{ base: 4, md: 6 }} py={5} minH={0}>
              {prontuario.isLoading ? (
                <Text role="status" py={8} textAlign="center">
                  Carregando prontuário...
                </Text>
              ) : prontuario.isError ? (
                <Stack role="alert" align="center" py={6} gap={3}>
                  <Text>Não foi possível carregar o prontuário.</Text>
                  <Button
                    variant="outline"
                    loading={prontuario.isFetching}
                    loadingText="Carregando..."
                    onClick={() => void prontuario.refetch()}
                  >
                    Tentar novamente
                  </Button>
                </Stack>
              ) : !record ? (
                <Text py={8} color="fg.muted" textAlign="center">
                  Prontuário não encontrado. Feche esta janela e selecione outro registro.
                </Text>
              ) : (
                <Stack gap={6}>
                  {notice && (
                    <Text role="status" fontSize="sm" color="green.fg">
                      {notice}
                    </Text>
                  )}
                  <Box as="section" aria-labelledby="prontuario-cadastro-heading">
                    <Text
                      id="prontuario-cadastro-heading"
                      as="h3"
                      fontSize="sm"
                      fontWeight="semibold"
                      mb={3}
                    >
                      Dados do cadastro
                    </Text>
                    <SimpleGrid as="dl" columns={{ base: 1, sm: 2 }} gap={4}>
                      <Datum label="Unidade vinculada">
                        {unities.find((u) => u.id === record.unityId)?.name ||
                          `Unidade ${record.unityId}`}
                      </Datum>
                      <Datum label="Ministério">{record.ministry ? 'Sim' : 'Não'}</Datum>
                      <Datum label="Cadastrado em">{formatDate(record.createdAt, true)}</Datum>
                      <Datum label="Última atualização">{formatDate(record.updatedAt, true)}</Datum>
                    </SimpleGrid>
                  </Box>

                  <Box
                    as="section"
                    aria-labelledby="prontuario-historico-heading"
                    borderTopWidth="1px"
                    borderColor="border"
                    pt={5}
                  >
                    <Text
                      id="prontuario-historico-heading"
                      as="h3"
                      fontSize="sm"
                      fontWeight="semibold"
                      mb={3}
                    >
                      Histórico de atendimentos
                    </Text>
                    {history.isLoading ? (
                      <Text role="status" fontSize="sm" py={6}>
                        Carregando histórico e resumo...
                      </Text>
                    ) : history.isError ? (
                      <Stack
                        role="alert"
                        align="start"
                        gap={3}
                        bg="bg.subtle"
                        p={4}
                        borderRadius="md"
                      >
                        <Text fontSize="sm">
                          Não foi possível carregar o histórico e o resumo. Os dados do cadastro
                          continuam disponíveis.
                        </Text>
                        <Button
                          variant="outline"
                          size="sm"
                          loading={history.isFetching}
                          loadingText="Carregando..."
                          onClick={() => void history.refetch()}
                        >
                          Tentar novamente
                        </Button>
                      </Stack>
                    ) : (
                      <Stack gap={4}>
                        <SimpleGrid
                          as="dl"
                          columns={{ base: 2, sm: 3 }}
                          gap={4}
                          bg="bg.subtle"
                          p={4}
                          borderRadius="md"
                          fontVariantNumeric="tabular-nums"
                        >
                          <Datum label="Atendimentos">{atendimentos.length}</Datum>
                          <Datum label="Entregas pendentes">
                            <Box as="span" color={summary.pending > 0 ? 'orange.fg' : 'fg'}>
                              {summary.pending}
                            </Box>
                          </Datum>
                          <Datum label="Cestas">{summary.baskets}</Datum>
                          <Datum label="Espécie">{currency.format(summary.cash)}</Datum>
                          <Datum label="Cartão">{currency.format(summary.card)}</Datum>
                          <Datum label="Roupas">{currency.format(summary.clothes)}</Datum>
                        </SimpleGrid>
                        <Text fontSize="sm" color="fg.muted">
                          Total em espécie e cartão:{' '}
                          <Box
                            as="span"
                            fontWeight="semibold"
                            color="fg"
                            fontVariantNumeric="tabular-nums"
                          >
                            {currency.format(summary.cash + summary.card)}
                          </Box>
                        </Text>
                        {atendimentos.length === 0 ? (
                          <Text fontSize="sm" py={5} textAlign="center" color="fg.muted">
                            Nenhum atendimento registrado para este prontuário.
                          </Text>
                        ) : (
                          <Box
                            overflowX="auto"
                            borderWidth="1px"
                            borderColor="border"
                            borderRadius="md"
                            tabIndex={0}
                            role="region"
                            aria-label="Histórico de atendimentos, tabela com rolagem horizontal"
                            _focusVisible={{
                              outline: '2px solid',
                              outlineColor: 'blue.focusRing',
                              outlineOffset: '2px'
                            }}
                          >
                            <Table.Root
                              size="sm"
                              variant="line"
                              minW="940px"
                              fontVariantNumeric="tabular-nums"
                            >
                              <Table.Header bg="bg.subtle">
                                <Table.Row>
                                  <Table.ColumnHeader>Data</Table.ColumnHeader>
                                  <Table.ColumnHeader>Reunião</Table.ColumnHeader>
                                  <Table.ColumnHeader textAlign="end">Espécie</Table.ColumnHeader>
                                  <Table.ColumnHeader textAlign="end">Cartão</Table.ColumnHeader>
                                  <Table.ColumnHeader textAlign="end">Roupas</Table.ColumnHeader>
                                  <Table.ColumnHeader textAlign="end">Cestas</Table.ColumnHeader>
                                  <Table.ColumnHeader>Entrega</Table.ColumnHeader>
                                  <Table.ColumnHeader>Observações</Table.ColumnHeader>
                                </Table.Row>
                              </Table.Header>
                              <Table.Body>
                                {atendimentos.map((atendimento) => {
                                  const status = getDeliveryStatus(atendimento, deliveries)
                                  const notes = [
                                    atendimento.emergency && 'Emergencial',
                                    atendimento.aprovedValue && 'Valor aprovado',
                                    atendimento.repeat && 'Reincidente',
                                    atendimento.onlyClothes && 'Somente roupas',
                                    atendimento.representacao && 'Representação',
                                    atendimento.ministerio && 'Ministério',
                                    atendimento.roupas && 'Roupas'
                                  ].filter(Boolean)
                                  return (
                                    <Table.Row key={atendimento.id}>
                                      <Table.Cell whiteSpace="nowrap">
                                        {formatDate(atendimento.date)}
                                      </Table.Cell>
                                      <Table.Cell>#{atendimento.reunionId}</Table.Cell>
                                      <Table.Cell textAlign="end" whiteSpace="nowrap">
                                        {currency.format(atendimento.value ?? 0)}
                                      </Table.Cell>
                                      <Table.Cell textAlign="end" whiteSpace="nowrap">
                                        {currency.format(atendimento.cardValue ?? 0)}
                                      </Table.Cell>
                                      <Table.Cell textAlign="end" whiteSpace="nowrap">
                                        {currency.format(atendimento.clothesValue ?? 0)}
                                      </Table.Cell>
                                      <Table.Cell textAlign="end">
                                        {atendimento.foodBasketQuantity ?? 0}
                                      </Table.Cell>
                                      <Table.Cell>
                                        <Badge colorPalette={deliveryColors[status]}>
                                          {deliveryLabels[status]}
                                        </Badge>
                                      </Table.Cell>
                                      <Table.Cell minW="180px" fontSize="xs">
                                        {notes.join(' · ') || 'Sem observações'}
                                      </Table.Cell>
                                    </Table.Row>
                                  )
                                })}
                              </Table.Body>
                            </Table.Root>
                          </Box>
                        )}
                      </Stack>
                    )}
                  </Box>
                </Stack>
              )}
            </DialogBody>

            <DialogFooter
              borderTopWidth="1px"
              borderColor="border"
              px={{ base: 4, md: 6 }}
              py={3}
              flexShrink={0}
              gap={2}
            >
              <Button variant="outline" onClick={onClose}>
                Fechar
              </Button>
              {record && !prontuario.isError && (
                <Button colorPalette="blue" onClick={() => onEdit(record)}>
                  <FiEdit />
                  Editar prontuário
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </DialogPositioner>
      </Portal>
    </DialogRoot>
  )
}
