import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconChartBar,
  IconWallet,
} from "@tabler/icons-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
})

type SummaryCardsProps = {
  totalIncome: number
  totalExpense: number
  netTotal: number
  averageTransaction: number
  transactionCount: number
}

export function SummaryCards({
  totalIncome,
  totalExpense,
  netTotal,
  averageTransaction,
  transactionCount,
}: SummaryCardsProps) {
  const netIsPositive = netTotal >= 0

  return (
    <div className="grid gap-4 px-4 *:data-[slot=card]:shadow-xs lg:px-6 sm:grid-cols-2 xl:grid-cols-4">
      <Card data-slot="card" className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardDescription>Total income</CardDescription>
          <IconArrowUpRight className="text-emerald-500" />
        </CardHeader>
        <CardContent className="space-y-1">
          <CardTitle className="text-3xl font-semibold tracking-tight">
            {currencyFormatter.format(totalIncome)}
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            Across all filtered records
          </p>
        </CardContent>
      </Card>
      <Card data-slot="card" className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardDescription>Total expenses</CardDescription>
          <IconArrowDownRight className="text-rose-500" />
        </CardHeader>
        <CardContent className="space-y-1">
          <CardTitle className="text-3xl font-semibold tracking-tight">
            {currencyFormatter.format(totalExpense)}
          </CardTitle>
          <p className="text-muted-foreground text-sm">Money going out</p>
        </CardContent>
      </Card>
      <Card data-slot="card" className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardDescription>Net cash flow</CardDescription>
          <IconWallet className={netIsPositive ? "text-emerald-500" : "text-rose-500"} />
        </CardHeader>
        <CardContent className="space-y-1">
          <CardTitle className="text-3xl font-semibold tracking-tight">
            {currencyFormatter.format(netTotal)}
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            {netIsPositive ? "Surplus" : "Deficit"} for this view
          </p>
        </CardContent>
      </Card>
      <Card data-slot="card" className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardDescription>Avg. per transaction</CardDescription>
          <IconChartBar className="text-primary" />
        </CardHeader>
        <CardContent className="space-y-1">
          <CardTitle className="text-3xl font-semibold tracking-tight">
            {currencyFormatter.format(averageTransaction)}
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            {numberFormatter.format(transactionCount)} day-to-day entries
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
