import { Box, Flex, SimpleGrid, Text, Progress, Stack } from '@chakra-ui/react'

type Summary = {
  totalGasto: number
  totalEspecie?: number
  totalCartao?: number
  totalAtribuido: number
  entregues: number
  atendimentos: number
  cestas: number
  data: string
}
interface ReunionSummaryCardsProps {
  summary: Summary
  isClosed: boolean
  reunion: Reunion | undefined
}
const money = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
const Detail = ({ label, value }: { label: string; value: string }) => (
  <Flex justify="space-between" gap={2} fontSize="sm">
    <Text color="fg.muted">{label}</Text>
    <Text fontWeight="medium" fontVariantNumeric="tabular-nums" whiteSpace="nowrap">
      {value}
    </Text>
  </Flex>
)

export const ReunionSummaryCards = ({ summary, isClosed, reunion }: ReunionSummaryCardsProps) => {
  const basketTotal = summary.cestas * (reunion?.basketValue ?? 0)
  const pending = Math.max(0, summary.atendimentos - summary.entregues)
  return (
    <SimpleGrid
      columns={{ base: 1, md: isClosed ? 3 : 2 }}
      gap={3}
      bg="bg.subtle"
      rounded="md"
      p={3}
    >
      <Stack gap={1}>
        <Detail label="Atendimentos" value={String(summary.atendimentos)} />
        <Detail label="Cestas" value={String(summary.cestas)} />
        <Detail label={reunion?.splitPayments ? 'Valor atribuído em espécie' : 'Valor atribuído'} value={money(summary.totalAtribuido)} />
      </Stack>
      <Stack gap={1}>
        {reunion?.splitPayments && (
          <>
            <Detail label="Espécie" value={money(summary.totalEspecie ?? 0)} />
            <Detail label="Cartão" value={money(summary.totalCartao ?? 0)} />
          </>
        )}
        <Detail label="Valor dos atendimentos" value={money(summary.totalGasto)} />
        <Detail label="Valor das cestas" value={money(basketTotal)} />
        <Flex justify="space-between" gap={2} fontSize="sm">
          <Text fontWeight="semibold">Valor total</Text>
          <Text fontWeight="bold" fontVariantNumeric="tabular-nums" whiteSpace="nowrap">
            {money(summary.totalGasto + basketTotal)}
          </Text>
        </Flex>
      </Stack>
      {isClosed && (
        <Box>
          <Detail
            label="Prontuários devolvidos"
            value={`${summary.entregues} / ${summary.atendimentos}`}
          />
          <Progress.Root
            aria-label="Devolução dos prontuários"
            mt={2}
            value={summary.atendimentos ? (summary.entregues / summary.atendimentos) * 100 : 0}
            size="xs"
            colorPalette={pending ? 'orange' : 'green'}
          >
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
          <Text fontSize="sm" color={pending ? 'orange.fg' : 'fg.muted'} mt={1}>
            {pending ? `${pending} devoluções pendentes` : 'Nenhuma devolução pendente'}
          </Text>
        </Box>
      )}
    </SimpleGrid>
  )
}
