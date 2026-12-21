import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { invoice } from '../../../../../public/data/order.json'
import { OrderSummary } from './OrderSummary'

const partial = {
  totalCount: 10,
  matchedCount: 9,
  pendingCount: 1,
  matchedPercentage: 90,
  totalKopecks: 13_178_600,
}

test('до первого предложения объясняет отсутствие суммы', () => {
  const summary = {
    totalCount: 10,
    matchedCount: 0,
    pendingCount: 10,
    matchedPercentage: 0,
    totalKopecks: null,
  }
  render(<OrderSummary summary={summary} paymentStatus={null} invoice={null} />)

  expect(screen.getByText('Ещё не рассчитана')).toBeVisible()
  expect(screen.getByText('Сумма появится, когда мы подберём первые товары.')).toBeVisible()
  expect(screen.queryByText(/₽/)).not.toBeInTheDocument()
})

test('показывает нулевую цену как рассчитанную', () => {
  const summary = {
    ...partial,
    matchedCount: 10,
    pendingCount: 0,
    matchedPercentage: 100,
    totalKopecks: 0,
  }
  render(<OrderSummary summary={summary} paymentStatus={null} invoice={null} />)
  expect(screen.getByText('0 ₽')).toBeVisible()
  expect(screen.getByText('Все позиции учтены.')).toBeVisible()
})

test('показывает цену четырёх позиций без документа', () => {
  const summary = {
    ...partial,
    matchedCount: 4,
    pendingCount: 6,
    matchedPercentage: 40,
    totalKopecks: 5_473_400,
  }
  render(<OrderSummary summary={summary} paymentStatus={null} invoice={null} />)
  expect(screen.getByText('54 734 ₽')).toBeVisible()
  expect(screen.getByText('Стоимость 4 из 10 позиций')).toBeVisible()
  expect(screen.getByText('Итог может измениться после подбора остальных позиций.')).toBeVisible()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

test('поясняет предварительную стоимость и разделяет оплату и наличие документа', () => {
  const { rerender } = render(
    <OrderSummary summary={partial} paymentStatus="unpaid" invoice={null} />,
  )
  expect(screen.getByText('131 786 ₽')).toBeVisible()
  expect(screen.getByText('Стоимость 9 из 10 позиций')).toBeVisible()
  expect(screen.getByText('Итог может измениться после подбора оставшейся позиции.')).toBeVisible()
  expect(screen.getByText('Счёт не оплачен')).toBeVisible()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()

  rerender(<OrderSummary summary={partial} paymentStatus={null} invoice={invoice} />)
  expect(screen.queryByText('Счёт не оплачен')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Скачать счёт PDF' })).toBeVisible()
})
