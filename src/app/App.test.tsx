import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import order from '../../public/data/order.json'
import { App } from './App'

test('показывает ошибку загрузки и открывает заявку после ручного повтора', async () => {
  const user = userEvent.setup()
  let respond!: (response: Response) => void
  const retryResponse = new Promise<Response>((resolve) => {
    respond = resolve
  })
  const request = vi
    .fn<typeof fetch>()
    .mockRejectedValueOnce(new Error('Network failure'))
    .mockReturnValueOnce(retryResponse)
  vi.stubGlobal('fetch', request)

  render(<App />)

  const header = within(screen.getByRole('banner'))
  expect(header.getByText('СнабПро')).toBeVisible()
  expect(header.getByText('Кабинет покупателя')).toBeVisible()
  const main = within(screen.getByRole('main'))
  expect(main.getByRole('status')).toHaveTextContent('Загружаем заявку')
  expect(main.queryByText(/Заявка №|₽/)).not.toBeInTheDocument()
  expect(main.queryByRole('link')).not.toBeInTheDocument()

  const alert = await main.findByRole('alert')
  expect(alert).toHaveTextContent('Не удалось загрузить заявку')
  expect(alert).toHaveTextContent('Попробуйте загрузить данные ещё раз.')
  expect(alert).not.toHaveTextContent('Network failure')
  expect(main.queryByText(/Заявка №|₽/)).not.toBeInTheDocument()
  expect(main.queryByRole('link')).not.toBeInTheDocument()
  expect(request).toHaveBeenCalledTimes(1)

  await user.click(main.getByRole('button', { name: 'Повторить' }))
  expect(main.getByRole('status')).toHaveTextContent('Загружаем заявку')
  expect(main.queryByRole('alert')).not.toBeInTheDocument()
  expect(main.queryByRole('button', { name: 'Повторить' })).not.toBeInTheDocument()

  respond(Response.json({ ...order, number: '00742' }))
  expect(await main.findByRole('heading', { name: 'Заявка № 00742' })).toBeVisible()
  expect(main.queryByRole('status')).not.toBeInTheDocument()
  expect(request).toHaveBeenCalledTimes(2)
})
