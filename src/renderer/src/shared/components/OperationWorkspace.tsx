import { Flex, Box } from '@chakra-ui/react'
import { ReactNode, useEffect, useRef } from 'react'

/** Shares the remaining window height between the list and its non-modal form. */
export const OperationWorkspace = ({
  open,
  children,
  panel
}: {
  open: boolean
  children: ReactNode
  panel: ReactNode
}) => {
  const workspace = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const update = () => {
      if (main.current && workspace.current)
        main.current.inert = open && workspace.current.clientWidth < 780
    }
    update()
    const observer = new ResizeObserver(update)
    if (workspace.current) observer.observe(workspace.current)
    return () => {
      observer.disconnect()
      if (main.current) main.current.inert = false
    }
  }, [open])
  return (
    <Flex
      ref={workspace}
      className="operation-workspace"
      position="relative"
      flex={1}
      minH={0}
      minW={0}
      w="full"
      overflow="hidden"
    >
      <Box ref={main} className="operation-main" data-panel-open={open} minW={0} minH={0} h="full">
        {children}
      </Box>
      {panel}
    </Flex>
  )
}
