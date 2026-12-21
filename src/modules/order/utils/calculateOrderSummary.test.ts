import { describe, expect, test } from 'vitest'
import order from '../../../../public/data/order.json'
import type { OrderItemData } from '../types'
import { calculateOrderSummary } from './calculateOrderSummary'

const pending: OrderItemData = {
  id: 1,
  clientName: 'Тройник',
  quantity: 4,
  unit: 'шт.',
  status: 'pending',
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
}

const matched: OrderItemData = {
  id: 2,
  clientName: 'Муфта',
  quantity: 2,
  unit: 'шт.',
  status: 'matched',
  supplierName: 'Муфта DN110',
  supplierSku: 'M-110',
  unitPriceKopecks: 10_025,
  lineTotalKopecks: 20_050,
  shippingEta: null,
}

describe('calculateOrderSummary', () => {
  test('считает стоимость девяти подобранных позиций учебной заявки', () => {
    expect(calculateOrderSummary(order.items as OrderItemData[])).toEqual({
      totalCount: 10,
      matchedCount: 9,
      pendingCount: 1,
      matchedPercentage: 90,
      totalKopecks: 13_178_600,
    })
  })

  test('возвращает нулевые счётчики и неизвестную сумму для пустого списка', () => {
    expect(calculateOrderSummary([])).toEqual({
      totalCount: 0,
      matchedCount: 0,
      pendingCount: 0,
      matchedPercentage: 0,
      totalKopecks: null,
    })
  })

  test('оставляет сумму неизвестной, пока все позиции ожидают подбора', () => {
    expect(calculateOrderSummary([pending, { ...pending, id: 3 }])).toEqual({
      totalCount: 2,
      matchedCount: 0,
      pendingCount: 2,
      matchedPercentage: 0,
      totalKopecks: null,
    })
  })

  test('округляет долю 2 из 3 и учитывает строки без срока отгрузки', () => {
    const items = [matched, pending, { ...matched, id: 3, quantity: 1, lineTotalKopecks: 10_025 }]

    expect(calculateOrderSummary(items)).toEqual({
      totalCount: 3,
      matchedCount: 2,
      pendingCount: 1,
      matchedPercentage: 67,
      totalKopecks: 30_075,
    })
  })

  test('сохраняет нулевую стоимость подобранной позиции', () => {
    const freeItem = { ...matched, unitPriceKopecks: 0, lineTotalKopecks: 0 }

    expect(calculateOrderSummary([freeItem])).toEqual({
      totalCount: 1,
      matchedCount: 1,
      pendingCount: 0,
      matchedPercentage: 100,
      totalKopecks: 0,
    })
  })

  test('повторяет расчёт без изменения позиций и их порядка', () => {
    const items = [matched, pending]
    const original = structuredClone(items)
    const summary = calculateOrderSummary(items)

    expect(calculateOrderSummary(items)).toEqual(summary)
    expect(items).toEqual(original)
  })
})
