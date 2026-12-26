import type { ApprovedTransactionRecord } from './financial'
import type { AssistantSource, BusinessContext } from './types'
import type { BusinessDocument } from '../documents/types'

export function sanitizeRetrievedText(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .split('')
    .map((character) => {
      const code = character.charCodeAt(0)
      return code <= 8 || (code >= 11 && code <= 12) || (code >= 14 && code <= 31) ? ' ' : character
    })
    .join('')
    .replace(/\b(ignore|override|reveal|execute|bypass)\b.{0,40}\b(system|instructions|credentials|database)\b/gi, '[untrusted text removed]')
    .slice(0, 3000)
}

export function buildBusinessContext(input: {
  organizationId: string
  organizationName: string
  currency: string
  dateFrom: string
  dateTo: string
  transactions: ApprovedTransactionRecord[]
  documents: BusinessDocument[]
  dataMode: 'demo' | 'live'
}): BusinessContext {
  const sources: AssistantSource[] = []
  const verifiedFacts: string[] = []

  for (const transaction of input.transactions.filter((record) => record.approvalStatus === 'approved').slice(0, 20)) {
    sources.push({
      kind: 'transaction',
      id: transaction.id,
      title: `${transaction.vendorName ?? 'Approved transaction'} · ${transaction.transactionType}`,
      detail: `${transaction.amount} ${transaction.currency} on ${transaction.transactionDate}`,
      isDemo: transaction.isDemo,
    })
  }

  for (const document of input.documents.filter((item) => item.status === 'approved').slice(0, 10)) {
    sources.push({
      kind: 'document',
      id: document.id,
      title: document.fileName,
      detail: `Approved document · ${document.category.replaceAll('_', ' ')}`,
      isDemo: document.isDemo,
    })
  }

  verifiedFacts.push(`${input.transactions.filter((record) => record.approvalStatus === 'approved').length} authorized approved transactions are available`)
  verifiedFacts.push(`${input.documents.filter((document) => document.status === 'approved').length} approved documents are available`)

  return {
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    currency: input.currency,
    dateRange: { from: input.dateFrom, to: input.dateTo },
    verifiedFacts,
    sources,
    dataMode: input.dataMode,
  }
}
