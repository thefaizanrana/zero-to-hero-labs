import { z } from 'zod'

export const documentCategorySchema = z.enum([
  'supplier_invoice',
  'customer_invoice',
  'receipt',
  'utility_bill',
  'bank_statement',
  'purchase_order',
  'expense',
  'other',
])

export const documentStatusSchema = z.enum([
  'uploaded',
  'queued',
  'processing',
  'needs_review',
  'approved',
  'rejected',
  'failed',
  'archived',
])

const nullableDecimal = z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d{1,4})?$/).nullable()
const nullableDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()

export const documentLineItemSchema = z.object({
  description: z.string().trim().min(1).max(500),
  quantity: nullableDecimal,
  unitPrice: nullableDecimal,
  taxRate: nullableDecimal,
  lineTotal: nullableDecimal,
})

export const extractedDocumentSchema = z.object({
  documentType: documentCategorySchema,
  documentNumber: z.string().trim().max(100).nullable(),
  invoiceNumber: z.string().trim().max(100).nullable(),
  invoiceDate: nullableDate,
  dueDate: nullableDate,
  supplierName: z.string().trim().max(200).nullable(),
  customerName: z.string().trim().max(200).nullable(),
  supplierAddress: z.string().trim().max(500).nullable(),
  customerAddress: z.string().trim().max(500).nullable(),
  taxIdentificationNumber: z.string().trim().max(100).nullable(),
  subtotal: nullableDecimal,
  taxAmount: nullableDecimal,
  discount: nullableDecimal,
  totalAmount: nullableDecimal,
  currency: z.string().trim().length(3).regex(/^[A-Z]{3}$/).nullable(),
  paymentStatus: z.enum(['paid', 'partial', 'unpaid', 'unknown']).nullable(),
  paymentMethod: z.string().trim().max(100).nullable(),
  amountPaid: nullableDecimal,
  outstandingBalance: nullableDecimal,
  lineItems: z.array(documentLineItemSchema).max(500),
  bankDetails: z.string().trim().max(1000).nullable(),
  referenceNumbers: z.array(z.string().trim().max(100)).max(100),
  purchaseOrderNumber: z.string().trim().max(100).nullable(),
  notes: z.string().trim().max(2000).nullable(),
})
