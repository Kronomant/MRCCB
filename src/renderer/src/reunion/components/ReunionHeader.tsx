import { Button, Flex, Text } from '@chakra-ui/react'
import { PageHeader } from '@shared/components'
import { Tooltip } from '../../shared/components/ui/tooltip'
import { FiFileText } from 'react-icons/fi'

interface ReunionHeaderProps {
  name?: string
  dateString?: string
  isClosed: boolean
  onNavigateBack: () => void
  onOpenCloseModal: () => void
  onOpenReopenModal: () => void
  onOpenProtocolModal: () => void
  onOpenValuesProtocolModal: () => void
}

export const ReunionHeader = ({
  name,
  dateString,
  isClosed,
  onNavigateBack,
  onOpenCloseModal,
  onOpenReopenModal,
  onOpenProtocolModal,
  onOpenValuesProtocolModal
}: ReunionHeaderProps) => {
  const formattedDate = dateString
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(
        new Date(dateString)
      )
    : ''

  return (
    <PageHeader
      title={name || 'Reunião'}
      onBack={onNavigateBack}
      description={
        <Flex gap={2} wrap="wrap">
          <Text fontSize="sm" color={isClosed ? 'fg.muted' : 'blue.fg'}>
            {isClosed ? 'Encerrada' : 'Em andamento'}
          </Text>
          <Text color="fg.muted" fontSize="sm">
            {formattedDate}
          </Text>
        </Flex>
      }
    >
      {!isClosed && (
        <Button colorPalette="red" onClick={onOpenCloseModal}>
          Encerrar Reunião
        </Button>
      )}
      {isClosed && (
        <Flex gap={2} wrap="wrap">
          <Button colorPalette="blue" variant="outline" onClick={onOpenReopenModal}>
            Reabrir Reunião
          </Button>
          <Tooltip content="Gerar protocolo da reunião">
            <Button
              colorPalette="green"
              bg="green.700"
              color="white"
              _hover={{ bg: 'green.800' }}
              onClick={onOpenProtocolModal}
            >
              <FiFileText /> Gerar Protocolo
            </Button>
          </Tooltip>
          <Tooltip content="Gerar protocolo detalhado com valores">
            <Button
              colorPalette="teal"
              bg="teal.700"
              color="white"
              _hover={{ bg: 'teal.800' }}
              onClick={onOpenValuesProtocolModal}
            >
              <FiFileText /> Resultado da reunião
            </Button>
          </Tooltip>
        </Flex>
      )}
    </PageHeader>
  )
}
