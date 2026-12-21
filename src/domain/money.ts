import type { OrderItem } from './types'

const rub = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** All money is stored in integer kopecks to avoid floating point errors. */
export function formatRub(kopecks: number): string {
  return rub.format(kopecks / 100)
}

export interface Totals {
  pricedKopecks: number
  pricedCount: number
  unpricedCount: number
  totalCount: number
}

export function computeTotals(items: OrderItem[]): Totals {
  let pricedKopecks = 0
  let pricedCount = 0
  for (const item of items) {
    if (item.offer) {
      pricedKopecks += item.offer.lineTotalKopecks
      pricedCount += 1
    }
  }
  return {
    pricedKopecks,
    pricedCount,
    unpricedCount: items.length - pricedCount,
    totalCount: items.length,
  }
}

/** Russian plural: 1 позиция, 2 позиции, 5 позиций. */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export const positions = (n: number) => `${n} ${plural(n, 'позиция', 'позиции', 'позиций')}`
