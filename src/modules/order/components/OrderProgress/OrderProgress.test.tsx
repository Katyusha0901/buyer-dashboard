import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { OrderProgress } from './OrderProgress'

test.each([
  {
    stage: 'received',
    label: 'Заявка получена',
    matched: 0,
    remaining: '10 позиций',
    next: 'Скоро начнём искать товары у поставщиков. Пока от вас ничего не требуется.',
  },
  {
    stage: 'matching',
    label: 'Подбор товаров начат',
    matched: 4,
    remaining: '6 позиций',
    next: 'Уточняем цены и сроки отгрузки у поставщиков. Дождитесь предложения, пока от вас ничего не требуется.',
  },
  {
    stage: 'partial',
    label: 'Частичное предложение готово',
    matched: 9,
    remaining: '1 позицию',
    next: 'Проверьте предложенные товары и скачайте учебный счёт. Мы продолжаем подбор.',
  },
] as const)(
  'показывает ход подбора и подсказку для этапа «$label»',
  ({ stage, label, matched, remaining, next }) => {
    const summary = {
      totalCount: 10,
      matchedCount: matched,
      pendingCount: 10 - matched,
      matchedPercentage: matched * 10,
      totalKopecks: null,
    }
    render(<OrderProgress number="853933" stage={stage} summary={summary} />)

    expect(screen.getByRole('heading', { name: 'Заявка № 853933', level: 1 })).toBeVisible()
    const ring = screen.getByRole('progressbar', { name: 'Доля подобранных позиций' })
    expect(ring).toHaveAttribute('aria-valuenow', String(summary.matchedPercentage))
    expect(ring).toHaveTextContent(`${summary.matchedPercentage}%`)
    expect(screen.getByText(`${matched} из 10`)).toBeVisible()
    expect(screen.getByText(`Осталось подобрать ${remaining}`)).toBeVisible()
    const steps = within(screen.getByRole('list', { name: 'Этапы обработки заявки' }))
    expect(steps.getAllByRole('listitem')).toHaveLength(4)
    expect(steps.getByRole('listitem', { current: 'step' })).toHaveTextContent(label)
    expect(steps.getByText('Подбор завершён')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Что дальше?' })).toBeVisible()
    expect(screen.getByText(next)).toBeVisible()
  },
)
