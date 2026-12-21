import type { Order, OrderDto, OrderItemData } from '../../order'
import type { ScenarioId } from '../types'

function toPending({ id, clientName, quantity, unit }: OrderItemData): OrderItemData {
  return {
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
  }
}

export function createOrderScenario(source: OrderDto, scenario: ScenarioId): Order {
  const { number, payer, items, invoice, paymentStatus } = source
  if (scenario === 'partial') {
    return { number, payer, items, stage: scenario, invoice, paymentStatus }
  }

  const visibleCount = scenario === 'matching' ? Math.floor(items.length * 0.4) : 0
  return {
    number,
    payer,
    stage: scenario,
    items: items.map((item, index) => (index < visibleCount ? item : toPending(item))),
    invoice: null,
    paymentStatus: null,
  }
}
