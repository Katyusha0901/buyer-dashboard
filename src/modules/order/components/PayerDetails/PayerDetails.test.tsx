import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { payer } from '../../../../../public/data/order.json'
import { OrderHeader } from '../OrderHeader/OrderHeader'

test('до загрузки реквизитов оставляет в шапке только бренд', () => {
  render(<OrderHeader payer={null} />)

  const header = within(screen.getByRole('banner'))
  expect(header.getByText('СнабПро')).toBeVisible()
  expect(header.queryByRole('button')).not.toBeInTheDocument()
})

test('из шапки открываются реквизиты плательщика с учебным предупреждением', async () => {
  const user = userEvent.setup()
  render(<OrderHeader payer={payer} />)

  // В jsdom нет нативных методов диалога. Фокус и модальность проверяем в браузере.
  const dialog = screen.getByRole('dialog', { hidden: true })
  Object.assign(dialog, {
    showModal: () => dialog.setAttribute('open', ''),
    close: () => dialog.removeAttribute('open'),
  })
  expect(dialog).not.toHaveAttribute('open')
  await user.click(
    screen.getByRole('button', { name: 'Реквизиты плательщика, ООО Учебный покупатель' }),
  )

  const details = within(screen.getByRole('dialog', { name: 'Реквизиты плательщика' }))
  for (const value of [
    payer.name,
    '0000000000',
    '000000000',
    payer.address,
    payer.email,
    payer.note,
  ]) {
    expect(details.getByText(value)).toBeVisible()
  }
  await user.click(details.getByRole('button', { name: 'Закрыть' }))
  expect(dialog).not.toHaveAttribute('open')
})
