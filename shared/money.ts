/** Monetary amounts are integer cents. Quantities here are positive whole units. */
export interface CartItem {
  id: string
  name: string
  unitPriceCents: number
  quantity: number
  selected: boolean
}
export function totalInCents(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => {
    if (!Number.isSafeInteger(item.unitPriceCents) || item.unitPriceCents < 0 || !Number.isSafeInteger(item.quantity) || item.quantity < 1)
      throw new RangeError('Invalid item price or quantity')
    const product = item.unitPriceCents * item.quantity
    if (!Number.isSafeInteger(product)) throw new RangeError('Item subtotal exceeds safe integer range')
    const next = sum + product
    if (!Number.isSafeInteger(next)) throw new RangeError('Cart total exceeds safe integer range')
    return next
  }, 0)
}
export function formatBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100)
}
