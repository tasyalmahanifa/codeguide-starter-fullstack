export type SpendingTrend = {
  month: string
  income: number
  expenses: number
}

export type ExpenseCategory = {
  id: string
  name: string
  amount: number
  percentage: number
}

export type SpendingSummary = {
  totalIncome: number
  totalExpenses: number
  net: number
  incomeChange: number
  expenseChange: number
  averageIncome: number
  averageExpenses: number
  period: {
    start: string | null
    end: string | null
  }
  currency: string
  lastMonthIncome: number | null
  lastMonthExpenses: number | null
  previousMonthIncome: number | null
  previousMonthExpenses: number | null
}

export type SpendingReport = {
  summary: SpendingSummary
  trends: SpendingTrend[]
  categories: ExpenseCategory[]
  lastUpdated: string
}

const MONTHLY_TRENDS: ReadonlyArray<SpendingTrend> = Object.freeze([
  { month: "2024-01-01", income: 8200, expenses: 6400 },
  { month: "2024-02-01", income: 8100, expenses: 6520 },
  { month: "2024-03-01", income: 8425, expenses: 6680 },
  { month: "2024-04-01", income: 8610, expenses: 6810 },
  { month: "2024-05-01", income: 8740, expenses: 6935 },
  { month: "2024-06-01", income: 8895, expenses: 7050 },
  { month: "2024-07-01", income: 9010, expenses: 7185 },
  { month: "2024-08-01", income: 9130, expenses: 7285 },
  { month: "2024-09-01", income: 9245, expenses: 7390 },
  { month: "2024-10-01", income: 9360, expenses: 7510 },
  { month: "2024-11-01", income: 9415, expenses: 7580 },
  { month: "2024-12-01", income: 9525, expenses: 7700 },
])

const CATEGORY_TEMPLATE: ReadonlyArray<Pick<ExpenseCategory, "name" | "amount">> = Object.freeze([
  { name: "Housing", amount: 2400 },
  { name: "Transportation", amount: 650 },
  { name: "Groceries", amount: 920 },
  { name: "Utilities", amount: 430 },
  { name: "Insurance", amount: 550 },
  { name: "Healthcare", amount: 420 },
  { name: "Entertainment", amount: 390 },
  { name: "Dining Out", amount: 520 },
  { name: "Travel", amount: 680 },
  { name: "Miscellaneous", amount: 740 },
])

const DEFAULT_CURRENCY = "USD"

const roundTo = (value: number, precision = 2) =>
  Number.parseFloat(value.toFixed(precision))

const calculatePercentChange = (current: number, previous: number) => {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) {
    return 0
  }

  return roundTo(((current - previous) / previous) * 100, 1)
}

const createCategoryId = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

const buildCategories = (): ExpenseCategory[] => {
  const total = CATEGORY_TEMPLATE.reduce((acc, item) => acc + item.amount, 0)

  return CATEGORY_TEMPLATE.map((item) => ({
    id: createCategoryId(item.name),
    name: item.name,
    amount: item.amount,
    percentage: total === 0 ? 0 : roundTo((item.amount / total) * 100, 1),
  }))
}

const buildSummary = (trends: ReadonlyArray<SpendingTrend>): SpendingSummary => {
  if (!trends.length) {
    return {
      totalIncome: 0,
      totalExpenses: 0,
      net: 0,
      incomeChange: 0,
      expenseChange: 0,
      averageIncome: 0,
      averageExpenses: 0,
      period: {
        start: null,
        end: null,
      },
      currency: DEFAULT_CURRENCY,
      lastMonthIncome: null,
      lastMonthExpenses: null,
      previousMonthIncome: null,
      previousMonthExpenses: null,
    }
  }

  const totalIncome = trends.reduce((acc, item) => acc + item.income, 0)
  const totalExpenses = trends.reduce((acc, item) => acc + item.expenses, 0)
  const net = totalIncome - totalExpenses
  const averageIncome = roundTo(totalIncome / trends.length, 2)
  const averageExpenses = roundTo(totalExpenses / trends.length, 2)
  const lastMonth = trends[trends.length - 1]
  const previousMonth = trends[trends.length - 2] ?? null

  const incomeChange = previousMonth
    ? calculatePercentChange(lastMonth.income, previousMonth.income)
    : 0
  const expenseChange = previousMonth
    ? calculatePercentChange(lastMonth.expenses, previousMonth.expenses)
    : 0

  return {
    totalIncome: roundTo(totalIncome, 2),
    totalExpenses: roundTo(totalExpenses, 2),
    net: roundTo(net, 2),
    incomeChange,
    expenseChange,
    averageIncome,
    averageExpenses,
    period: {
      start: trends[0]?.month ?? null,
      end: lastMonth.month,
    },
    currency: DEFAULT_CURRENCY,
    lastMonthIncome: lastMonth.income,
    lastMonthExpenses: lastMonth.expenses,
    previousMonthIncome: previousMonth?.income ?? null,
    previousMonthExpenses: previousMonth?.expenses ?? null,
  }
}

export const getSpendingReport = (): SpendingReport => {
  const trends = MONTHLY_TRENDS.map((item) => ({ ...item }))
  const categories = buildCategories()
  const summary = buildSummary(MONTHLY_TRENDS)

  return {
    summary,
    trends,
    categories,
    lastUpdated: new Date().toISOString(),
  }
}

export const __testables = {
  MONTHLY_TRENDS,
  CATEGORY_TEMPLATE,
  buildCategories,
  buildSummary,
  calculatePercentChange,
}
