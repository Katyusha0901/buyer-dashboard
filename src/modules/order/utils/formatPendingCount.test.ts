import { expect, test } from 'vitest'
import { formatPendingCount } from './formatPendingCount'

test.each([
  [1, '1\u00a0позицию'],
  [2, '2\u00a0позиции'],
  [6, '6\u00a0позиций'],
  [11, '11\u00a0позиций'],
  [21, '21\u00a0позицию'],
])(
  'склоняет слово «позиция» и связывает его с числом %i неразрывным пробелом',
  (count, expected) => {
    expect(formatPendingCount(count)).toBe(expected)
  },
)
