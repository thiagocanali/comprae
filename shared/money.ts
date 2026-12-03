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
export function parseAmountInCents(value: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value.trim())
  if (!match) return null
  const cents = Number(match[1] + (match[2] ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(cents) ? cents : null
}

export function formatBudgetInput(cents: number): string {
  const digits = String(cents).padStart(3, '0')
  return digits.slice(0, -2) + '.' + digits.slice(-2)
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(cents: number): string {
  const [whole, fraction] = formatBudgetInput(Math.abs(cents)).split('.') as [string, string]
  const amount = cents < 0 ? -Number(whole) : Number(whole)
  return currency.formatToParts(amount)
    .map(part => part.type === 'fraction' ? fraction : part.value)
    .join('')
}
