import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App'

test('отображает шапку кабинета и основную область', () => {
  render(<App />)

  const header = within(screen.getByRole('banner'))
  expect(header.getByText('СнабПро')).toBeVisible()
  expect(header.getByText('Кабинет покупателя')).toBeVisible()
  expect(screen.getByRole('main')).toBeInTheDocument()
})
