import React, { useEffect, useId, useRef, useState } from 'react'
import { Box, Flex, Button, Heading } from '@chakra-ui/react'
import { FiX } from 'react-icons/fi'

interface DrawerFormProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  onPrimaryAction?: () => void | Promise<void>
  primaryLabel?: string
  onSecondaryAction?: () => void
  secondaryLabel?: string
  isLoading?: boolean
  isDirty?: boolean
  error?: string | null
  headerActions?: React.ReactNode
}

export const DrawerForm: React.FC<DrawerFormProps> = ({
  isOpen,
  onClose,
  title,
  children,
  onPrimaryAction,
  primaryLabel = 'Salvar',
  onSecondaryAction,
  secondaryLabel = 'Cancelar',
  isLoading = false,
  isDirty,
  error,
  headerActions
}) => {
  const titleId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [changed, setChanged] = useState(false)
  const [unexpectedError, setUnexpectedError] = useState<string | null>(null)
  const busy = isLoading || pending
  const requestClose = (action = onClose) => {
    if (busy) return
    if ((isDirty ?? changed) && !window.confirm('Descartar as alterações não salvas?')) return
    action()
  }
  const closeRef = useRef(requestClose)
  closeRef.current = requestClose

  useEffect(() => {
    if (!isOpen) return
    setChanged(false)
    setUnexpectedError(null)
    const previous = document.activeElement as HTMLElement | null
    const frame = requestAnimationFrame(() => {
      const field =
        formRef.current
          ?.querySelector('[data-drawer-body]')
          ?.querySelector<HTMLElement>(
            'input:not([disabled]), [role="combobox"]:not([disabled]), select:not([disabled]), button:not([disabled])'
          ) || formRef.current?.querySelector<HTMLElement>('button:not([disabled])')
      field?.focus()
    })
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        closeRef.current()
      }
    }
    document.addEventListener('keydown', escape)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', escape)
      if (previous?.isConnected) previous.focus()
    }
  }, [isOpen])

  if (!isOpen) return null
  return (
    <Box
      as="form"
      ref={formRef}
      role="region"
      aria-labelledby={titleId}
      aria-busy={busy}
      onKeyDownCapture={(event) => {
        if (
          event.key === 'Escape' &&
          !formRef.current?.querySelector('[role="combobox"][aria-expanded="true"]')
        ) {
          event.preventDefault()
          event.stopPropagation()
          closeRef.current()
        }
      }}
      onChangeCapture={() => setChanged(true)}
      onSubmit={async (event) => {
        event.preventDefault()
        if (submitting.current || busy) return
        submitting.current = true
        setPending(true)
        setUnexpectedError(null)
        try {
          await onPrimaryAction?.()
        } catch {
          setUnexpectedError('Não foi possível salvar. Seus dados foram mantidos. Tente novamente.')
        } finally {
          submitting.current = false
          setPending(false)
        }
      }}
      position="absolute"
      right={0}
      top={0}
      h="full"
      w="400px"
      maxW="100%"
      minH={0}
      bg="bg"
      rounded="md"
      borderWidth="1px"
      borderColor="border"
      zIndex={10}
      display="flex"
      flexDirection="column"
    >
      <Flex
        align="center"
        gap={2}
        px={3}
        py={2}
        borderBottomWidth="1px"
        borderColor="border"
        flexShrink={0}
      >
        <Heading id={titleId} as="h2" size="md" flex={1} minW={0}>
          {title || 'Formulário'}
        </Heading>
        {headerActions}
        <Button
          variant="ghost"
          type="button"
          aria-label="Fechar formulário"
          disabled={busy}
          onClick={() => requestClose()}
        >
          <FiX />
        </Button>
      </Flex>
      <Box data-drawer-body flex={1} minH={0} px={3} py={3} overflowY="auto">
        {(error || unexpectedError) && (
          <Box role="alert" bg="red.subtle" color="red.fg" rounded="md" p={2} mb={3} fontSize="sm">
            {error || unexpectedError}
          </Box>
        )}
        {children}
      </Box>
      <Flex
        px={3}
        py={2}
        borderTopWidth="1px"
        borderColor="border"
        justify="flex-end"
        gap={2}
        flexShrink={0}
      >
        <Button
          variant="outline"
          disabled={busy}
          type="button"
          onClick={() => requestClose(onSecondaryAction || onClose)}
        >
          {secondaryLabel}
        </Button>
        <Button
          colorPalette="blue"
          type="submit"
          loading={busy}
          loadingText="Salvando…"
          disabled={busy}
        >
          {primaryLabel}
        </Button>
      </Flex>
    </Box>
  )
}
