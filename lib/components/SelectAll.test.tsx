import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import SelectAll from './SelectAll.js'

const locale = {
  selectAllWord: 'selectAllWord',
  unSelectAllWord: 'unSelectAllWord',
}

describe('SelectAll', () => {
  it.each([
    [false, locale.selectAllWord],
    [true, locale.unSelectAllWord],
  ])(
    'should function correctly when isChecked is %s',
    async (isChecked, text) => {
      const handleToggleAll = vi.fn()

      render(
        <SelectAll
          locale={locale}
          handleToggleAll={handleToggleAll}
          isChecked={isChecked}
        />,
      )

      const selectAll = screen.getByLabelText<HTMLInputElement>(text)

      expect(selectAll.checked).toBe(isChecked)

      await userEvent.click(selectAll)

      expect(handleToggleAll).toHaveBeenCalledExactlyOnceWith(isChecked)
    },
  )
})
