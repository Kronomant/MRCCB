import { ReactNode, useEffect, useRef, useState } from 'react'
import {
  Button,
  Box,
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogCloseTrigger,
  DialogBackdrop,
  DialogPositioner,
  Portal
} from '@chakra-ui/react'
interface ConfirmationDialogProps {
  open: boolean
  onClose: () => void
  title: string
  onConfirm: () => void | Promise<void>
  confirmLabel: string
  confirmColorPalette?: string
  children: ReactNode
}
export const ConfirmationDialog = ({
  open,
  onClose,
  title,
  onConfirm,
  confirmLabel,
  confirmColorPalette = 'blue',
  children
}: ConfirmationDialogProps) => {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)
  useEffect(() => {
    if (open) setError(null)
  }, [open])
  return (
    <DialogRoot
      open={open}
      onOpenChange={(event) => {
        if (!event.open && !pending) onClose()
      }}
      placement="center"
      closeOnEscape={!pending}
      closeOnInteractOutside={!pending}
    >
      <Portal>
        <DialogBackdrop />
        <DialogPositioner>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogCloseTrigger aria-label="Fechar confirmação" disabled={pending} />
            </DialogHeader>
            <DialogBody>
              {children}
              {error && (
                <Box
                  role="alert"
                  bg="red.subtle"
                  color="red.fg"
                  rounded="md"
                  p={2}
                  mt={3}
                  fontSize="sm"
                >
                  {error}
                </Box>
              )}
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" disabled={pending} onClick={onClose}>
                Cancelar
              </Button>
              <Button
                colorPalette={confirmColorPalette}
                loading={pending}
                loadingText="Aguarde…"
                disabled={pending}
                onClick={async () => {
                  if (inFlight.current) return
                  inFlight.current = true
                  setPending(true)
                  setError(null)
                  try {
                    await onConfirm()
                    onClose()
                  } catch (failure) {
                    setError(
                      failure instanceof Error
                        ? failure.message
                        : 'Não foi possível concluir. Tente novamente.'
                    )
                  } finally {
                    inFlight.current = false
                    setPending(false)
                  }
                }}
              >
                {confirmLabel}
              </Button>
            </DialogFooter>
          </DialogContent>
        </DialogPositioner>
      </Portal>
    </DialogRoot>
  )
}
