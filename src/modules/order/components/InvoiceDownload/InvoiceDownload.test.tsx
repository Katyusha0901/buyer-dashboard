import { render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { invoice } from '../../../../../public/data/order.json'
import { InvoiceDownload } from './InvoiceDownload'

afterEach(() => {
  vi.unstubAllEnvs()
})

test('объясняет, когда появится счёт, без ссылки на файл', () => {
  render(<InvoiceDownload invoice={null} />)
  expect(screen.getByText('Счёт ещё не готов')).toBeVisible()
  expect(screen.getByText('Скачать его можно будет, когда подготовим предложение.')).toBeVisible()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

test.each([
  ['/', '/materials/invoice-demo.pdf'],
  ['/buyer-dashboard/', '/buyer-dashboard/materials/invoice-demo.pdf'],
])('формирует ссылку на учебный счёт с базовым путём %s', (base, expected) => {
  vi.stubEnv('BASE_URL', base)
  render(<InvoiceDownload invoice={invoice} />)
  const link = screen.getByRole('link', { name: 'Скачать счёт PDF' })
  expect(link).toHaveAttribute('href', expected)
  expect(link).toHaveAttribute('download', 'invoice-demo.pdf')
  expect(link).toHaveAttribute('title', 'Счёт № DEMO-853933')
  expect(screen.getByText('Учебный счёт, не для оплаты')).toBeVisible()
})
