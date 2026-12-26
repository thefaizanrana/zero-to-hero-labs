import { z } from 'zod'

export const assistantQuestionSchema = z.object({
  question: z.string().trim().min(2).max(2000),
  organizationId: z.string().uuid(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export const financialSummaryInputSchema = z.object({
  organizationId: z.string().uuid(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.string().trim().length(3).regex(/^[A-Z]{3}$/),
})

export const documentSearchInputSchema = z.object({
  organizationId: z.string().uuid(),
  query: z.string().trim().min(1).max(200),
  statuses: z.array(z.enum(['uploaded', 'queued', 'processing', 'needs_review', 'approved', 'rejected', 'failed', 'archived'])).optional(),
})

export const actionRequestSchema = z.object({
  organizationId: z.string().uuid(),
  actionType: z.enum(['prepare_report', 'prepare_transaction', 'prepare_document_approval']),
  payload: z.record(z.string(), z.unknown()).refine((value) => Object.keys(value).length <= 50),
})
