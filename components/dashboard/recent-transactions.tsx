import type { Transaction } from "@/lib/transactions"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

type RecentTransactionsProps = {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
        <CardDescription>Last five records in this view.</CardDescription>
      </CardHeader>
      <CardContent>
        {recent.length === 0 ? (
          <div className="text-muted-foreground flex h-[180px] items-center justify-center rounded-lg border border-dashed text-sm">
            No recent transactions to display.
          </div>
        ) : (
          <ul className="space-y-4">
            {recent.map((transaction) => {
              const date = new Date(transaction.date)
              const formattedDate = Number.isNaN(date.getTime())
                ? "—"
                : format(date, "MMM d, yyyy")

              return (
                <li
                  key={transaction.id}
                  className="flex items-center justify-between gap-4 rounded-lg border border-border/60 p-3"
                >
                  <div className="space-y-1">
                    <p className="font-medium leading-none">
                      {transaction.description}
                    </p>
                    <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                      <span>{formattedDate}</span>
                      <span aria-hidden>•</span>
                      <span>{transaction.category}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={transaction.type === "income" ? "secondary" : "outline"}
                      className="mb-1 capitalize"
                    >
                      {transaction.type}
                    </Badge>
                    <div className="font-semibold">
                      {transaction.type === "expense" ? "-" : ""}
                      {currencyFormatter.format(transaction.amount)}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
