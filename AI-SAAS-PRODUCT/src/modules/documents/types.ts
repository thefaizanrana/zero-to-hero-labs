export type DocumentCategory =
  | 'supplier_invoice'
  | 'customer_invoice'
  | 'receipt'
  | 'utility_bill'
  | 'bank_statement'
  | 'purchase_order'
  | 'expense'
  | 'other'

export type DocumentStatus =
  | 'uploaded'
  | 'queued'
  | 'processing'
  | 'needs_review'
  | 'approved'
  | 'rejected'
  | 'failed'
  | 'archived'

export type DocumentLineItem = {
  description: string
  quantity: string | null
  unitPrice: string | null
  taxRate: string | null
  lineTotal: string | null
}

export type ExtractedDocument = {
  documentType: DocumentCategory
  documentNumber: string | null
  invoiceNumber: string | null
  invoiceDate: string | null
  dueDate: string | null
  supplierName: string | null
  customerName: string | null
  supplierAddress: string | null
  customerAddress: string | null
  taxIdentificationNumber: string | null
  subtotal: string | null
  taxAmount: string | null
  discount: string | null
  totalAmount: string | null
  currency: string | null
  paymentStatus: 'paid' | 'partial' | 'unpaid' | 'unknown' | null
  paymentMethod: string | null
  amountPaid: string | null
  outstandingBalance: string | null
  lineItems: DocumentLineItem[]
  bankDetails: string | null
  referenceNumbers: string[]
  purchaseOrderNumber: string | null
  notes: string | null
}

export type ExtractionConfidence = Record<string, number | null>

export type DocumentRiskSignal = {
  code: string
  severity: 'info' | 'warning' | 'attention'
  message: string
}

export type ProcessingHistoryEntry = {
  status: DocumentStatus
  detail: string
  createdAt: string
}

export type BusinessDocument = {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  category: DocumentCategory
  status: DocumentStatus
  createdAt: string
  updatedAt: string
  fileHash: string
  extracted: ExtractedDocument | null
  confidence: ExtractionConfidence
  riskSignals: DocumentRiskSignal[]
  history: ProcessingHistoryEntry[]
  previewUrl?: string
  isDemo: boolean
}
