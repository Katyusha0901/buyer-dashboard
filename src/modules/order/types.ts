export type ProcessingStage = 'received' | 'matching' | 'partial' | 'complete'
export type PaymentStatus = 'unpaid'

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

interface RequestedItem {
  id: number
  clientName: string
  quantity: number
  unit: string
}

interface MatchedItem extends RequestedItem {
  status: 'matched'
  supplierName: string
  supplierSku: string
  unitPriceKopecks: number
  lineTotalKopecks: number
  shippingEta: string | null
}

interface PendingItem extends RequestedItem {
  status: 'pending'
  supplierName: null
  supplierSku: null
  unitPriceKopecks: null
  lineTotalKopecks: null
  shippingEta: null
}

export type OrderItemData = MatchedItem | PendingItem

export interface OrderDto {
  number: string
  currency: 'RUB'
  payer: Payer
  items: readonly OrderItemData[]
  invoice: Invoice
  paymentStatus: PaymentStatus
  processedCount: number
  totalCount: number
  totalKopecks: number
  processingNote: string
}

export interface Order {
  number: string
  payer: Payer
  items: readonly OrderItemData[]
  stage: ProcessingStage
  paymentStatus: PaymentStatus | null
  invoice: Invoice | null
}

export interface OrderSummaryData {
  totalCount: number
  matchedCount: number
  pendingCount: number
  matchedPercentage: number
  totalKopecks: number | null
}
