import { describe, expect, it } from 'vitest'
import { canAccessHousehold, type Membership } from '../server/utils/household-access'
const membership: Membership = { userId: 'alice', householdId: 'family-a', role: 'member' }
describe('household access policy', () => {
  it('allows matching membership', () => expect(canAccessHousehold('alice','family-a',membership)).toBe(true))
  it('denies anonymous access', () => expect(canAccessHousehold(null,'family-a',membership)).toBe(false))
  it('denies another user', () => expect(canAccessHousehold('bob','family-a',membership)).toBe(false))
  it('denies another household', () => expect(canAccessHousehold('alice','family-b',membership)).toBe(false))
  it('denies missing membership', () => expect(canAccessHousehold('alice','family-a',null)).toBe(false))
})
