import { describe, expect, it } from 'vitest'
import { totalInCents } from '../shared/money'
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
