"use client"

import type { Transaction } from "@/lib/transactions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { format } from "date-fns"
import { IconPencil } from "@tabler/icons-react"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

type TransactionsTableProps = {
  transactions: Transaction[]
  onEdit: (transaction: Transaction) => void
  isLoading?: boolean
}

const statusToVariant: Record<Transaction["status"], "default" | "outline" | "secondary"> = {
  completed: "default",
  pending: "secondary",
  failed: "outline",
}

const statusLabel: Record<Transaction["status"], string> = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
}

const typeVariant: Record<Transaction["type"], "default" | "outline"> = {
  income: "default",
  expense: "outline",
}

export function TransactionsTable({
  transactions,
  onEdit,
  isLoading,
}: TransactionsTableProps) {
  const hasData = transactions.length > 0

  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="min-w-[110px]">Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="min-w-[120px]">Category</TableHead>
            <TableHead className="min-w-[110px]">Type</TableHead>
            <TableHead className="min-w-[110px]">Status</TableHead>
            <TableHead className="text-right min-w-[130px]">Amount</TableHead>
            <TableHead className="w-[60px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <TableRow key={index}>
                {Array.from({ length: 7 }).map((__, cellIndex) => (
                  <TableCell key={cellIndex}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : hasData ? (
            transactions.map((transaction) => {
              const date = new Date(transaction.date)
              const formattedDate = Number.isNaN(date.getTime())
                ? "—"
                : format(date, "MMM d, yyyy")
              return (
                <TableRow key={transaction.id}>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formattedDate}
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="max-w-[220px] truncate md:max-w-[320px]">
                      {transaction.description}
                    </div>
                    {transaction.notes ? (
                      <p className="text-muted-foreground mt-1 text-xs">
                        {transaction.notes}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {transaction.category}
                  </TableCell>
                  <TableCell>
                    <Badge variant={typeVariant[transaction.type]} className="capitalize">
                      {transaction.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={statusToVariant[transaction.status]}
                      className="capitalize"
                    >
                      {statusLabel[transaction.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {currencyFormatter.format(transaction.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => onEdit(transaction)}
                    >
                      <IconPencil className="size-4" />
                      <span className="sr-only">Edit transaction</span>
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-10">
                No transactions found for the selected filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
