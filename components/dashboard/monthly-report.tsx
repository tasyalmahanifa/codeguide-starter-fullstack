"use client"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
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
import { Skeleton } from "@/components/ui/skeleton"

const chartConfig = {
  income: {
    label: "Income",
    color: "hsl(var(--chart-1))",
  },
  expenses: {
    label: "Expenses",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export type MonthlyReportPoint = {
  month: string
  label: string
  income: number
  expenses: number
  net: number
}

type MonthlyReportProps = {
  data: MonthlyReportPoint[]
  isLoading?: boolean
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export function MonthlyReport({ data, isLoading }: MonthlyReportProps) {
  const latest = data[data.length - 1]

  return (
    <Card className="h-full">
      <CardHeader className="space-y-1">
        <CardTitle>Monthly report</CardTitle>
        <CardDescription>
          {latest
            ? `Latest month net: ${currencyFormatter.format(latest.net)}`
            : "Track monthly cash flow at a glance."}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <Skeleton className="h-[260px] w-full" />
        ) : data.length ? (
          <ChartContainer config={chartConfig} className="h-[260px]">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="4" vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                interval={0}
                minTickGap={12}
              />
              <ChartTooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={<ChartTooltipContent className="min-w-[200px]" />}
              />
              <Area
                type="monotone"
                dataKey="income"
                stroke="var(--color-income)"
                fill="var(--color-income)"
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="var(--color-expenses)"
                fill="var(--color-expenses)"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <ChartLegend content={<ChartLegendContent />} verticalAlign="bottom" />
            </AreaChart>
          </ChartContainer>
        ) : (
          <div className="text-muted-foreground flex h-[260px] items-center justify-center rounded-lg border border-dashed text-sm">
            Not enough data to render the monthly report.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
