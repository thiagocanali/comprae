import { describe, expect, it } from 'vitest'
import { resolveAuthOrigin } from '../server/utils/auth-origin'
describe('authentication origin', () => {
  it('accepts official domain', () => expect(resolveAuthOrigin('https://compraae.vercel.app/')).toBe('https://compraae.vercel.app'))
  it('accepts local development', () => expect(resolveAuthOrigin('http://localhost:3000')).toBe('http://localhost:3000'))
  it.each([undefined,'http://compraae.vercel.app','https://user:pass@compraae.vercel.app','https://compraae.vercel.app/path','https://compraae.vercel.app/?x=1'])('rejects invalid origin %s', value => expect(() => resolveAuthOrigin(value)).toThrow())
})
