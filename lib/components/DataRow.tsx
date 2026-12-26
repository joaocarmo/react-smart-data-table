import { useCallback } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import cx from 'clsx'
import CellValue from './CellValue.js'
import Table from './Table.js'
import type {
  Column,
  Headers,
  ParseBool,
  ParseImg,
  UnknownObject,
} from '../helpers/functions.js'
import * as utils from '../helpers/functions.js'
import { typedMemo } from '../helpers/typed-memo.js'

interface DataRowProps<T> {
  row: T
  rowIndex: number
  columns: Column<T>[]
  colProperties: Headers<T>
  withLinks: boolean
  filterValue: string
  parseBool: boolean | ParseBool
  parseImg: boolean | ParseImg
  onRowClick: (
    event: MouseEvent<HTMLElement>,
    rowData: T,
    rowIndex: number,
    tableData: T[],
  ) => void
  rowClassName?: (rowData: T, rowIndex: number, tableData: T[]) => string
  tableData: T[]
}

function DataRowInner<T = UnknownObject>({
  row,
  rowIndex,
  columns,
  colProperties,
  withLinks,
  filterValue,
  parseBool,
  parseImg,
  onRowClick,
  rowClassName,
  tableData,
}: DataRowProps<T>): ReactNode {
  const handleClick = useCallback(
    (event: MouseEvent<HTMLTableRowElement>) => {
      onRowClick(event, row, rowIndex, tableData)
    },
    [onRowClick, row, rowIndex, tableData],
  )

  return (
    <Table.Row
      onClick={handleClick}
      className={cx(rowClassName?.(row, rowIndex, tableData))}
    >
      {columns.map((column) => {
        const thisColProps = colProperties[column.key]
        const showCol = !thisColProps?.invisible
        const transformFn = thisColProps?.transform

        if (!showCol) {
          return null
        }

        return (
          <Table.Cell
            data-column-name={column.key}
            key={`row-${rowIndex}-${column.key}`}
          >
            {utils.isFunction(transformFn) ? (
              transformFn(row[column.key], rowIndex, row)
            ) : (
              <CellValue
                withLinks={withLinks}
                filterValue={filterValue}
                parseBool={parseBool}
                parseImg={parseImg}
                filterable={thisColProps?.filterable}
                isImg={thisColProps?.isImg}
              >
                {row[column.key]}
              </CellValue>
            )}
          </Table.Cell>
        )
      })}
    </Table.Row>
  )
}

const DataRow = typedMemo(DataRowInner)

export default DataRow
