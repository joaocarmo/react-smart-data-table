import * as constants from '../helpers/constants.js'

export type ColumnToggleAllFn = (isChecked: boolean) => void

export interface SelectAllProps {
  locale?: {
    selectAllWord?: string
    unSelectAllWord?: string
  }
  handleToggleAll: ColumnToggleAllFn
  isChecked: boolean
}

const SelectAll = ({
  locale: {
    selectAllWord = constants.DEFAULT_SELECT_ALL_WORD,
    unSelectAllWord = constants.DEFAULT_UNSELECT_ALL_WORD,
  } = {},
  handleToggleAll,
  isChecked,
}: SelectAllProps) => (
  <span className="rsdt rsdt-column-toggles toggle">
    <label>
      <input
        type="checkbox"
        value="select-all"
        name="select-all"
        checked={isChecked}
        onChange={() => handleToggleAll(isChecked)}
        data-testid="select-all"
      />
      {isChecked ? unSelectAllWord : selectAllWord}
    </label>
  </span>
)

SelectAll.displayName = 'SelectAll'

export default SelectAll
