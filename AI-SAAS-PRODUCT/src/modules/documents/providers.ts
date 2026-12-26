import type { ExtractedDocument, ExtractionConfidence } from './types'
import { extractedDocumentSchema } from './schemas'

export interface OcrProvider {
  readonly providerName: 'mock'
  extractText(file: File): Promise<{ text: string; pageCount: number }>
}

export interface ExtractionProvider {
  readonly providerName: 'mock'
  extract(file: File, text: string): Promise<{
    extracted: ExtractedDocument
    confidence: ExtractionConfidence
  }>
}

export const mockOcrProvider: OcrProvider = {
  providerName: 'mock',
  async extractText(file) {
    await new Promise((resolve) => globalThis.setTimeout(resolve, 600))
    return {
      text: `Development-only text placeholder for ${file.name}`,
      pageCount: 1,
    }
  },
}

export const mockExtractionProvider: ExtractionProvider = {
  providerName: 'mock',
  async extract(file) {
    await new Promise((resolve) => globalThis.setTimeout(resolve, 650))
    const extracted: ExtractedDocument = {
      documentType: 'other',
      documentNumber: null,
      invoiceNumber: null,
      invoiceDate: null,
      dueDate: null,
      supplierName: null,
      customerName: null,
      supplierAddress: null,
      customerAddress: null,
      taxIdentificationNumber: null,
      subtotal: null,
      taxAmount: null,
      discount: null,
      totalAmount: null,
      currency: null,
      paymentStatus: 'unknown',
      paymentMethod: null,
      amountPaid: null,
      outstandingBalance: null,
      lineItems: [],
      bankDetails: null,
      referenceNumbers: [],
      purchaseOrderNumber: null,
      notes: `MOCK EXTRACTION ONLY — no real AI provider processed ${file.name}.`,
    }

    const parsed = extractedDocumentSchema.parse(extracted)
    return {
      extracted: parsed,
      confidence: Object.fromEntries(Object.keys(parsed).map((key) => [key, null])),
    }
  },
}
