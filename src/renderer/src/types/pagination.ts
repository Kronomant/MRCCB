export type PageRequest = {
  page: number
  pageSize: number
  search: string
}

export type Page<T> = {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export type TablePagination = {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  isFetching?: boolean
}
