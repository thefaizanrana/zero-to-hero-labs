import { describe, expect, it } from 'vitest'
import {
  categorySchema,
  documentMetadataSchema,
  organizationSchema,
  transactionSchema,
} from './validation'
import {
  canApproveTransactions,
  canManageFinancialRecords,
  canManageMemberships,
} from './permissions'

describe('organization validation', () => {
  it('accepts a complete organization', () => {
    expect(organizationSchema.safeParse({
      name: 'Northstar Studio',
      businessType: 'Agency',
      country: 'Pakistan',
      currency: 'PKR',
      timezone: 'Asia/Karachi',
    }).success).toBe(true)
  })

  it('rejects an invalid currency', () => {
    expect(organizationSchema.safeParse({
      name: 'Northstar Studio',
      businessType: 'Agency',
      country: 'Pakistan',
      currency: 'PK',
      timezone: 'Asia/Karachi',
    }).success).toBe(false)
  })
})

describe('financial validation', () => {
  it('accepts a string amount without floating-point parsing', () => {
    const result = transactionSchema.safeParse({
      transactionType: 'income',
      description: 'Consulting payment',
      amount: '1250.5000',
      currency: 'PKR',
      transactionDate: '2026-12-26',
    })
    expect(result.success).toBe(true)
  })

  it('rejects zero or negative amount strings', () => {
    expect(transactionSchema.safeParse({
      transactionType: 'expense',
      description: 'Subscription',
      amount: '-20',
      currency: 'USD',
      transactionDate: '2026-12-26',
    }).success).toBe(false)
  })

  it('accepts a valid category', () => {
    expect(categorySchema.safeParse({ name: 'Software', categoryType: 'expense' }).success).toBe(true)
  })
})

describe('document metadata validation', () => {
  it('rejects files above the configured private storage limit', () => {
    expect(documentMetadataSchema.safeParse({
      fileName: 'invoice.pdf',
      fileType: 'application/pdf',
      fileSize: 52_428_801,
      storagePath: 'organization/invoice.pdf',
    }).success).toBe(false)
  })
})

describe('role permission matrix', () => {
  it('allows viewers to read but not modify financial records', () => {
    expect(canManageFinancialRecords('viewer')).toBe(false)
  })

  it('allows only owner or admin to approve transactions', () => {
    expect(canApproveTransactions('owner')).toBe(true)
    expect(canApproveTransactions('admin')).toBe(true)
    expect(canApproveTransactions('member')).toBe(false)
  })

  it('blocks member membership management', () => {
    expect(canManageMemberships('member')).toBe(false)
  })
})
