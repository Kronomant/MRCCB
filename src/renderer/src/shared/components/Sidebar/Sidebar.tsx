import { Box, Flex, Image, Text, VStack, Button } from '@chakra-ui/react'
import { ReactNode, useState } from 'react'
import { ColorModeButton, useColorMode } from '../ui/color-mode'
import { NavLink, useLocation } from 'react-router-dom'
import { menuItems } from './Sidebar.data'
import logo from '../../../assets/logo.svg'
import whiteLogo from '../../../assets/white-logo.svg'
import './Sidebar.style.scss'
import { FiChevronLeft, FiChevronRight, FiHelpCircle } from 'react-icons/fi'
import { useTutorialContext } from '../../../contexts/TutorialContext'
import { Tooltip } from '../ui/tooltip'

const collapsedStorageKey = 'sidebar-collapsed'

interface NavItemProps {
  id: string
  icon: ReactNode
  children: string
  href: string
  collapsed: boolean
}

const NavItem = ({ id, icon, children, href, collapsed }: NavItemProps) => {
  return (
    <Tooltip content={children} disabled={!collapsed} positioning={{ placement: 'right' }}>
      <NavLink className="sidebar__nav" to={href} aria-label={children}>
        {({ isActive }) => (
          <Flex
            id={id}
            className={`sidebar__nav-item ${isActive ? 'sidebar__nav-item--selected' : ''}`}
            w="100%"
            align="center"
            justify={collapsed ? 'center' : 'start'}
            p="2"
            minH="40px"
            borderRadius="md"
            role="group"
            cursor="pointer"
          >
            <Box
              as="span"
              mr={collapsed ? 0 : 2}
              fontSize={collapsed ? 'lg' : 'md'}
              display="inline-flex"
              alignItems="center"
              aria-hidden="true"
              className="sidebar__nav-icon"
            >
              {icon}
            </Box>
            <Text
              display={collapsed ? 'none' : undefined}
              fontSize="sm"
              className="sidebar__nav-text"
            >
              {children}
            </Text>
          </Flex>
        )}
      </NavLink>
    </Tooltip>
  )
}

export const Sidebar = () => {
  const { colorMode } = useColorMode()
  const { pathname } = useLocation()
  const { startTutorial } = useTutorialContext()
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(collapsedStorageKey) === 'true'
    } catch {
      return false
    }
  })
  const toggleSidebar = () => {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem(collapsedStorageKey, String(next))
    } catch {
      /* Keep the control usable when browser storage is unavailable. */
    }
  }

  const handleStartTutorial = () => {
    const page = pathname.startsWith('/reunioes/')
      ? 'reunion'
      : pathname === '/reunioes'
        ? 'reunionManager'
        : pathname === '/prontuarios'
          ? 'prontuarioManager'
          : pathname === '/unidades'
            ? 'unityManager'
            : pathname === '/configuracoes'
              ? 'settings'
              : 'sidebar'
    startTutorial(page)
  }

  return (
    <Box
      as="nav"
      aria-label="Navegação principal"
      id="sidebar"
      data-collapsed={collapsed}
      bg="bg.muted"
      w={collapsed ? '72px' : '216px'}
      h="100vh"
      p={collapsed ? 2 : 3}
      flexShrink={0}
      overflowY="auto"
      overflowX="hidden"
      transition="width 160ms ease, padding 160ms ease"
    >
      <Flex justify={collapsed ? 'center' : 'end'} mb={2}>
        <Tooltip
          content={collapsed ? 'Expandir menu' : 'Recolher menu'}
          positioning={{ placement: 'right' }}
        >
          <Button
            variant="ghost"
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!collapsed}
            aria-controls="sidebar-navigation"
            onClick={toggleSidebar}
            minH="40px"
            w="40px"
            px={0}
          >
            {collapsed ? (
              <FiChevronRight aria-hidden="true" />
            ) : (
              <FiChevronLeft aria-hidden="true" />
            )}
          </Button>
        </Tooltip>
      </Flex>
      <Box id="sidebar-logo" display={collapsed ? 'none' : undefined}>
        <Image
          src={colorMode === 'dark' ? whiteLogo : logo}
          alt="Congregação Cristã no Brasil"
          maxH="84px"
          mx="auto"
        />
      </Box>
      <VStack id="sidebar-navigation" align="stretch" gap={2}>
        <Flex
          id="sidebar-theme-toggle"
          w="100%"
          align="center"
          justify="center"
          p="1"
          borderRadius="md"
        >
          <ColorModeButton />
        </Flex>
        {menuItems.map((item) => (
          <NavItem
            id={`sidebar-nav-${item.path}`}
            key={item.title}
            icon={item.icon}
            href={item.path}
            collapsed={collapsed}
          >
            {item.title}
          </NavItem>
        ))}
        <Flex id="sidebar-tutorial-btn" w="100%" align="center" justify="center" mt="auto" pt="2">
          <Tooltip
            content="Ajuda desta tela"
            disabled={!collapsed}
            positioning={{ placement: 'right' }}
          >
            <Button
              aria-label="Ajuda desta tela"
              variant="ghost"
              size="md"
              onClick={handleStartTutorial}
              px={collapsed ? 0 : 3}
              w={collapsed ? 'full' : undefined}
            >
              <FiHelpCircle aria-hidden="true" />
              {!collapsed && 'Ajuda desta tela'}
            </Button>
          </Tooltip>
        </Flex>
        <Text
          display={collapsed ? 'none' : undefined}
          fontSize="xs"
          color="fg.muted"
          textAlign="center"
          w="100%"
        >
          v{import.meta.env.VITE_APP_VERSION}
        </Text>
      </VStack>
    </Box>
  )
}
