import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import cx from 'clsx'
import DataRow from './components/DataRow.js'
import ErrorBoundary from './components/ErrorBoundary.js'
import Paginator from './components/Paginator.js'
import Table from './components/Table.js'
import Toggles from './components/Toggles.js'
import { SmartDataTableContext } from './helpers/context.js'
import TableAction from './helpers/table-action.enum.js'
import { useTableReducer } from './hooks/useTableReducer.js'
import { useAsyncData } from './hooks/useAsyncData.js'
import { useColumns } from './hooks/useColumns.js'
import { useRows } from './hooks/useRows.js'
import type { SmartDataTableProps } from './types.js'
import * as constants from './helpers/constants.js'
import * as utils from './helpers/functions.js'

const emptyHeaders = {} as utils.Headers<never>
const emptyOrderedHeaders: string[] = []
const emptyRequestOptions: RequestInit = {}
const noopRowClick = () => null

function SmartDataTable<T = utils.UnknownObject>({
  className = '',
  data,
  dataKey = constants.DEFAULT_DATA_KEY,
  dataKeyResolver = null,
  dataRequestOptions = emptyRequestOptions,
  dataSampling = 0,
  dynamic = false,
  emptyTable = null,
  filterValue = '',
  headers = emptyHeaders as utils.Headers<T>,
  hideUnordered = false,
  loader = null,
  name = 'reactsmartdatatable',
  onRowClick = noopRowClick,
  orderedHeaders = emptyOrderedHeaders,
  paginator: PaginatorComponent = Paginator,
  parseBool = false,
  parseImg = false,
  perPage = 0,
  rowClassName,
  sortable = false,
  withFooter = false,
  withHeader = true,
  withLinks = false,
  withToggles = false,
}: Partial<SmartDataTableProps<T>>): ReactNode {
  const [state, dispatch] = useTableReducer<T>(headers)
  const {
    activePage,
    asyncData,
    colProperties: stateColProperties,
    columns: stateColumns,
    isLoading,
    sorting,
  } = state

  // Sync filter value → reset page
  const prevFilterRef = useRef(filterValue)

  useEffect(() => {
    if (filterValue !== prevFilterRef.current) {
      prevFilterRef.current = filterValue
      dispatch({ type: TableAction.ResetPageForFilter, filterValue })
    }
  }, [filterValue, dispatch])

  // Fetch async data
  useAsyncData<T>({
    data: data as string | T[],
    dataKey,
    dataKeyResolver,
    dataRequestOptions,
    headers,
    orderedHeaders,
    hideUnordered,
    dataSampling,
    dispatch,
  })

  // Layer 1: Resolve data source
  const resolvedData = useMemo(
    () => (utils.isString(data) ? asyncData : (data as T[])),
    [data, asyncData],
  )

  // Toggles only change `invisible`, all other settings follow the `headers` prop
  const colProperties = useMemo(() => {
    const merged = { ...stateColProperties }

    for (const key of Object.keys(headers)) {
      merged[key] = {
        ...headers[key],
        invisible: merged[key]?.invisible ?? headers[key]?.invisible,
      }
    }

    return merged
  }, [stateColProperties, headers])

  // Memoized columns
  const columns = useColumns<T>({
    resolvedData,
    stateColumns,
    headers,
    orderedHeaders,
    hideUnordered,
    dataSampling,
    // The columns in the state belong to the last URL
    dynamic: dynamic || !utils.isString(data),
  })

  // Memoized row pipeline
  const { currentPage, filteredRows, totalPages, visibleRows } = useRows<T>({
    resolvedData,
    sorting,
    colProperties,
    filterValue,
    parseBool,
    activePage,
    perPage,
  })

  const contextValue = useMemo(
    () => ({
      ...state,
      activePage: currentPage,
      asyncData: resolvedData,
      colProperties,
      columns,
    }),
    [state, currentPage, resolvedData, colProperties, columns],
  )

  // Stable callbacks
  const handleOnPageChange = useCallback(
    (
      _e: MouseEvent<HTMLElement>,
      { activePage: page }: { activePage: number },
    ) => {
      dispatch({ type: TableAction.SetActivePage, activePage: page })
    },
    [dispatch],
  )

  const handleSortChange = useCallback(
    (column: utils.Column<T>) => {
      dispatch({ type: TableAction.SetSorting, column })
    },
    [dispatch],
  )

  const handleColumnToggle = useCallback(
    (key: string) => {
      dispatch({ type: TableAction.ToggleColumn, key })
    },
    [dispatch],
  )

  const handleColumnToggleAll = useCallback(
    (toggleColumns: utils.Column<T>[]) => (isChecked: boolean) => {
      dispatch({
        type: TableAction.ToggleAllColumns,
        columns: toggleColumns,
        isChecked,
      })
    },
    [dispatch],
  )

  const handleRowClick = useCallback(
    (
      event: MouseEvent<HTMLElement>,
      rowData: T,
      _pageRowIndex: number,
      tableData: T[],
    ) => {
      if (typeof onRowClick === 'function') {
        onRowClick(event, {
          rowData,
          rowIndex: tableData.indexOf(rowData),
          tableData,
        })
      }
    },
    [onRowClick],
  )

  // Memoized toggle-all for current columns
  const toggleAll = useMemo(
    () => handleColumnToggleAll(columns),
    [handleColumnToggleAll, columns],
  )

  // Render helpers
  const renderSorting = (column: utils.Column<T>): ReactNode => {
    const { key, dir } = sorting
    let sortingIcon = 'rsdt-sortable-icon'

    if (key === column.key) {
      if (dir) {
        sortingIcon =
          dir === constants.ORDER_ASC
            ? 'rsdt-sortable-asc'
            : 'rsdt-sortable-desc'
      }
    }

    return (
      <i
        className={cx('rsdt', sortingIcon)}
        onClick={() => handleSortChange(column)}
        onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
          if (event.key === 'Enter' || event.key === ' ') {
            // Space also scrolls the page
            event.preventDefault()
            handleSortChange(column)
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="sorting column"
      />
    )
  }

  const renderHeader = (): ReactNode => {
    const headerCells = columns.map((column) => {
      const thisColProps = colProperties[column.key]
      const showCol = !thisColProps || !thisColProps.invisible

      if (!showCol) {
        return null
      }

      return (
        <Table.HeaderCell data-column-name={column.key} key={column.key}>
          <span>{column.text}</span>
          <span className="rsdt rsdt-sortable">
            {sortable && column.sortable ? renderSorting(column) : null}
          </span>
        </Table.HeaderCell>
      )
    })

    return <Table.Row>{headerCells}</Table.Row>
  }

  const renderBody = (): ReactNode => {
    const tableRows = visibleRows.map((row, idx) => (
      // oxlint-disable-next-line react/no-array-index-key -- rows have no guaranteed unique ID in generic data tables
      <ErrorBoundary key={`row-${idx}`}>
        <DataRow<T>
          row={row}
          rowIndex={idx}
          columns={columns}
          colProperties={colProperties}
          withLinks={withLinks}
          filterValue={filterValue}
          parseBool={parseBool}
          parseImg={parseImg}
          onRowClick={handleRowClick}
          rowClassName={rowClassName}
          tableData={filteredRows}
        />
      </ErrorBoundary>
    ))

    return <Table.Body>{tableRows}</Table.Body>
  }

  const renderToggles = (): ReactNode => {
    const togglesProps = typeof withToggles === 'object' ? withToggles : {}

    if (!withToggles) {
      return null
    }

    return (
      <ErrorBoundary>
        <Toggles<T>
          columns={columns}
          colProperties={colProperties}
          handleColumnToggle={handleColumnToggle}
          handleColumnToggleAll={toggleAll}
          selectAll={togglesProps?.selectAll}
        />
      </ErrorBoundary>
    )
  }

  const renderPagination = (): ReactNode => {
    if (!perPage || perPage <= 0 || !totalPages) {
      return null
    }

    return (
      <ErrorBoundary>
        <PaginatorComponent
          totalPages={totalPages}
          activePage={currentPage}
          onPageChange={handleOnPageChange}
        />
      </ErrorBoundary>
    )
  }

  if (isLoading && utils.isString(data)) {
    return loader
  }

  if (utils.isEmpty(filteredRows)) {
    return emptyTable
  }

  return (
    <SmartDataTableContext value={contextValue}>
      <section className="rsdt rsdt-container">
        {renderToggles()}
        <Table data-table-name={name} className={className}>
          {withHeader && <Table.Header>{renderHeader()}</Table.Header>}
          {renderBody()}
          {withFooter && <Table.Footer>{renderHeader()}</Table.Footer>}
        </Table>
        {renderPagination()}
      </section>
    </SmartDataTableContext>
  )
}

export default SmartDataTable
