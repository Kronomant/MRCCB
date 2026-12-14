import { Box, Button, Heading, Input, Stack, Text, Flex, Field } from '@chakra-ui/react'
import { PageHeader, PageContainer } from '@shared/components'
import { useEffect, useState } from 'react'
import { useTutorialContext } from '../../contexts/TutorialContext'
import { invoke } from '@tauri-apps/api/core'

interface SettingsConfig {
  dbPath?: string
}
export const Settings = () => {
  const [activePath, setActivePath] = useState('')
  const [pendingPath, setPendingPath] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { startTutorial, hasSeenTutorial } = useTutorialContext()
  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const config = await invoke<SettingsConfig>('settings_get')
      const sessionPath = sessionStorage.getItem('db-path-in-use') || config.dbPath || ''
      sessionStorage.setItem('db-path-in-use', sessionPath)
      setActivePath(sessionPath)
      setPendingPath(config.dbPath && config.dbPath !== sessionPath ? config.dbPath : '')
    } catch {
      setError('Não foi possível consultar o local do banco de dados. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    void load()
    if (!hasSeenTutorial('settings')) startTutorial('settings')
  }, [])
  const selectFolder = async () => {
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      const folder = await invoke<string | null>('settings_select_db_folder')
      if (!folder) return
      await invoke('settings_save_db_path', { folderPath: folder })
      const config = await invoke<SettingsConfig>('settings_get')
      setPendingPath(config.dbPath || folder)
    } catch {
      setError(
        'Não foi possível alterar a pasta. O banco em uso permanece no mesmo local. Tente novamente.'
      )
    } finally {
      setSaving(false)
    }
  }
  return (
    <PageContainer>
      <Box id="settings-header">
        <PageHeader title="Configurações" />
      </Box>
      <Stack
        id="settings-db-path"
        gap={3}
        p={4}
        mt={4}
        borderWidth="1px"
        borderColor="border"
        rounded="md"
        maxW="960px"
      >
        <Heading as="h2" size="md">
          Armazenamento de dados
        </Heading>
        {error && (
          <Box role="alert" p={3} bg="red.subtle" color="red.fg" rounded="md">
            <Text fontSize="sm">{error}</Text>
            <Button
              mt={2}
              variant="outline"
              onClick={() => {
                void load()
              }}
            >
              Tentar novamente
            </Button>
          </Box>
        )}
        <Flex gap={2} align="end" wrap="wrap">
          <Field.Root flex="1 1 300px" gap={1}>
            <Field.Label fontSize="sm">Banco em uso nesta sessão</Field.Label>
            <Input
              value={activePath}
              readOnly
              placeholder={
                loading
                  ? 'Consultando local…'
                  : error
                    ? 'Local indisponível'
                    : 'Nenhum local informado'
              }
              aria-busy={loading}
            />
          </Field.Root>
          <Button
            onClick={selectFolder}
            loading={saving}
            loadingText="Salvando…"
            disabled={loading || saving || !!pendingPath}
            colorPalette="blue"
          >
            Alterar pasta
          </Button>
        </Flex>
        {pendingPath && (
          <Box role="status" p={3} bg="blue.subtle" color="blue.fg" rounded="md">
            <Text fontWeight="medium" fontSize="sm">
              Nova pasta configurada — será usada ao reiniciar
            </Text>
            <Text fontSize="sm" overflowWrap="anywhere" mt={1}>
              {pendingPath}
            </Text>
            <Text fontSize="sm" mt={1}>
              Feche e abra o aplicativo para usar este banco. A sessão atual continua no local
              indicado acima.
            </Text>
          </Box>
        )}
        <Text fontSize="sm" color="fg.muted">
          O arquivo database.sqlite guarda os dados da aplicação.
        </Text>
        <Box as="details" fontSize="sm" pt={3} borderTopWidth="1px" borderColor="border">
          <summary>Como funciona a proteção entre computadores?</summary>
          <Text mt={2} color="fg.muted">
            Se outro computador estiver usando o banco nesta pasta, o sistema impede uma nova
            abertura para evitar conflitos.
          </Text>
        </Box>
      </Stack>
    </PageContainer>
  )
}
