export type Membership = { householdId: string; userId: string; role: 'owner' | 'member' }

/** Pure policy helper. Callers must obtain identity from a verified server session
 * and membership from the database, never from request payloads. */
export function canAccessHousehold(userId: string | null, householdId: string, membership: Membership | null): boolean {
  return Boolean(userId && householdId && membership && membership.userId === userId && membership.householdId === householdId)
}
