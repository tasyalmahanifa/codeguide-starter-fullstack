"use client"

import * as React from "react"
import {
  IconChartPie,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react"

import { useSpendingReport } from "@/components/spending-report-provider"
import { formatCurrency, formatPercent, formatMonthRange } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type BadgeTone = "positive" | "negative" | "neutral"

type SummaryCard = {
  id: string
  heading: string
  value: string
  description: string
  footerPrimary: string
  footerSecondary?: string
  badge?: {
    label: string
    caption?: string
    tone: BadgeTone
    icon: "up" | "down" | "neutral"
  }
}

const toneClasses: Record<BadgeTone, string> = {
  positive:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-300",
  negative:
    "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-900/30 dark:text-rose-300",
  neutral:
    "border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-900/60 dark:bg-sky-900/30 dark:text-sky-300",
}

const badgeIcons: Record<NonNullable<SummaryCard["badge"]>["icon"], React.ComponentType<{ className?: string }>> = {
  up: IconTrendingUp,
  down: IconTrendingDown,
  neutral: IconChartPie,
}

export function SectionCards() {
  const { data, error, refresh, isLoading, isRefreshing, isError, hasData } =
    useSpendingReport()

  const summary = data?.summary ?? null
  const topCategory = React.useMemo(() => {
    if (!data?.categories?.length) {
      return null
    }

    return data.categories.reduce((largest, category) => {
      if (!largest || category.amount > largest.amount) {
        return category
      }

      return largest
    }, data.categories[0] ?? null)
  }, [data?.categories])

  const periodLabel = formatMonthRange(summary?.period.start, summary?.period.end)

  const cards = React.useMemo<SummaryCard[]>(() => {
    if (!summary) {
      return []
    }

    const currency = summary.currency
    const totalIncome = formatCurrency(summary.totalIncome, { currency })
    const totalExpenses = formatCurrency(summary.totalExpenses, { currency })
    const averageIncome = formatCurrency(summary.averageIncome, { currency })
    const averageExpenses = formatCurrency(summary.averageExpenses, { currency })
    const lastMonthIncome = formatCurrency(summary.lastMonthIncome ?? 0, {
      currency,
    })
    const lastMonthExpenses = formatCurrency(summary.lastMonthExpenses ?? 0, {
      currency,
    })
    const monthlyNet =
      (summary.lastMonthIncome ?? 0) - (summary.lastMonthExpenses ?? 0)
    const monthlyNetDisplay = formatCurrency(monthlyNet, { currency })
    const yearToDateNet = formatCurrency(summary.net, { currency })

    const incomeCard: SummaryCard = {
      id: "income",
      heading: "Total Income",
      value: totalIncome,
      description: `Average ${averageIncome} per month`,
      footerPrimary: `Last month: ${lastMonthIncome}`,
      footerSecondary: periodLabel ? `Period: ${periodLabel}` : undefined,
      badge: {
        label: formatPercent(summary.incomeChange, {
          maximumFractionDigits: 1,
          signDisplay: "always",
        }),
        caption: "vs previous month",
        tone: summary.incomeChange >= 0 ? "positive" : "negative",
        icon: summary.incomeChange >= 0 ? "up" : "down",
      },
    }

    const expensesCard: SummaryCard = {
      id: "expenses",
      heading: "Total Expenses",
      value: totalExpenses,
      description: `Average ${averageExpenses} per month`,
      footerPrimary: `Last month: ${lastMonthExpenses}`,
      footerSecondary: periodLabel ? `Period: ${periodLabel}` : undefined,
      badge: {
        label: formatPercent(summary.expenseChange, {
          maximumFractionDigits: 1,
          signDisplay: "always",
        }),
        caption: "vs previous month",
        tone: summary.expenseChange <= 0 ? "positive" : "negative",
        icon: summary.expenseChange <= 0 ? "down" : "up",
      },
    }

    const netCard: SummaryCard = {
      id: "net",
      heading: "Net Savings",
      value: yearToDateNet,
      description: `Last month difference: ${monthlyNetDisplay}`,
      footerPrimary: `Income ${lastMonthIncome} vs expenses ${lastMonthExpenses}`,
      footerSecondary: periodLabel ? `Period: ${periodLabel}` : undefined,
      badge: {
        label: monthlyNet >= 0 ? "In surplus" : "Over budget",
        tone: monthlyNet >= 0 ? "positive" : "negative",
        icon: monthlyNet >= 0 ? "up" : "down",
      },
    }

    const categoryCard: SummaryCard = topCategory
      ? {
          id: "category",
          heading: "Top Expense Category",
          value: formatCurrency(topCategory.amount, { currency }),
          description: topCategory.name,
          footerPrimary: "Focus on this area to improve savings.",
          footerSecondary: periodLabel ? `Period: ${periodLabel}` : undefined,
          badge: {
            label: formatPercent(topCategory.percentage, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 1,
              signDisplay: "never",
            }),
            caption: "of monthly expenses",
            tone: "neutral",
            icon: "neutral",
          },
        }
      : {
          id: "category",
          heading: "Top Expense Category",
          value: "—",
          description: "No category insights yet",
          footerPrimary: "Add more transactions to unlock spending insights.",
        }

    return [incomeCard, expensesCard, netCard, categoryCard]
  }, [periodLabel, summary, topCategory])

  const showSkeleton = isLoading && !hasData
  const showEmpty = !showSkeleton && !hasData && !isError

  return (
    <section className="space-y-3 px-4 lg:px-6" aria-label="Spending overview">
      {isError && !hasData ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>Unable to load spending summary</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>{error ?? "We couldn't reach the reports service."}</span>
            <Button onClick={() => void refresh()} size="sm" variant="outline">
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <div
        className={cn(
          "*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs dark:*:data-[slot=card]:bg-card",
          "grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4"
        )}
      >
        {showSkeleton
          ? Array.from({ length: 4 }).map((_, index) => (
              <Card key={`summary-skeleton-${index}`} className="@container/card">
                <CardHeader className="space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-4 w-28" />
                </CardHeader>
                <CardFooter className="flex-col items-start gap-2 text-sm">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </CardFooter>
              </Card>
            ))
          : showEmpty
          ? (
              <Card className="@container/card col-span-full">
                <CardHeader>
                  <CardTitle>No spending data yet</CardTitle>
                  <CardDescription>
                    Connect your financial accounts to view income, expenses, and
                    category insights.
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    We'll populate this area as soon as data is available.
                  </span>
                  <Button onClick={() => void refresh()} size="sm">
                    Refresh
                  </Button>
                </CardFooter>
              </Card>
            )
          : cards.map((card) => {
              const Icon = card.badge ? badgeIcons[card.badge.icon] : null

              return (
                <Card
                  key={card.id}
                  className="@container/card"
                  aria-live={isRefreshing ? "polite" : undefined}
                >
                  <CardHeader>
                    <CardDescription>{card.heading}</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                      {card.value}
                    </CardTitle>
                    <CardAction className="flex flex-col items-end gap-1 text-xs">
                      {card.badge ? (
                        <>
                          <Badge
                            variant="outline"
                            className={cn("px-2 py-1", toneClasses[card.badge.tone])}
                          >
                            {Icon ? <Icon className="size-3" /> : null}
                            {card.badge.label}
                          </Badge>
                          {card.badge.caption ? (
                            <span className="text-muted-foreground">
                              {card.badge.caption}
                            </span>
                          ) : null}
                        </>
                      ) : null}
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="font-medium leading-tight">
                      {card.description}
                    </div>
                    <div className="text-muted-foreground">
                      {card.footerPrimary}
                    </div>
                    {card.footerSecondary ? (
                      <div className="text-muted-foreground">
                        {card.footerSecondary}
                      </div>
                    ) : null}
                  </CardFooter>
                </Card>
              )
            })}
      </div>

      {isError && hasData ? (
        <Alert role="status">
          <AlertTitle>Showing cached spending data</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>
              {error ?? "We couldn't refresh the latest figures."} The
              information below may be out of date.
            </span>
            <Button onClick={() => void refresh()} size="sm" variant="outline">
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {isRefreshing ? (
        <p className="sr-only" aria-live="polite">
          Refreshing spending overview...
        </p>
      ) : null}
    </section>
  )
}
