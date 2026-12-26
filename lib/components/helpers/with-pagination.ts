import type { PageChangeFn } from '../PaginatorItem.js'

export interface WrappedComponentProps {
  activePage: number
  onPageChange: PageChangeFn
  totalPages: number
}
