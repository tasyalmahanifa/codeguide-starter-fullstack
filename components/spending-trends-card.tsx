"use client"

import * as React from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"

import { useSpendingReport } from "@/components/spending-report-provider"
import {
  formatCurrency,
  formatMonthRange,
} from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

type SpendingTrendsCardProps = {
  className?: string
}

const RANGE_OPTIONS = [
  { value: "3m", label: "Last 3 months", months: 3 },
  { value: "6m", label: "Last 6 months", months: 6 },
  { value: "12m", label: "Last 12 months", months: 12 },
  { value: "all", label: "Full period", months: null },
] as const

type RangeValue = (typeof RANGE_OPTIONS)[number]["value"]

const DEFAULT_RANGE: RangeValue = "6m"

const chartConfig: ChartConfig = {
  income: {
    label: "Income",
    color: "hsl(142, 71%, 45%)",
  },
  expenses: {
    label: "Expenses",
    color: "hsl(348, 84%, 47%)",
  },
}

export function SpendingTrendsCard({ className }: SpendingTrendsCardProps) {
  const { data, error, refresh, isLoading, isRefreshing, isError, hasData } =
    useSpendingReport()
  const [range, setRange] = React.useState<RangeValue>(DEFAULT_RANGE)

  const trends = data?.trends ?? []
  const summary = data?.summary ?? null

  const filteredTrends = React.useMemo(() => {
    if (!trends.length) {
      return []
    }

    const option = RANGE_OPTIONS.find((item) => item.value === range)
    if (!option) {
      return trends
    }

    if (!option.months || option.months >= trends.length) {
      return trends
    }

    return trends.slice(trends.length - option.months)
  }, [range, trends])

  const chartRangeLabel = React.useMemo(() => {
    if (!filteredTrends.length) {
      return null
    }

    const start = filteredTrends[0]?.month
    const end = filteredTrends[filteredTrends.length - 1]?.month

    return formatMonthRange(start, end)
  }, [filteredTrends])

  const lastUpdatedLabel = React.useMemo(() => {
    if (!data?.lastUpdated) {
      return "—"
    }

    const updatedDate = new Date(data.lastUpdated)

    return updatedDate.toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  }, [data?.lastUpdated])

  const currency = summary?.currency ?? "USD"
  const selectedRange = RANGE_OPTIONS.find((option) => option.value === range)

  const showSkeleton = isLoading && !hasData
  const showEmpty = !showSkeleton && !filteredTrends.length && !isError

  const handleRangeChange = React.useCallback((value: string) => {
    if (RANGE_OPTIONS.some((option) => option.value === value)) {
      setRange(value as RangeValue)
    }
  }, [])

  return (
    <Card className={cn("@container/card h-full", className)}>
      <CardHeader>
        <CardTitle>Income vs expense trends</CardTitle>
        <CardDescription>
          {chartRangeLabel ?? "Monitor performance across connected accounts"}
        </CardDescription>
        <CardAction className="flex flex-wrap items-center justify-end gap-2">
          <Select value={range} onValueChange={handleRangeChange}>
            <SelectTrigger
              className="w-40"
              size="sm"
              aria-label="Select time range"
            >
              <SelectValue placeholder={selectedRange?.label} />
            </SelectTrigger>
            <SelectContent>
              {RANGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => void refresh()}
            size="sm"
            variant="outline"
            disabled={isLoading || isRefreshing}
          >
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-0 sm:px-6 sm:pt-4">
        {showSkeleton ? (
          <Skeleton className="h-[280px] w-full rounded-xl" />
        ) : showEmpty ? (
          <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <p>No trend data available yet.</p>
            <Button onClick={() => void refresh()} size="sm" variant="outline">
              Refresh
            </Button>
          </div>
        ) : isError && !hasData ? (
          <div className="flex h-[280px] flex-col items-center justify-center">
            <Alert className="max-w-sm text-left">
              <AlertTitle>Unable to load trend data</AlertTitle>
              <AlertDescription className="flex flex-col gap-2 text-sm">
                <span>{error ?? "Something went wrong while fetching the trends."}</span>
                <Button onClick={() => void refresh()} size="sm">
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[280px] w-full"
            aria-label="Line chart comparing income and expenses"
          >
            <LineChart
              data={filteredTrends}
              margin={{ top: 32, right: 12, bottom: 8, left: 12 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                minTickGap={32}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-US", {
                    month: "short",
                    year: "2-digit",
                  })
                }
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                width={80}
                tickFormatter={(value) =>
                  formatCurrency(Number(value), {
                    currency,
                    maximumFractionDigits: 0,
                  })
                }
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) =>
                      new Date(value as string).toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })
                    }
                    formatter={(value, name) => {
                      return (
                        <div className="flex w-full items-center justify-between gap-6">
                          <span>
                            {chartConfig[name as keyof typeof chartConfig]?.label ??
                              name}
                          </span>
                          <span className="font-mono font-semibold">
                            {formatCurrency(Number(value), {
                              currency,
                              maximumFractionDigits: 0,
                            })}
                          </span>
                        </div>
                      )
                    }}
                  />
                }
              />
              <ChartLegend
                verticalAlign="top"
                align="left"
                content={<ChartLegendContent className="justify-start" />}
              />
              <Line
                type="monotone"
                dataKey="income"
                stroke="var(--color-income)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="var(--color-expenses)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Last updated {lastUpdatedLabel}</span>
        {isError && hasData ? (
          <span className="text-amber-600 dark:text-amber-400">
            Showing cached data
          </span>
        ) : null}
      </CardFooter>
      {isRefreshing ? (
        <p className="sr-only" aria-live="polite">
          Refreshing income and expense trends...
        </p>
      ) : null}
    </Card>
  )
}
