import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import order from '../../../../../public/data/order.json'
import type { OrderItemData } from '../../types'
import { OrderItem } from './OrderItem'

const items = order.items as OrderItemData[]

function getItem(id: number) {
  const item = items.find((position) => position.id === id)
  if (!item) throw new Error(`Нет учебной позиции № ${id}`)
  return item
}

describe.each(['row', 'card'] as const)('OrderItem (%s)', (mode) => {
  function renderItem(item: OrderItemData) {
    const element = <OrderItem item={item} mode={mode} />
    if (mode === 'row') {
      render(
        <table>
          <tbody>{element}</tbody>
        </table>,
      )
      return screen.getByRole('row')
    }
    render(element)
    return screen.getByRole('article', { name: `Позиция ${item.id}` })
  }

  test('сопоставляет запрос с предложением, стоимостью и сроком', () => {
    const position = renderItem(getItem(1))
    expect(position).toHaveTextContent('Труба НПВХ для наружной канализации SN4 Ду110, 3 м')
    expect(position).toHaveTextContent('Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм')
    expect(position).toHaveTextContent('Подобрано')
    expect(position).toHaveTextContent('Арт. DEMO-001')
    expect(position).toHaveTextContent('8 шт.')
    expect(position).toHaveTextContent('2 038 ₽')
    expect(position).toHaveTextContent('16 304 ₽')
    expect(position).toHaveTextContent(
      mode === 'row' ? '2–3 рабочих дня' : 'Отгрузка через 2–3 рабочих дня после оплаты',
    )
  })

  test('выводит длинное название и артикул муфты полностью', () => {
    const position = renderItem(getItem(6))
    expect(position).toHaveTextContent('Муфта DN110')
    expect(position).toHaveTextContent('Муфта ПВХ соединительная для наружной канализации DN110')
    expect(position).toHaveTextContent('Арт. DEMO-006')
  })

  test('показывает срок из предложения поставщика', () => {
    const position = renderItem(getItem(8))
    expect(position).toHaveTextContent(
      mode === 'row' ? '5–7 рабочих дней' : 'Отгрузка через 5–7 рабочих дней после оплаты',
    )
  })

  test('при неизвестном сроке сохраняет статус и стоимость предложения', () => {
    const position = renderItem({ ...getItem(1), shippingEta: null })
    expect(position).toHaveTextContent('Подобрано')
    expect(position).toHaveTextContent('Арт. DEMO-001')
    expect(position).toHaveTextContent('2 038 ₽')
    expect(position).toHaveTextContent('16 304 ₽')
    expect(position).toHaveTextContent(mode === 'row' ? 'Уточняется' : 'Срок отгрузки уточняется')
  })

  test('показывает настоящую нулевую цену и сумму', () => {
    const item = getItem(1)
    if (item.status !== 'matched') throw new Error('Ожидалась подобранная позиция')
    renderItem({ ...item, unitPriceKopecks: 0, lineTotalKopecks: 0 })
    expect(screen.getAllByText('0 ₽')).toHaveLength(2)
  })

  test('сохраняет запрос и количество в ожидании подбора', () => {
    const position = renderItem(getItem(10))
    expect(position).toHaveTextContent('Тройник DN160/110 45°')
    expect(position).toHaveTextContent('4 шт.')
    expect(position).toHaveTextContent('Ожидает подбора')
    expect(position).toHaveTextContent(
      'Подбираем подходящий товар. Цена и срок отгрузки уточняются.',
    )
    expect(position).toHaveTextContent(mode === 'row' ? 'Уточняется' : 'Срок отгрузки уточняется')
    expect(screen.getAllByText('—')).toHaveLength(2)
    expect(position).not.toHaveTextContent(/₽|Арт\.|DEMO-|рабочих|Sinikon/)
  })
})
