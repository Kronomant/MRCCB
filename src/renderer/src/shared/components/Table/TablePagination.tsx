import { Button, Flex, NativeSelect, Text } from '@chakra-ui/react'
import type { TablePagination as PaginationProps } from '../../../types/pagination'

export function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  isFetching
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const visible = new Set([1, pageCount, page - 1, page, page + 1])
  const pages = [...visible]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b)
  return (
    <Flex
      as="nav"
      aria-label="Paginação"
      align="center"
      justify="space-between"
      gap={3}
      flexWrap="wrap"
      pt={3}
      flexShrink={0}
    >
      <Flex align="center" gap={2}>
        <Text fontSize="sm" color="fg.muted">
          Registros por página
        </Text>
        <NativeSelect.Root size="sm" width="80px" disabled={isFetching}>
          <NativeSelect.Field
            aria-label="Registros por página"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.currentTarget.value))}
          >
            {[10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Flex>
      <Text fontSize="sm" color="fg.muted" aria-live="polite">
        {total === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} de {total}
      </Text>
      <Flex align="center" gap={1} flexWrap="wrap">
        <Button
          size="sm"
          variant="outline"
          disabled={isFetching || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </Button>
        {pages.map((value, index) => (
          <Flex key={value} align="center" gap={1}>
            {index > 0 && value - pages[index - 1] > 1 && <Text px={1}>…</Text>}
            <Button
              size="sm"
              variant={value === page ? 'solid' : 'ghost'}
              colorPalette={value === page ? 'blue' : 'gray'}
              aria-label={`Página ${value}`}
              aria-current={value === page ? 'page' : undefined}
              disabled={isFetching}
              onClick={() => onPageChange(value)}
            >
              {value}
            </Button>
          </Flex>
        ))}
        <Button
          size="sm"
          variant="outline"
          disabled={isFetching || page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
        </Button>
      </Flex>
    </Flex>
  )
}
