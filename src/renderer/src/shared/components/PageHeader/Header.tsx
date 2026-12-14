import { PropsWithChildren, ReactNode } from 'react'
import { Button, Flex, Heading, Stack } from '@chakra-ui/react'
import { FiArrowLeft } from 'react-icons/fi'

interface IPageHeader extends PropsWithChildren {
  title: string
  onBack?: () => void
  description?: ReactNode
}
export const PageHeader = ({ title, onBack, description, children }: IPageHeader) => (
  <Flex as="header" gap={3} align="center" justify="space-between" wrap="wrap" minW={0}>
    <Flex gap={2} align="center" minW={0} flex="1 1 260px">
      {onBack && (
        <Button variant="ghost" onClick={onBack} aria-label="Voltar para reuniões">
          <FiArrowLeft />
        </Button>
      )}
      <Stack gap={1} minW={0}>
        <Heading as="h1" size="xl" fontWeight="semibold" lineHeight="short" overflowWrap="anywhere">
          {title}
        </Heading>
        {description}
      </Stack>
    </Flex>
    {children}
  </Flex>
)
