import Decimal from 'decimal.js'
import type { DocumentRiskSignal, ExtractedDocument } from './types'

function decimal(value: string | null): Decimal | null {
  if (!value) return null
  try {
    return new Decimal(value)
  } catch {
    return null
  }
}

export function validateExtractedDocument(extracted: ExtractedDocument): DocumentRiskSignal[] {
  const signals: DocumentRiskSignal[] = []

  if (!extracted.supplierName) {
    signals.push({ code: 'missing_supplier', severity: 'attention', message: 'Supplier name is missing and requires review.' })
  }
  if (!extracted.invoiceDate) {
    signals.push({ code: 'missing_invoice_date', severity: 'attention', message: 'Invoice date is missing and requires review.' })
  }
  if (!extracted.currency) {
    signals.push({ code: 'missing_currency', severity: 'attention', message: 'Currency is missing and requires review.' })
  }
  if (!extracted.totalAmount) {
    signals.push({ code: 'missing_total', severity: 'attention', message: 'Total amount is missing and requires review.' })
  }

  const subtotal = decimal(extracted.subtotal)
  const tax = decimal(extracted.taxAmount)
  const discount = decimal(extracted.discount)
  const total = decimal(extracted.totalAmount)
  if (subtotal && tax && total) {
    const expected = subtotal.plus(tax).minus(discount ?? 0)
    if (!expected.equals(total)) {
      signals.push({
        code: 'total_reconciliation',
        severity: 'warning',
        message: `Subtotal, tax, and discount reconcile to ${expected.toFixed(4)}, not ${total.toFixed(4)}.`,
      })
    }
  }

  if (extracted.lineItems.length > 0) {
    const lineSum = extracted.lineItems.reduce((sum, item) => {
      const lineTotal = decimal(item.lineTotal)
      return lineTotal ? sum.plus(lineTotal) : sum
    }, new Decimal(0))
    if (subtotal && !lineSum.equals(subtotal)) {
      signals.push({
        code: 'line_item_reconciliation',
        severity: 'warning',
        message: 'Line-item totals do not reconcile with the subtotal.',
      })
    }
  }

  const paid = decimal(extracted.amountPaid)
  if (paid && total && paid.greaterThan(total)) {
    signals.push({
      code: 'paid_exceeds_total',
      severity: 'warning',
      message: 'Amount paid exceeds the document total.',
    })
  }

  return signals
}
