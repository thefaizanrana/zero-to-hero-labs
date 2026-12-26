import { describe, expect, it } from 'vitest'
import { customerSchema, supplierSchema } from './schemas'

describe('customer and supplier validation', () => {
  it('accepts a minimal synthetic customer', () => {
    expect(customerSchema.safeParse({ name: 'Synthetic Customer' }).success).toBe(true)
  })

  it('rejects an invalid customer email', () => {
    expect(customerSchema.safeParse({ name: 'Synthetic Customer', email: 'not-an-email' }).success).toBe(false)
  })

  it('accepts a minimal synthetic supplier', () => {
    expect(supplierSchema.safeParse({ name: 'Synthetic Supplier' }).success).toBe(true)
  })
})
