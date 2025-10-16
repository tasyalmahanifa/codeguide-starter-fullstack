"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { format } from "date-fns"
import { DateRange } from "react-day-picker"
import { IconPlus, IconRefresh } from "@tabler/icons-react"
import { toast } from "sonner"

import type { Transaction } from "@/lib/transactions"
import { Button } from "@/components/ui/button"
import { SummaryCards } from "@/components/dashboard/summary-cards"
import {
  FilterBar,
  type FilterState,
} from "@/components/dashboard/filter-bar"
import { TransactionsTable } from "@/components/dashboard/transactions-table"
import { MonthlyReport, type MonthlyReportPoint } from "@/components/dashboard/monthly-report"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import {
  TransactionFormDialog,
  type TransactionFormValues,
} from "@/components/dashboard/transaction-form-dialog"

const DEFAULT_FILTERS: FilterState = {
  dateRange: undefined,
  category: "all",
  type: "all",
}

type TransactionsDashboardProps = {
  initialTransactions: Transaction[]
  initialCategories: string[]
}

type TransactionsResponse = {
  data: Transaction[]
  meta?: {
    categories?: string[]
  }
}

function toUtcISOString(date: Date, endOfDay = false) {
  const utcDate = new Date(
    Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      endOfDay ? 23 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 999 : 0
    )
  )
  return utcDate.toISOString()
}

function rangeToSearchParams(range?: DateRange) {
  const params: Record<string, string> = {}
  if (!range) {
    return params
  }

  if (range.from) {
    params.startDate = toUtcISOString(range.from, false)
  }

  if (range.to) {
    params.endDate = toUtcISOString(range.to, true)
  } else if (range.from) {
    params.endDate = toUtcISOString(range.from, true)
  }

  return params
}

function buildQueryString(filters: FilterState) {
  const params = new URLSearchParams()

  const dateParams = rangeToSearchParams(filters.dateRange)
  Object.entries(dateParams).forEach(([key, value]) => {
    params.set(key, value)
  })

  if (filters.category !== "all") {
    params.set("category", filters.category)
  }

  if (filters.type !== "all") {
    params.set("type", filters.type)
  }

  const query = params.toString()
  return query.length ? `?${query}` : ""
}

function serializeFormValues(values: TransactionFormValues) {
  const [year, month, day] = values.date.split("-").map(Number)
  const isoDate = new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1)).toISOString()

  return {
    description: values.description,
    category: values.category,
    amount: values.amount,
    type: values.type,
    status: values.status,
    date: isoDate,
    notes: values.notes?.trim() ? values.notes.trim() : undefined,
  }
}

function calculateMonthlyReport(transactions: Transaction[]): MonthlyReportPoint[] {
  const grouped = new Map<string, { income: number; expenses: number }>()

  for (const transaction of transactions) {
    const date = new Date(transaction.date)
    if (Number.isNaN(date.getTime())) {
      continue
    }

    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
    const current = grouped.get(key) ?? { income: 0, expenses: 0 }

    if (transaction.type === "income") {
      current.income += transaction.amount
    } else {
      current.expenses += transaction.amount
    }

    grouped.set(key, current)
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, totals]) => {
      const date = new Date(`${month}-01T00:00:00.000Z`)
      const net = totals.income - totals.expenses
      return {
        month,
        label: format(date, "MMM yyyy"),
        income: Number(totals.income.toFixed(2)),
        expenses: Number(totals.expenses.toFixed(2)),
        net: Number(net.toFixed(2)),
      }
    })
}

function calculateSummary(transactions: Transaction[]) {
  const totals = transactions.reduce(
    (acc, transaction) => {
      if (transaction.type === "income") {
        acc.income += transaction.amount
      } else {
        acc.expenses += transaction.amount
      }
      return acc
    },
    { income: 0, expenses: 0 }
  )

  const totalCount = transactions.length
  const net = totals.income - totals.expenses
  const average = totalCount
    ? (totals.income + totals.expenses) / totalCount
    : 0

  return {
    totalIncome: totals.income,
    totalExpense: totals.expenses,
    netTotal: net,
    averageTransaction: Number(average.toFixed(2)),
    transactionCount: totalCount,
  }
}

export function TransactionsDashboard({
  initialTransactions,
  initialCategories,
}: TransactionsDashboardProps) {
  const [transactions, setTransactions] = useState<Transaction[]>(
    () => [...initialTransactions]
  )
  const [categories, setCategories] = useState<string[]>(() =>
    [...new Set(initialCategories)].sort((a, b) => a.localeCompare(b))
  )
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const filtersRef = useRef<FilterState>(DEFAULT_FILTERS)
  const [isLoading, setIsLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
  const [activeTransaction, setActiveTransaction] = useState<Transaction | null>(
    null
  )

  const refreshTransactions = useCallback(async (nextFilters: FilterState) => {
    setIsLoading(true)
    try {
      const query = buildQueryString(nextFilters)
      const response = await fetch(`/api/transactions${query}`, {
        cache: "no-store",
      })

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      const payload = (await response.json()) as TransactionsResponse
      setTransactions(payload.data ?? [])

      if (payload.meta?.categories) {
        setCategories(
          [...new Set(payload.meta.categories)].sort((a, b) =>
            a.localeCompare(b)
          )
        )
      }
    } catch (error) {
      console.error("Failed to fetch transactions", error)
      toast.error("Unable to load transactions. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleFiltersChange = useCallback(
    (nextFilters: FilterState) => {
      filtersRef.current = nextFilters
      setFilters(nextFilters)
      void refreshTransactions(nextFilters)
    },
    [refreshTransactions]
  )

  const handleClearFilters = useCallback(() => {
    const cleared: FilterState = {
      dateRange: undefined,
      category: "all",
      type: "all",
    }
    filtersRef.current = cleared
    setFilters(cleared)
    void refreshTransactions(cleared)
  }, [refreshTransactions])

  const handleRefresh = useCallback(() => {
    void refreshTransactions(filtersRef.current)
  }, [refreshTransactions])

  const handleOpenCreate = () => {
    setDialogMode("create")
    setActiveTransaction(null)
    setDialogOpen(true)
  }

  const handleEditTransaction = (transaction: Transaction) => {
    setDialogMode("edit")
    setActiveTransaction(transaction)
    setDialogOpen(true)
  }

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open)
    if (!open) {
      setActiveTransaction(null)
    }
  }

  const handleCreateSubmit = async (values: TransactionFormValues) => {
    try {
      const payload = serializeFormValues(values)
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      toast.success("Transaction added")
      setDialogOpen(false)
      await refreshTransactions(filtersRef.current)
    } catch (error) {
      console.error("Failed to create transaction", error)
      toast.error("Unable to create the transaction.")
    }
  }

  const handleUpdateSubmit = async (values: TransactionFormValues) => {
    if (!activeTransaction) {
      return
    }
    try {
      const payload = serializeFormValues(values)
      const response = await fetch(`/api/transactions/${activeTransaction.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      toast.success("Transaction updated")
      setDialogOpen(false)
      setActiveTransaction(null)
      await refreshTransactions(filtersRef.current)
    } catch (error) {
      console.error("Failed to update transaction", error)
      toast.error("Unable to update the transaction.")
    }
  }

  const summary = useMemo(() => calculateSummary(transactions), [transactions])
  const monthlyReportData = useMemo(
    () => calculateMonthlyReport(transactions),
    [transactions]
  )

  return (
    <div className="flex flex-1 flex-col gap-6 py-6">
      <div className="px-4 lg:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Transaction overview
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm">
              Monitor income and expenses, update entries, and keep your cash
              flow organized in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
              <IconRefresh className="mr-2 size-4" /> Refresh
            </Button>
            <Button onClick={handleOpenCreate}>
              <IconPlus className="mr-2 size-4" /> New transaction
            </Button>
          </div>
        </div>
      </div>

      <SummaryCards
        totalIncome={summary.totalIncome}
        totalExpense={summary.totalExpense}
        netTotal={summary.netTotal}
        averageTransaction={summary.averageTransaction}
        transactionCount={summary.transactionCount}
      />

      <div className="px-4 lg:px-6">
        <FilterBar
          filters={filters}
          categories={categories}
          onFiltersChange={handleFiltersChange}
          onClearFilters={handleClearFilters}
          isLoading={isLoading}
        />
      </div>

      <div className="px-4 lg:px-6 grid gap-6 xl:grid-cols-[2fr,1fr]">
        <TransactionsTable
          transactions={transactions}
          onEdit={handleEditTransaction}
          isLoading={isLoading}
        />
        <div className="grid gap-6">
          <MonthlyReport data={monthlyReportData} isLoading={isLoading} />
          <RecentTransactions transactions={transactions} />
        </div>
      </div>

      <TransactionFormDialog
        open={dialogOpen}
        mode={dialogMode}
        onOpenChange={handleDialogOpenChange}
        onSubmit={dialogMode === "create" ? handleCreateSubmit : handleUpdateSubmit}
        defaultValues={activeTransaction}
      />
    </div>
  )
}
