import { describe, expect, it } from "vitest"

import { getSpendingReport, __testables } from "./spending"

describe("getSpendingReport", () => {
  it("aggregates totals that match the underlying trend data", () => {
    const report = getSpendingReport()
    const totalIncomeFromTrends = report.trends.reduce(
      (acc, item) => acc + item.income,
      0
    )
    const totalExpensesFromTrends = report.trends.reduce(
      (acc, item) => acc + item.expenses,
      0
    )

    expect(report.summary.totalIncome).toBe(totalIncomeFromTrends)
    expect(report.summary.totalExpenses).toBe(totalExpensesFromTrends)
    expect(report.summary.net).toBe(
      report.summary.totalIncome - report.summary.totalExpenses
    )
  })

  it("provides category percentages that add up to the total spend", () => {
    const report = getSpendingReport()
    const totalCategoryAmount = report.categories.reduce(
      (acc, item) => acc + item.amount,
      0
    )

    expect(totalCategoryAmount).toBe(report.summary.lastMonthExpenses)

    const totalPercentage = report.categories.reduce(
      (acc, item) => acc + item.percentage,
      0
    )

    expect(totalPercentage).toBeGreaterThan(99.5)
    expect(totalPercentage).toBeLessThan(100.5)
  })

  it("sets the reporting period using the first and last trend entries", () => {
    const report = getSpendingReport()
    const firstMonth = report.trends[0]?.month ?? null
    const lastMonth = report.trends[report.trends.length - 1]?.month ?? null

    expect(report.summary.period.start).toBe(firstMonth)
    expect(report.summary.period.end).toBe(lastMonth)
  })
})

describe("calculatePercentChange", () => {
  it("returns zero when previous is zero to avoid division errors", () => {
    const { calculatePercentChange } = __testables

    expect(calculatePercentChange(100, 0)).toBe(0)
    expect(calculatePercentChange(0, 0)).toBe(0)
  })

  it("rounds to a single decimal place", () => {
    const { calculatePercentChange } = __testables

    expect(calculatePercentChange(105, 100)).toBe(5)
    expect(calculatePercentChange(95, 100)).toBe(-5)
  })
})
