import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { ScenarioSwitcher } from './ScenarioSwitcher'

test('показывает три сценария и передаёт идентификатор выбранного варианта', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const { rerender } = render(<ScenarioSwitcher value="partial" onChange={onChange} />)
  const picker = screen.getByRole('combobox', { name: 'Демонстрационный сценарий' })

  expect(
    within(picker)
      .getAllByRole('option')
      .map((option) => option.textContent),
  ).toEqual(['Заявка получена', 'Идёт подбор товаров', 'Частичное предложение готово'])
  expect(picker).toHaveDisplayValue('Частичное предложение готово')
  await user.tab()
  expect(picker).toHaveFocus()

  await user.selectOptions(picker, 'Идёт подбор товаров')
  expect(onChange).toHaveBeenCalledExactlyOnceWith('matching')
  expect(picker).toHaveFocus()

  rerender(<ScenarioSwitcher value="matching" onChange={onChange} />)
  expect(picker).toHaveDisplayValue('Идёт подбор товаров')
})
