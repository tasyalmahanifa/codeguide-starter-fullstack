"use client"

import * as React from "react"
import { Cell, Pie, PieChart } from "recharts"

import { useSpendingReport } from "@/components/spending-report-provider"
import {
  formatCurrency,
  formatPercent,
  formatMonthRange,
} from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"

type SpendingCategoryBreakdownCardProps = {
  className?: string
}

const CATEGORY_COLORS = [
  "hsl(222, 83%, 56%)",
  "hsl(162, 72%, 45%)",
  "hsl(34, 92%, 58%)",
  "hsl(283, 72%, 60%)",
  "hsl(0, 74%, 60%)",
  "hsl(192, 78%, 52%)",
  "hsl(140, 65%, 45%)",
  "hsl(27, 85%, 55%)",
  "hsl(308, 70%, 58%)",
  "hsl(210, 65%, 60%)",
]

export function SpendingCategoryBreakdownCard({
  className,
}: SpendingCategoryBreakdownCardProps) {
  const { data, error, refresh, isLoading, isRefreshing, isError, hasData } =
    useSpendingReport()

  const categories = data?.categories ?? []
  const summary = data?.summary ?? null

  const chartData = React.useMemo(() => {
    if (!categories.length) {
      return []
    }

    return categories.map((category, index) => ({
      ...category,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }))
  }, [categories])

  const chartConfig = React.useMemo<ChartConfig>(() => {
    return categories.reduce((acc, category, index) => {
      acc[category.id] = {
        label: category.name,
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      }
      return acc
    }, {} as ChartConfig)
  }, [categories])

  const totalExpenses = React.useMemo(() => {
    return categories.reduce((acc, category) => acc + category.amount, 0)
  }, [categories])

  const periodLabel = formatMonthRange(
    summary?.period.start,
    summary?.period.end
  )

  const topCategory = React.useMemo(() => {
    if (!categories.length) {
      return null
    }

    return categories.reduce((largest, category) =>
      category.amount > largest.amount ? category : largest
    )
  }, [categories])

  const currency = summary?.currency ?? "USD"

  const showSkeleton = isLoading && !hasData
  const showEmpty = !showSkeleton && !categories.length && !isError

  return (
    <Card className={cn("@container/card h-full", className)}>
      <CardHeader>
        <CardTitle>Expense category breakdown</CardTitle>
        <CardDescription>
          {periodLabel ?? "Distribution of your latest expenses"}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-0 sm:px-6 sm:pt-4">
        {showSkeleton ? (
          <Skeleton className="h-[280px] w-full rounded-xl" />
        ) : showEmpty ? (
          <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <p>No category information available yet.</p>
            <Button onClick={() => void refresh()} size="sm" variant="outline">
              Refresh
            </Button>
          </div>
        ) : isError && !hasData ? (
          <div className="flex h-[280px] flex-col items-center justify-center">
            <Alert className="max-w-sm text-left">
              <AlertTitle>Unable to load categories</AlertTitle>
              <AlertDescription className="flex flex-col gap-2 text-sm">
                <span>{error ?? "Something went wrong while fetching categories."}</span>
                <Button onClick={() => void refresh()} size="sm">
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
            <ChartContainer
              config={chartConfig}
              className="mx-auto h-[260px] w-full max-w-xs"
              aria-label="Pie chart showing expense distribution by category"
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={110}
                  paddingAngle={2}
                  strokeWidth={1}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.color}
                      name={entry.name}
                      aria-label={`${entry.name} ${formatPercent(entry.percentage, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 1,
                        signDisplay: "never",
                      })}`}
                    />
                  ))}
                </Pie>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name, item) => {
                        const payload = item?.payload as
                          | (typeof chartData)[number]
                          | undefined

                        return (
                          <div className="flex w-full items-center justify-between gap-6">
                            <span>{name}</span>
                            <div className="text-right">
                              <div className="font-mono font-semibold">
                                {formatCurrency(Number(value), {
                                  currency,
                                  maximumFractionDigits: 0,
                                })}
                              </div>
                              <div className="text-muted-foreground text-xs">
                                {formatPercent(payload?.percentage ?? 0, {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 1,
                                  signDisplay: "never",
                                })}
                              </div>
                            </div>
                          </div>
                        )
                      }}
                    />
                  }
                />
              </PieChart>
            </ChartContainer>
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-muted-foreground">Total expenses</span>
                <span className="font-mono text-base font-semibold">
                  {formatCurrency(totalExpenses, { currency })}
                </span>
              </div>
              <ul className="space-y-3">
                {chartData.map((category) => (
                  <li
                    key={category.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                        aria-hidden
                      />
                      <div className="flex flex-col">
                        <span className="font-medium leading-tight">
                          {category.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatPercent(category.percentage, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 1,
                            signDisplay: "never",
                          })}
                          {" "}of spending
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-semibold">
                      {formatCurrency(category.amount, { currency })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        {topCategory ? (
          <span>
            Largest category: <strong>{topCategory.name}</strong> (
            {formatPercent(topCategory.percentage, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 1,
              signDisplay: "never",
            })}
            )
          </span>
        ) : (
          <span>No dominant category yet.</span>
        )}
        {isError && hasData ? (
          <span className="text-amber-600 dark:text-amber-400">
            Showing cached data
          </span>
        ) : null}
      </CardFooter>
      {isRefreshing ? (
        <p className="sr-only" aria-live="polite">
          Refreshing expense categories...
        </p>
      ) : null}
    </Card>
  )
}
