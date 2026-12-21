import { describe, expect, test } from 'vitest'
import order from '../../../../public/data/order.json'
import { calculateOrderSummary, type OrderDto } from '../../order'
import { createOrderScenario } from './createOrderScenario'

describe('createOrderScenario', () => {
  test('восстанавливает исходное предложение после смены сценариев', () => {
    const source = structuredClone(order) as OrderDto
    const partial = createOrderScenario(source, 'partial')
    expect(partial).toEqual({
      number: order.number,
      stage: 'partial',
      payer: order.payer,
      items: order.items,
      invoice: order.invoice,
      paymentStatus: 'unpaid',
    })
    expect(calculateOrderSummary(partial.items)).toEqual({
      totalCount: 10,
      matchedCount: 9,
      pendingCount: 1,
      matchedPercentage: 90,
      totalKopecks: 13_178_600,
    })

    const received = createOrderScenario(source, 'received')
    expect(calculateOrderSummary(received.items)).toEqual({
      totalCount: 10,
      matchedCount: 0,
      pendingCount: 10,
      matchedPercentage: 0,
      totalKopecks: null,
    })

    const matching = createOrderScenario(source, 'matching')
    expect(calculateOrderSummary(matching.items)).toEqual({
      totalCount: 10,
      matchedCount: 4,
      pendingCount: 6,
      matchedPercentage: 40,
      totalKopecks: 5_473_400,
    })

    expect(createOrderScenario(source, 'partial')).toEqual(partial)
    expect(source).toEqual(order)
  })

  test.each([
    { scenario: 'received', visible: 0 },
    { scenario: 'matching', visible: 4 },
  ] as const)(
    'сохраняет запросы и очищает скрытые предложения в $scenario',
    ({ scenario, visible }) => {
      const snapshot = createOrderScenario(structuredClone(order) as OrderDto, scenario)
      expect(snapshot).toMatchObject({
        number: order.number,
        payer: order.payer,
        stage: scenario,
        invoice: null,
        paymentStatus: null,
      })
      expect(snapshot.items).toHaveLength(order.items.length)
      expect(snapshot.items.slice(0, visible)).toEqual(order.items.slice(0, visible))
      order.items.forEach(({ id, clientName, quantity, unit }, index) => {
        if (index < visible) return
        expect(snapshot.items[index]).toEqual({
          id,
          clientName,
          quantity,
          unit,
          status: 'pending',
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
        })
      })
    },
  )

  test('для семи строк сохраняет только первые две и считает фактическую долю', () => {
    const source = structuredClone(order) as OrderDto
    const snapshot = createOrderScenario({ ...source, items: source.items.slice(0, 7) }, 'matching')

    expect(snapshot.items.slice(0, 2)).toEqual(order.items.slice(0, 2))
    expect(calculateOrderSummary(snapshot.items)).toMatchObject({
      matchedCount: 2,
      matchedPercentage: 29,
    })
  })

  test('не заменяет ожидающую строку в начале списка следующим предложением', () => {
    const source = structuredClone(order) as OrderDto
    const items = [...source.items.slice(-1), ...source.items.slice(0, 6)]
    const snapshot = createOrderScenario({ ...source, items }, 'matching')

    expect(snapshot.items[0]).toEqual(order.items.at(-1))
    expect(snapshot.items.filter((item) => item.status === 'matched')).toEqual([order.items[0]])
  })
})
