import { describe, expect, it } from 'vitest'
import { computeTotals, formatRub, positions } from './money'
import { DEFAULT_SCENARIO, SCENARIOS, applyAnswers, getScenario, rawOrder } from './scenarios'

describe('order data integrity', () => {
  it('line totals equal quantity × unit price', () => {
    for (const item of rawOrder.items) {
      if (item.status !== 'matched') continue
      expect(item.lineTotalKopecks).toBe(item.quantity * item.unitPriceKopecks!)
    }
  })

  it('total of priced items is 131 786,00 ₽ and matches order.totalKopecks', () => {
    const view = getScenario(DEFAULT_SCENARIO).build()
    const totals = computeTotals(view.items)
    expect(totals.pricedKopecks).toBe(13_178_600)
    expect(totals.pricedKopecks).toBe(rawOrder.totalKopecks)
    expect(totals.pricedCount).toBe(rawOrder.processedCount)
    expect(totals.totalCount).toBe(rawOrder.totalCount)
  })

  it('pending item has no price and is never counted as zero', () => {
    const view = getScenario(DEFAULT_SCENARIO).build()
    const pending = view.items.filter((i) => i.state.kind !== 'matched')
    expect(pending).toHaveLength(1)
    expect(pending[0].offer).toBeNull()
  })
})

describe('scenarios', () => {
  it('never invent prices: every offer comes from order.json', () => {
    for (const s of SCENARIOS) {
      for (const item of s.build().items) {
        if (!item.offer) continue
        const raw = rawOrder.items.find((r) => r.id === item.id)!
        expect(item.offer.lineTotalKopecks).toBe(raw.lineTotalKopecks)
      }
    }
  })

  it('invoice is downloadable only once it has been issued', () => {
    expect(getScenario('received').build().invoiceAvailable).toBe(false)
    expect(getScenario('offer').build().invoiceAvailable).toBe(true)
  })

  it('falls back to the default scenario for unknown ids', () => {
    expect(getScenario('nope').id).toBe(DEFAULT_SCENARIO)
    expect(getScenario(null).id).toBe(DEFAULT_SCENARIO)
  })
})

describe('answering a manager question', () => {
  it('moves the item to "answered" and replaces the buyer action', () => {
    const before = getScenario('clarification').build()
    expect(before.action?.cta).toBe('reply-manager')
    const after = applyAnswers(before, { 10: 'Без уплотнительных колец' })
    const item = after.items.find((i) => i.id === 10)!
    expect(item.state).toMatchObject({ kind: 'answered', answer: 'Без уплотнительных колец' })
    expect(item.offer).toBeNull()
    expect(after.action?.cta).toBe('download-invoice')
    expect(computeTotals(after.items).pricedKopecks).toBe(13_178_600)
  })

  it('is a no-op without answers', () => {
    const view = getScenario('clarification').build()
    expect(applyAnswers(view, {})).toBe(view)
  })
})

describe('formatting', () => {
  it('formats kopecks as rubles', () => {
    expect(formatRub(13_178_600).replace(/\s/g, ' ')).toBe('131 786,00 ₽')
  })

  it('pluralises positions', () => {
    expect(positions(1)).toBe('1 позиция')
    expect(positions(3)).toBe('3 позиции')
    expect(positions(9)).toBe('9 позиций')
    expect(positions(11)).toBe('11 позиций')
  })
})
