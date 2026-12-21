import type { OrderItemData, OrderSummaryData } from '../types'

export function calculateOrderSummary(items: readonly OrderItemData[]): OrderSummaryData {
  const totalCount = items.length
  let matchedCount = 0
  let totalKopecks = 0

  for (const item of items) {
    if (item.status === 'matched') {
      matchedCount += 1
      totalKopecks += item.lineTotalKopecks
    }
  }

  return {
    totalCount,
    matchedCount,
    pendingCount: totalCount - matchedCount,
    matchedPercentage: totalCount === 0 ? 0 : Math.round((matchedCount * 100) / totalCount),
    totalKopecks: matchedCount === 0 ? null : totalKopecks,
  }
}
