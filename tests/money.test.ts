import { describe, expect, it } from 'vitest'
import { formatBRL, formatBudgetInput, parseAmountInCents, totalInCents } from '../shared/money'
describe('money totals', () => {
  it('adds cents without floating-point drift', () => {
    expect(totalInCents([{ id: '1', name: 'A', unitPriceCents: 799, quantity: 3, selected: true }])).toBe(2397)
  })
  it('rejects invalid quantities', () => {
    expect(() => totalInCents([{ id: '1', name: 'A', unitPriceCents: 100, quantity: -2, selected: true }])).toThrow(RangeError)
    expect(() => totalInCents([{ id: '1', name: 'A', unitPriceCents: 100, quantity: Number.MAX_SAFE_INTEGER + 1, selected: true }])).toThrow(RangeError)
  })
  it('rejects unsafe totals', () => {
    expect(() => totalInCents([{ id: '1', name: 'A', unitPriceCents: Number.MAX_SAFE_INTEGER, quantity: 2, selected: true }])).toThrow(RangeError)
  })
  it('rejects unsafe subtotal before adding to the cart', () => {
    expect(() => totalInCents([{ id: '1', name: 'A', unitPriceCents: Number.MAX_SAFE_INTEGER, quantity: 2, selected: true }])).toThrow('Item subtotal exceeds safe integer range')
  })
  it('rejects totals that overflow across individually safe items', () => {
    expect(() => totalInCents([
      { id: '1', name: 'A', unitPriceCents: Number.MAX_SAFE_INTEGER, quantity: 1, selected: true },
      { id: '2', name: 'B', unitPriceCents: 1, quantity: 1, selected: true }
    ])).toThrow('Cart total exceeds safe integer range')
  })
})

describe('decimal currency boundaries', () => {
  it('parses exact cents and rejects invalid or unsafe amounts', () => {
    expect(parseAmountInCents('24,90')).toBe(2490)
    expect(parseAmountInCents('90071992547409.91')).toBe(Number.MAX_SAFE_INTEGER)
    for (const value of ['90071992547409.92', '1e3', '-1', '1.999', '']) {
      expect(parseAmountInCents(value)).toBeNull()
    }
  })
  it('formats the maximum safe amount and negative cent without rounding away cents', () => {
    expect(formatBudgetInput(Number.MAX_SAFE_INTEGER)).toBe('90071992547409.91')
    expect(formatBRL(Number.MAX_SAFE_INTEGER)).toContain('90.071.992.547.409,91')
    expect(formatBRL(-1)).toMatch(/^-R\$\s0,01$/)
  })
})
