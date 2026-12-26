import type { BusinessDocument, DocumentRiskSignal, ExtractedDocument } from './types'

export async function hashFile(file: File): Promise<string> {
  const bytes = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function detectPotentialDuplicates(
  extracted: ExtractedDocument | null,
  fileHash: string,
  existingDocuments: BusinessDocument[],
): DocumentRiskSignal[] {
  const signals: DocumentRiskSignal[] = []

  if (existingDocuments.some((document) => document.fileHash === fileHash)) {
    signals.push({
      code: 'duplicate_file',
      severity: 'attention',
      message: 'This exact file may already exist in this workspace.',
    })
  }

  if (extracted?.invoiceNumber) {
    const reused = existingDocuments.some((document) =>
      document.extracted?.invoiceNumber === extracted.invoiceNumber &&
      document.extracted?.supplierName === extracted.supplierName,
    )
    if (reused) {
      signals.push({
        code: 'reuse_invoice_number',
        severity: 'attention',
        message: 'This invoice number and supplier combination may already be recorded.',
      })
    }
  }

  return signals
}
