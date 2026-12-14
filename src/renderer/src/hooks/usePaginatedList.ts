import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { Page, PageRequest, TablePagination } from '../types/pagination'

export function usePaginatedList<T>({
  queryKey,
  search,
  queryFn
}: {
  queryKey: readonly unknown[]
  search: string
  queryFn: (request: PageRequest) => Promise<Page<T>>
}) {
  const criteria = JSON.stringify([queryKey, search])
  const [state, setState] = useState({ criteria, page: 1, pageSize: 25 })
  // Reset before querying so a new search never requests an old page first.
  const page = state.criteria === criteria ? state.page : 1
  if (state.criteria !== criteria) setState({ ...state, criteria, page: 1 })
  const request = { page, pageSize: state.pageSize, search }
  const query = useQuery({
    queryKey: [...queryKey, request],
    queryFn: () => queryFn(request),
    placeholderData: keepPreviousData
  })

  const resolvedPage = query.isPlaceholderData ? undefined : query.data?.page
  useEffect(() => {
    if (resolvedPage !== undefined && resolvedPage !== page) {
      setState((current) => ({ ...current, page: resolvedPage }))
    }
  }, [resolvedPage, page])

  const pagination: TablePagination = {
    page: resolvedPage ?? page,
    pageSize: state.pageSize,
    total: query.data?.total ?? 0,
    isFetching: query.isFetching,
    onPageChange: (nextPage) => setState((current) => ({ ...current, page: nextPage })),
    onPageSizeChange: (pageSize) => setState((current) => ({ ...current, page: 1, pageSize }))
  }
  return {
    ...query,
    isLoading: query.isLoading || query.isPlaceholderData,
    items: query.data?.items ?? [],
    pagination
  }
}
