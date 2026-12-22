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
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  expect(main.queryByText(/Заявка №|₽/)).not.toBeInTheDocument()
  expect(main.queryByRole('link')).not.toBeInTheDocument()

  const alert = await main.findByRole('alert')
  expect(alert).toHaveTextContent('Не удалось загрузить заявку')
  expect(alert).toHaveTextContent('Попробуйте загрузить данные ещё раз.')
  expect(alert).not.toHaveTextContent('Network failure')
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  expect(main.queryByText(/Заявка №|₽/)).not.toBeInTheDocument()
  expect(main.queryByRole('link')).not.toBeInTheDocument()
  expect(request).toHaveBeenCalledTimes(1)

  await user.click(main.getByRole('button', { name: 'Повторить' }))
  expect(main.getByRole('status')).toHaveTextContent('Загружаем заявку')
  expect(main.queryByRole('alert')).not.toBeInTheDocument()
  expect(main.queryByRole('button', { name: 'Повторить' })).not.toBeInTheDocument()

  respond(Response.json({ ...order, number: '00742' }))
  expect(await main.findByRole('heading', { name: 'Заявка № 00742' })).toBeVisible()
  expect(screen.getByRole('combobox')).toHaveDisplayValue('Частичное предложение готово')
  expect(main.queryByRole('status')).not.toBeInTheDocument()
  expect(request).toHaveBeenCalledTimes(2)
})

test('при смене сценария сбрасывает фильтр и восстанавливает предложения без нового запроса', async () => {
  const user = userEvent.setup()
  const request = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(order))
  vi.stubGlobal('fetch', request)

  render(<App />)

  const picker = await screen.findByRole('combobox', { name: 'Демонстрационный сценарий' })
  const main = within(screen.getByRole('main'))
  const positions = () => within(main.getByRole('table', { name: 'Позиции заявки' }))
  expect(picker).toHaveDisplayValue('Частичное предложение готово')
  expect(screen.getByRole('banner')).toHaveTextContent('СнабПро')
  expect(main.getByRole('listitem', { current: 'step' })).toHaveTextContent(
    'Частичное предложение готово',
  )
  expect(main.getByText('9 из 10')).toBeVisible()
  expect(main.getByText('131 786 ₽')).toBeVisible()
  expect(main.getByRole('link', { name: 'Скачать счёт PDF' })).toBeVisible()
  expect(main.getByText('Счёт не оплачен')).toBeVisible()

  await user.click(main.getByRole('button', { name: 'Ожидают 1' }))
  expect(positions().getAllByRole('row')).toHaveLength(2)
  expect(positions().getByRole('cell', { name: '10' })).toBeInTheDocument()
  expect(main.getByText('131 786 ₽')).toBeVisible()
  expect(main.getByRole('link', { name: 'Скачать счёт PDF' })).toBeVisible()

  await user.selectOptions(picker, 'Идёт подбор товаров')
  expect(main.getByRole('button', { name: 'Все 10', pressed: true })).toBeVisible()
  expect(positions().getAllByText('Подобрано')).toHaveLength(4)
  expect(positions().getAllByText('Ожидает подбора')).toHaveLength(6)
  expect(positions().queryByText('Арт. DEMO-009')).not.toBeInTheDocument()
  expect(main.queryByText('Счёт не оплачен')).not.toBeInTheDocument()
  expect(main.getByRole('listitem', { current: 'step' })).toHaveTextContent('Подбор товаров начат')
  expect(main.getByText('4 из 10')).toBeVisible()
  expect(main.getByText('Осталось подобрать 6 позиций')).toBeVisible()
  expect(main.queryByRole('link')).not.toBeInTheDocument()
  expect(main.getByText('40%')).toBeVisible()
  expect(main.getByText('54 734 ₽')).toBeVisible()

  await user.selectOptions(picker, 'Заявка получена')
  expect(main.getByRole('listitem', { current: 'step' })).toHaveTextContent('Заявка получена')
  expect(main.queryByRole('link')).not.toBeInTheDocument()
  expect(main.queryByText('Счёт не оплачен')).not.toBeInTheDocument()
  expect(main.getByText('0 из 10')).toBeVisible()
  expect(main.getByText('Ещё не рассчитана')).toBeVisible()
  expect(main.queryByText(/₽|DEMO-/)).not.toBeInTheDocument()
  expect(positions().getAllByText('Ожидает подбора')).toHaveLength(10)

  await user.click(main.getByRole('button', { name: 'Подобраны 0' }))
  expect(main.getByRole('status')).toHaveTextContent('Подобранных товаров пока нет')
  await user.selectOptions(picker, 'Частичное предложение готово')
  expect(main.getByRole('button', { name: 'Все 10', pressed: true })).toBeVisible()
  expect(positions().getAllByText('Подобрано')).toHaveLength(9)
  expect(positions().getByText('Арт. DEMO-009')).toBeInTheDocument()
  expect(positions().getByText('Ожидает подбора')).toBeInTheDocument()
  expect(main.getByText('Счёт не оплачен')).toBeVisible()
  expect(main.getByRole('link', { name: 'Скачать счёт PDF' })).toBeVisible()
  expect(main.getByText('9 из 10')).toBeVisible()
  expect(main.getByText('131 786 ₽')).toBeVisible()
  expect(request).toHaveBeenCalledTimes(1)
})
