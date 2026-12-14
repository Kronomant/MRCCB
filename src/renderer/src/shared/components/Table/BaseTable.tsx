'use client'

import React, { useState } from 'react'
import { TablePagination } from './TablePagination'
import type { TablePagination as PaginationProps } from '../../../types/pagination'
import {
  ActionBar,
  Box,
  Button,
  Checkbox,
  Portal,
  Table,
  Text,
  Skeleton,
  Flex,
  VisuallyHidden
} from '@chakra-ui/react'

type Props<T> = {
  data: T[]
  columns: Column<T>[]
  actions?: React.ReactNode[]
  emptyMessage?: string
  isLoading?: boolean
  onRowClick?: (row: T) => void
  hasCheckbox?: boolean
  drawerOpen?: boolean
  error?: string | null
  onRetry?: () => void
  emptyDescription?: string
  emptyAction?: React.ReactNode
  pagination?: PaginationProps
}

export const BaseTable = <T extends { id: number }>({
  data,
  columns,
  actions,
  emptyMessage = 'Nenhum dado encontrado',
  isLoading = false,
  onRowClick,
  hasCheckbox = false,
  drawerOpen = false,
  error,
  onRetry,
  emptyDescription,
  emptyAction,
  pagination
}: Props<T>) => {
  const [selection, setSelection] = useState<number[]>([])
  const loading = isLoading || !!pagination?.isFetching

  const hasSelection = selection.length > 0
  const indeterminate = hasSelection && selection.length < data.length

  const skeletonRows = Array.from({ length: pagination?.pageSize ?? 10 }, (_, index) => (
    <Table.Row key={`loading-${index}`} height="44px" aria-hidden="true">
      {hasCheckbox && (
        <Table.Cell py={1}>
          <Skeleton boxSize="4" rounded="sm" />
        </Table.Cell>
      )}
      {columns.map((column, colIndex) => (
        <Table.Cell key={colIndex} py={1} px={3}>
          <Skeleton
            height="4"
            width={/Ações|Status/.test(column.header) ? '60%' : '80%'}
            rounded="sm"
          />
        </Table.Cell>
      ))}
    </Table.Row>
  ))

  const rows = loading
    ? skeletonRows
    : data.map((item) => (
        <Table.Row
          key={item.id}
          height="44px"
          data-selected={selection.includes(item.id) ? 1 : undefined}
          onClick={() => onRowClick?.(item)}
          cursor={onRowClick ? 'pointer' : undefined}
          _hover={{ bg: 'bg.subtle' }}
        >
          {hasCheckbox && (
            <Table.Cell py={1}>
              <Checkbox.Root
                size="sm"
                top="0.5"
                aria-label={`Selecionar registro ${item.id}`}
                checked={selection.includes(item.id)}
                onCheckedChange={(changes: { checked: boolean | 'indeterminate' }) => {
                  setSelection((prev) =>
                    changes.checked ? [...prev, item.id] : selection.filter((id) => id !== item.id)
                  )
                }}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
              </Checkbox.Root>
            </Table.Cell>
          )}

          {columns.map((column, colIndex) => (
            <Table.Cell
              key={colIndex}
              color="fg"
              py={1}
              px={3}
              textAlign={/Valor|Cestas|Qtd\.|Devoluções/.test(column.header) ? 'end' : 'start'}
            >
              {onRowClick && colIndex === 0 ? (
                <Button
                  variant="plain"
                  h="auto"
                  minH="8"
                  px={0}
                  textAlign="start"
                  whiteSpace="normal"
                  justifyContent="start"
                  onClick={(event) => {
                    event.stopPropagation()
                    onRowClick(item)
                  }}
                >
                  {column.customRender
                    ? column.customRender(item)
                    : column.accessor
                      ? String(item[column.accessor])
                      : 'Abrir registro'}
                </Button>
              ) : column.customRender ? (
                column.customRender(item)
              ) : column.accessor ? (
                String(item[column.accessor])
              ) : null}
            </Table.Cell>
          ))}
        </Table.Row>
      ))

  return (
    <Box
      height="100%"
      minH={0}
      transition="width 0.4s cubic-bezier(.4,0,.2,1), filter 0.4s cubic-bezier(.4,0,.2,1)"
      width="100%"
    >
      <Flex w="100%" h="100%" minH={0} flexDir="column">
        {error ? (
          <Box role="alert" p={4} bg="red.subtle" color="red.fg" rounded="md">
            <Text mb={2}>{error}</Text>
            {onRetry && (
              <Button variant="outline" onClick={onRetry}>
                Tentar novamente
              </Button>
            )}
          </Box>
        ) : !loading && data.length <= 0 ? (
          <Box role="status" textAlign="center" py={6} px={3}>
            <Text fontWeight="medium">{emptyMessage}</Text>
            {emptyDescription && (
              <Text fontSize="sm" color="fg.muted" mt={1}>
                {emptyDescription}
              </Text>
            )}
            {emptyAction && <Box mt={3}>{emptyAction}</Box>}
          </Box>
        ) : (
          <>
            <Flex justify="flex-end" mb={2}>
              {loading ? (
                <>
                  <VisuallyHidden role="status">Carregando registros…</VisuallyHidden>
                  <Skeleton height="4" width="140px" aria-hidden="true" />
                </>
              ) : (
                <Text fontSize="xs" fontWeight="medium" color="fg.muted">
                  {pagination?.total ?? data.length}{' '}
                  {(pagination?.total ?? data.length) === 1 ? 'registro' : 'registros'} encontrados
                </Text>
              )}
            </Flex>
            <Table.ScrollArea borderWidth="1px" rounded="md" flex={1} minH={0}>
              <Table.Root
                interactive={!loading}
                stickyHeader
                colorPalette="gray"
                size="sm"
                fontSize="sm"
                aria-busy={loading}
              >
                <Table.Header>
                  <Table.Row bg="bg.subtle">
                    {hasCheckbox && (
                      <Table.ColumnHeader w="6">
                        <Checkbox.Root
                          size="sm"
                          top="0.5"
                          aria-label="Selecionar todos os registros"
                          disabled={loading}
                          checked={indeterminate ? 'indeterminate' : selection.length > 0}
                          onCheckedChange={(changes: { checked: boolean | 'indeterminate' }) => {
                            setSelection(changes.checked ? data.map((item) => item.id) : [])
                          }}
                        >
                          <Checkbox.HiddenInput />
                          <Checkbox.Control />
                        </Checkbox.Root>
                      </Table.ColumnHeader>
                    )}

                    {columns.map((column, colIndex) => {
                      return (
                        <Table.ColumnHeader
                          key={colIndex}
                          px={3}
                          py={2}
                          textAlign={
                            /Valor|Cestas|Qtd\.|Devoluções/.test(column.header) ? 'end' : 'start'
                          }
                        >
                          {column.header}
                        </Table.ColumnHeader>
                      )
                    })}
                  </Table.Row>
                </Table.Header>
                <Table.Body>{rows}</Table.Body>
              </Table.Root>
              <ActionBar.Root open={hasSelection && !loading}>
                <Portal>
                  <ActionBar.Positioner>
                    <ActionBar.Content>
                      <ActionBar.SelectionTrigger color="fg">
                        {selection.length} selecionados
                      </ActionBar.SelectionTrigger>
                      <ActionBar.Separator />
                      {actions &&
                        actions.map((action, index) => (
                          <React.Fragment key={index}>{action}</React.Fragment>
                        ))}
                    </ActionBar.Content>
                  </ActionBar.Positioner>
                </Portal>
              </ActionBar.Root>
            </Table.ScrollArea>
          </>
        )}
        {pagination && !error && <TablePagination {...pagination} isFetching={loading} />}
      </Flex>
    </Box>
  )
}
