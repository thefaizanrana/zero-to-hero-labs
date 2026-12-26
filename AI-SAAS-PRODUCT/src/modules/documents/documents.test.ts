import { describe, expect, it } from 'vitest'
import { extractedDocumentSchema } from './schemas'
import { validateExtractedDocument } from './validation'
import { detectPotentialDuplicates } from './duplicate'
import { mockExtractionProvider } from './providers'
import { validateDocumentFile } from './document.service'
import { canTransitionDocumentStatus } from './status'
import type { BusinessDocument, ExtractedDocument } from './types'

function syntheticExtracted(overrides: Partial<ExtractedDocument> = {}): ExtractedDocument {
  return {
    documentType: 'supplier_invoice',
    documentNumber: 'INV-100',
    invoiceNumber: 'INV-100',
    invoiceDate: '2026-12-20',
    dueDate: '2027-01-20',
    supplierName: 'Synthetic Supplier',
    customerName: 'Synthetic Customer',
    supplierAddress: null,
    customerAddress: null,
    taxIdentificationNumber: null,
    subtotal: '100.0000',
    taxAmount: '16.0000',
    discount: '0.0000',
    totalAmount: '116.0000',
    currency: 'USD',
    paymentStatus: 'unpaid',
    paymentMethod: null,
    amountPaid: '0.0000',
    outstandingBalance: '116.0000',
    lineItems: [
      { description: 'Synthetic service', quantity: '1', unitPrice: '100.0000', taxRate: '16.0000', lineTotal: '100.0000' },
    ],
    bankDetails: null,
    referenceNumbers: [],
    purchaseOrderNumber: null,
    notes: null,
    ...overrides,
  }
}

describe('document extraction schema', () => {
  it('accepts a synthetic extraction', () => {
    expect(extractedDocumentSchema.safeParse(syntheticExtracted()).success).toBe(true)
  })

  it('rejects invalid AI negative amounts', () => {
    expect(extractedDocumentSchema.safeParse(syntheticExtracted({ totalAmount: '-116.0000' })).success).toBe(false)
  })

  it('rejects unsupported currency length', () => {
    expect(extractedDocumentSchema.safeParse(syntheticExtracted({ currency: 'US' })).success).toBe(false)
  })
})

describe('deterministic financial validation', () => {
  it('accepts a reconciled synthetic invoice', () => {
    expect(validateExtractedDocument(syntheticExtracted())).toEqual([])
  })

  it('flags a conflicting tax total', () => {
    const signals = validateExtractedDocument(syntheticExtracted({ totalAmount: '120.0000' }))
    expect(signals.some((signal) => signal.code === 'total_reconciliation')).toBe(true)
  })

  it('flags missing mandatory fields', () => {
    const signals = validateExtractedDocument(syntheticExtracted({ supplierName: null, invoiceDate: null }))
    expect(signals.some((signal) => signal.code === 'missing_supplier')).toBe(true)
    expect(signals.some((signal) => signal.code === 'missing_invoice_date')).toBe(true)
  })

  it('flags amount paid above total', () => {
    const signals = validateExtractedDocument(syntheticExtracted({ amountPaid: '200.0000' }))
    expect(signals.some((signal) => signal.code === 'paid_exceeds_total')).toBe(true)
  })
})

describe('duplicate detection', () => {
  it('detects exact file hashes', () => {
    const existing: BusinessDocument[] = [{
      id: 'existing',
      fileName: 'existing.pdf',
      fileType: 'application/pdf',
      fileSize: 1,
      category: 'supplier_invoice',
      status: 'approved',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
      fileHash: 'same-hash',
      extracted: null,
      confidence: {},
      riskSignals: [],
      history: [],
      isDemo: true,
    }]
    expect(detectPotentialDuplicates(syntheticExtracted(), 'same-hash', existing)[0]?.code).toBe('duplicate_file')
  })

  it('detects reused invoice number and supplier', () => {
    const extracted = syntheticExtracted()
    const existing: BusinessDocument[] = [{
      id: 'existing',
      fileName: 'existing.pdf',
      fileType: 'application/pdf',
      fileSize: 1,
      category: 'supplier_invoice',
      status: 'needs_review',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
      fileHash: 'other-hash',
      extracted,
      confidence: {},
      riskSignals: [],
      history: [],
      isDemo: true,
    }]
    expect(detectPotentialDuplicates(extracted, 'new-hash', existing)[0]?.code).toBe('reuse_invoice_number')
  })
})

describe('mock extraction provider', () => {
  it('returns a clearly labeled development-only extraction', async () => {
    const file = new File(['test'], 'synthetic.pdf', { type: 'application/pdf' })
    const result = await mockExtractionProvider.extract(file, 'synthetic text')
    expect(mockExtractionProvider.providerName).toBe('mock')
    expect(result.extracted.notes).toContain('MOCK EXTRACTION ONLY')
  })
})

describe('document upload validation', () => {
  it('accepts a synthetic PDF with matching signature', async () => {
    const file = new File(['%PDF-1.7 synthetic'], 'synthetic-invoice.pdf', { type: 'application/pdf' })
    const result = await validateDocumentFile(file)
    expect(result.ok).toBe(true)
  })

  it('rejects an executable disguised with PDF text', async () => {
    const file = new File(['#!/bin/exe'], 'invoice.pdf', { type: 'application/pdf' })
    const result = await validateDocumentFile(file)
    expect(result.ok).toBe(false)
  })
})

describe('document status transitions', () => {
  it('allows uploaded to queued', () => {
    expect(canTransitionDocumentStatus('uploaded', 'queued')).toBe(true)
  })

  it('blocks processing to approved without review', () => {
    expect(canTransitionDocumentStatus('processing', 'approved')).toBe(false)
  })

  it('allows approved documents to be archived only', () => {
    expect(canTransitionDocumentStatus('approved', 'archived')).toBe(true)
    expect(canTransitionDocumentStatus('approved', 'needs_review')).toBe(false)
  })
})
