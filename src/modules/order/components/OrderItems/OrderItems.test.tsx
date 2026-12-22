import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import order from '../../../../../public/data/order.json'
import type { OrderItemData } from '../../types'
import { calculateOrderSummary } from '../../utils/calculateOrderSummary'
import { OrderItems } from './OrderItems'

const items = order.items as OrderItemData[]

function renderList(positions: OrderItemData[]) {
  render(<OrderItems items={positions} summary={calculateOrderSummary(positions)} />)
}

test('фильтрует оба представления без изменения счётчиков, порядка и суммы заявки', async () => {
  const user = userEvent.setup()
  renderList(items)
  const filters = within(screen.getByRole('group', { name: 'Фильтр позиций' }))
  const all = filters.getByRole('button', { name: 'Все 10', pressed: true })
  const matched = filters.getByRole('button', { name: 'Подобраны 9' })
  const pending = filters.getByRole('button', { name: 'Ожидают 1' })
  const table = within(screen.getByRole('table', { name: 'Позиции заявки' }))
  expect(table.getAllByRole('row')).toHaveLength(11)
  await user.click(pending)
  expect(pending).toHaveFocus()
  expect(filters.getByRole('button', { pressed: true })).toBe(pending)
  expect(all).toHaveAccessibleName('Все 10')
  expect(matched).toHaveAccessibleName('Подобраны 9')
  expect(pending).toHaveAccessibleName('Ожидают 1')
  expect(table.getAllByRole('row')).toHaveLength(2)
  expect(table.getByRole('cell', { name: '10' })).toBeInTheDocument()
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('article', { name: 'Позиция 10' })).toHaveTextContent(
    'Тройник DN160/110 45°',
  )
  expect(screen.getByText('Подобрано 9 из 10 · Ожидают подбора 1')).toBeInTheDocument()
  expect(screen.getByText('По всей заявке · 131 786 ₽')).toBeInTheDocument()

  await user.keyboard('{Shift>}{Tab}{/Shift}{Enter}')
  expect(matched).toHaveFocus()
  expect(matched).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getAllByRole('article').map((card) => card.getAttribute('aria-label'))).toEqual(
    items.slice(0, 9).map((item) => `Позиция ${item.id}`),
  )
  expect(table.queryByText('Ожидает подбора')).not.toBeInTheDocument()
  await user.click(all)
  expect(screen.getAllByRole('article')).toHaveLength(10)
})

test('показывает пустой результат подбора и позволяет вернуться ко всем запросам', async () => {
  const user = userEvent.setup()
  renderList(items.filter((item) => item.status === 'pending'))
  await user.click(screen.getByRole('button', { name: 'Подобраны 0' }))
  expect(screen.getByRole('status')).toHaveTextContent('Подобранных товаров пока нет')
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(screen.queryByRole('article')).not.toBeInTheDocument()
  expect(screen.getByText('Стоимость ещё не рассчитана')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Все 1' }))
  expect(screen.getByRole('article')).toHaveAccessibleName('Позиция 10')
})

test('объясняет отсутствие ожидающих позиций', async () => {
  const user = userEvent.setup()
  renderList(items.filter((item) => item.status === 'matched'))
  await user.click(screen.getByRole('button', { name: 'Ожидают 0' }))
  expect(screen.getByRole('status')).toHaveTextContent('Все товары подобраны')
  expect(screen.getByText('По всей заявке · 131 786 ₽')).toBeInTheDocument()
})

test('для пустой заявки оставляет только заголовок и пояснение', () => {
  renderList([])
  expect(screen.getByRole('heading', { name: 'Позиции заявки' })).toBeInTheDocument()
  expect(screen.getByText('В заявке пока нет позиций')).toBeInTheDocument()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(screen.queryByText(/Подобрано|Стоимость|По всей заявке/)).not.toBeInTheDocument()
})
