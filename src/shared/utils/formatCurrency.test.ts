import { describe, expect, test } from 'vitest'
import { formatCurrency } from './formatCurrency'

describe('formatCurrency', () => {
  test.each([
    [13_178_600, '131\u00a0786\u00a0₽'],
    [90_550, '905,50\u00a0₽'],
    [1, '0,01\u00a0₽'],
    [0, '0\u00a0₽'],
    [null, '—'],
  ])('форматирует значение %s как %s', (kopecks, expected) => {
    expect(formatCurrency(kopecks)).toBe(expected)
  })
})
