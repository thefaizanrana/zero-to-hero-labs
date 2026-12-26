import Decimal from 'decimal.js'

export type ApprovedTransactionRecord = {
  id: string
  transactionType: 'income' | 'expense' | 'transfer'
  amount: string
  currency: string
  transactionDate: string
  categoryName?: string
  vendorName?: string
  approvalStatus: 'approved'
  isDemo: boolean
}

export type FinancialSummary = {
  income: string
  expenses: string
  netProfit: string
  currency: string
  period: { from: string; to: string }
  incomeCount: number
  expenseCount: number
}

export function calculateFinancialSummary(
  records: ApprovedTransactionRecord[],
  currency: string,
  from: string,
  to: string,
): FinancialSummary {
  let income = new Decimal(0)
  let expenses = new Decimal(0)
  let incomeCount = 0
  let expenseCount = 0

  for (const record of records) {
    if (record.currency !== currency || record.approvalStatus !== 'approved') continue
    if (record.transactionDate < from || record.transactionDate > to) continue
    const amount = new Decimal(record.amount)
    if (record.transactionType === 'income') {
      income = income.plus(amount)
      incomeCount += 1
    } else if (record.transactionType === 'expense') {
      expenses = expenses.plus(amount)
      expenseCount += 1
    }
  }

  return {
    income: income.toFixed(4),
    expenses: expenses.toFixed(4),
    netProfit: income.minus(expenses).toFixed(4),
    currency,
    period: { from, to },
    incomeCount,
    expenseCount,
  }
}

export function calculateExpenseBreakdown(
  records: ApprovedTransactionRecord[],
  currency: string,
  from: string,
  to: string,
): Array<{ category: string; amount: string }> {
  const totals = new Map<string, Decimal>()
  for (const record of records) {
    if (record.currency !== currency || record.approvalStatus !== 'approved') continue
    if (record.transactionType !== 'expense') continue
    if (record.transactionDate < from || record.transactionDate > to) continue
    const category = record.categoryName ?? 'Uncategorized'
    totals.set(category, (totals.get(category) ?? new Decimal(0)).plus(record.amount))
  }
  return Array.from(totals.entries())
    .map(([category, amount]) => ({ category, amount: amount.toFixed(4) }))
    .sort((a, b) => new Decimal(b.amount).comparedTo(a.amount))
}

export function comparePeriods(
  records: ApprovedTransactionRecord[],
  currency: string,
  current: { from: string; to: string },
  previous: { from: string; to: string },
) {
  const currentSummary = calculateFinancialSummary(records, currency, current.from, current.to)
  const previousSummary = calculateFinancialSummary(records, currency, previous.from, previous.to)
  return {
    current: currentSummary,
    previous: previousSummary,
    incomeDifference: new Decimal(currentSummary.income).minus(previousSummary.income).toFixed(4),
    expenseDifference: new Decimal(currentSummary.expenses).minus(previousSummary.expenses).toFixed(4),
  }
}
