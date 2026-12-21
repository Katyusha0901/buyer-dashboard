import type { OrderDto } from '../types'

export async function getOrder(signal: AbortSignal): Promise<OrderDto> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/order.json`, { signal })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const order: unknown = await response.json()
  if (
    typeof order !== 'object' ||
    order === null ||
    Array.isArray(order) ||
    !('number' in order) ||
    typeof order.number !== 'string' ||
    !('payer' in order) ||
    typeof order.payer !== 'object' ||
    order.payer === null ||
    Array.isArray(order.payer) ||
    !('items' in order) ||
    !Array.isArray(order.items)
  ) {
    throw new Error('Некорректная структура заявки')
  }

  return order as OrderDto
}
