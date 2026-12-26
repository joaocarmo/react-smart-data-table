import { useCallback } from 'react'
import type { FC } from 'react'
import SelectAll, { ColumnToggleAllFn, SelectAllProps } from './SelectAll'
import * as utils from '../helpers/functions'
import * as constants from '../helpers/constants'
import '../css/toggles.css'

type ColumnToggleFn = (key: string) => void

export type TogglesSelectAllProps = boolean | Partial<SelectAllProps>

interface TogglesProps<T = utils.UnknownObject> {
  columns: utils.Column<T>[]
  colProperties: utils.Headers<T>
  handleColumnToggle: ColumnToggleFn
  handleColumnToggleAll: ColumnToggleAllFn
  selectAll?: TogglesSelectAllProps
}

const Toggles = <T,>({
  columns,
  colProperties,
  handleColumnToggle,
  handleColumnToggleAll,
  selectAll = false,
}: TogglesProps<T>): ReturnType<FC> => {
  const selectAllProps: Partial<TogglesSelectAllProps> =
    typeof selectAll === 'object' ? selectAll : {}

  const handleToggleClick = useCallback(
    ({ target: { value } }) => {
      handleColumnToggle(String(value))
    },
    [handleColumnToggle],
  )

  const isColumnVisible = useCallback(
    (key: string) => {
      const thisColProps = colProperties[key]

      return !thisColProps || !thisColProps.invisible
    },
    [colProperties],
  )

  return (
    <nav className="rsdt rsdt-column-toggles">
      {selectAll && (
        <SelectAll
          locale={selectAllProps?.locale}
          handleToggleAll={
            typeof selectAllProps?.handleToggleAll === 'function'
              ? selectAllProps?.handleToggleAll
              : handleColumnToggleAll
          }
          isChecked={columns.every(({ key }) => isColumnVisible(key))}
        />
      )}
      {columns.map(({ key, text } = constants.defaultHeader) => (
        <span className="rsdt rsdt-column-toggles toggle" key={key}>
          <label>
            <input
              type="checkbox"
              value={key}
              name={text}
              checked={isColumnVisible(key)}
              onChange={handleToggleClick}
            />
            {text}
          </label>
        </span>
      ))}
    </nav>
  )
}

export default Toggles
