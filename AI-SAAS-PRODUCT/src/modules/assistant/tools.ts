import type { z } from 'zod'
import {
  documentSearchInputSchema,
  financialSummaryInputSchema,
} from './schemas'
import {
  calculateExpenseBreakdown,
  calculateFinancialSummary,
  comparePeriods,
  type ApprovedTransactionRecord,
} from './financial'
import type { BusinessDocument } from '../documents/types'

export type ToolResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string }

export interface AITool<TInput, TOutput> {
  name: string
  inputSchema: z.ZodType<TInput>
  execute(input: TInput): Promise<ToolResult<TOutput>>
}

export function createFinancialTools(input: {
  transactions: ApprovedTransactionRecord[]
  documents: BusinessDocument[]
}) {
  return {
    getFinancialSummary: {
      name: 'get_financial_summary',
      inputSchema: financialSummaryInputSchema,
      async execute(values: z.infer<typeof financialSummaryInputSchema>): Promise<ToolResult<ReturnType<typeof calculateFinancialSummary>>> {
        return {
          ok: true,
          data: calculateFinancialSummary(input.transactions, values.currency, values.from, values.to),
        }
      },
    } satisfies AITool<z.infer<typeof financialSummaryInputSchema>, ReturnType<typeof calculateFinancialSummary>>,
    getExpenseBreakdown: {
      name: 'get_expense_breakdown',
      inputSchema: financialSummaryInputSchema,
      async execute(values: z.infer<typeof financialSummaryInputSchema>) {
        return {
          ok: true,
          data: calculateExpenseBreakdown(input.transactions, values.currency, values.from, values.to),
        }
      },
    } satisfies AITool<z.infer<typeof financialSummaryInputSchema>, Array<{ category: string; amount: string }>>,
    compareFinancialPeriods: {
      name: 'compare_financial_periods',
      inputSchema: financialSummaryInputSchema,
      async execute(values: z.infer<typeof financialSummaryInputSchema>) {
        const current = { from: values.from, to: values.to }
        const yearStart = `${values.from.slice(0, 4)}-01-01`
        const previous = { from: yearStart, to: values.from }
        return {
          ok: true,
          data: comparePeriods(input.transactions, values.currency, current, previous),
        }
      },
    } satisfies AITool<z.infer<typeof financialSummaryInputSchema>, ReturnType<typeof comparePeriods>>,
    searchDocuments: {
      name: 'search_documents',
      inputSchema: documentSearchInputSchema,
      async execute(values: z.infer<typeof documentSearchInputSchema>) {
        const query = values.query.toLowerCase()
        return {
          ok: true,
          data: input.documents
            .filter((document) => values.statuses?.includes(document.status) ?? true)
            .filter((document) => document.fileName.toLowerCase().includes(query))
            .slice(0, 20),
        }
      },
    } satisfies AITool<z.infer<typeof documentSearchInputSchema>, BusinessDocument[]>,
  }
}
