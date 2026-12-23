import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from './lock'

describe('local lock', () => {
  it('stores a hash that matches only the same password', async () => {
    const locked = await hashPassword('页边')
    expect(locked.hash).toHaveLength(64)
    expect(locked.salt).not.toContain('页边')
    expect(locked.hash).not.toContain('页边')
    expect(await verifyPassword('页边', locked.salt, locked.hash)).toBe(true)
    expect(await verifyPassword('别的', locked.salt, locked.hash)).toBe(false)
  })
})
