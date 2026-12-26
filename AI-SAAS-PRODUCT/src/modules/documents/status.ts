import type { DocumentStatus } from './types'

export function canTransitionDocumentStatus(
  from: DocumentStatus,
  to: DocumentStatus,
): boolean {
  if (from === to) return true
  const transitions: Record<DocumentStatus, DocumentStatus[]> = {
    uploaded: ['queued', 'failed'],
    queued: ['processing', 'failed'],
    processing: ['needs_review', 'failed'],
    needs_review: ['approved', 'rejected', 'processing', 'failed'],
    approved: ['archived'],
    rejected: ['processing', 'needs_review', 'archived'],
    failed: ['queued', 'archived'],
    archived: [],
  }
  return transitions[from].includes(to)
}
