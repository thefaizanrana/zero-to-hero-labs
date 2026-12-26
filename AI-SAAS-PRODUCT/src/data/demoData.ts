export type DemoTransaction = {
  name: string
  description: string
  date: string
  amount: number
  status: 'Completed' | 'Pending'
  type: 'income' | 'expense'
}

export type DemoDocument = {
  name: string
  detail: string
  time: string
  tone: 'indigo' | 'emerald' | 'amber'
}

export const demoFinancialData = [
  { month: 'Jan', income: 42000, expenses: 26000 },
  { month: 'Feb', income: 48000, expenses: 29000 },
  { month: 'Mar', income: 45600, expenses: 27100 },
  { month: 'Apr', income: 61000, expenses: 33000 },
  { month: 'May', income: 58000, expenses: 31500 },
  { month: 'Jun', income: 68000, expenses: 35000 },
  { month: 'Jul', income: 72000, expenses: 36200 },
  { month: 'Aug', income: 76000, expenses: 38100 },
  { month: 'Sep', income: 71000, expenses: 36900 },
  { month: 'Oct', income: 82000, expenses: 40200 },
  { month: 'Nov', income: 79000, expenses: 39100 },
  { month: 'Dec', income: 88000, expenses: 42700 },
]

export const demoTransactions: DemoTransaction[] = [
  { name: 'Northstar Studio', description: 'Invoice payment', date: 'Dec 18, 2026', amount: 12400, status: 'Completed', type: 'income' },
  { name: 'Cloud infrastructure', description: 'AWS subscription', date: 'Dec 17, 2026', amount: -2840, status: 'Completed', type: 'expense' },
  { name: 'Acme Corporation', description: 'Consulting retainer', date: 'Dec 16, 2026', amount: 8750, status: 'Pending', type: 'income' },
  { name: 'Team workspace', description: 'Software subscription', date: 'Dec 15, 2026', amount: -960, status: 'Completed', type: 'expense' },
]

export const demoDocuments: DemoDocument[] = [
  { name: 'Q4 financial report.pdf', detail: 'Updated by Alex Morgan', time: '24 min ago', tone: 'indigo' },
  { name: 'Vendor agreement.docx', detail: 'Signature requested', time: '1 hr ago', tone: 'amber' },
  { name: 'Marketing budget.xlsx', detail: 'Synced from workspace', time: '3 hrs ago', tone: 'emerald' },
]

