import {
  getAllTransactions,
  getTransactionCategories,
} from "@/lib/transactions"
import { TransactionsDashboard } from "@/components/dashboard/transactions-dashboard"

export const dynamic = "force-dynamic"

export default async function Page() {
  const transactions = await getAllTransactions()
  const categories = getTransactionCategories(transactions)

  return (
    <div className="@container/main flex flex-1 flex-col">
      <TransactionsDashboard
        initialTransactions={transactions}
        initialCategories={categories}
      />
    </div>
  )
}
