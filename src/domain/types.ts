/** Raw shape of order.json as exported by the accounting system (учётная система). */
export interface RawOrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: 'matched' | 'pending'
}

export interface RawOrder {
  number: string
  paymentStatus: 'unpaid' | 'paid'
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    isFictional: boolean
    note: string
  }
  invoice: {
    number: string
    filename: string
    url: string
    isTraining: boolean
    note: string
  }
  items: RawOrderItem[]
  processingNote: string
}

/**
 * Processing of the request (заявка) and payment are two independent axes.
 * A buyer can pay before the last item is matched, and goods can be assembled
 * while one position is still being sourced.
 */
export type ProcessingStage = 'received' | 'matching' | 'offer' | 'assembling' | 'shipped'

export type PaymentStatus = 'not_issued' | 'unpaid' | 'checking' | 'paid'

/** Item status as the buyer sees it. */
export type ItemState =
  | { kind: 'matched' }
  | { kind: 'pending' }
  | { kind: 'clarification'; question: string; options: string[] }
  /** Buyer answered the manager's question; sourcing continues. */
  | { kind: 'answered'; question: string; answer: string }

export interface OrderItem {
  id: number
  clientName: string
  quantity: number
  unit: string
  state: ItemState
  /** Present only when state is matched. */
  offer: {
    supplierName: string
    supplierSku: string
    unitPriceKopecks: number
    lineTotalKopecks: number
    shippingEta: string | null
  } | null
}

export interface BuyerAction {
  title: string
  text: string
  /** Optional: what the primary button should do. */
  cta?: 'download-invoice' | 'reply-manager'
}

export interface OrderView {
  number: string
  stage: ProcessingStage
  payment: PaymentStatus
  headline: string
  description: string
  /** null → от покупателя сейчас ничего не требуется */
  action: BuyerAction | null
  invoiceAvailable: boolean
  items: OrderItem[]
  payer: RawOrder['payer']
  invoice: RawOrder['invoice']
  updatedAt: string
}
