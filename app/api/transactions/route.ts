import { NextRequest, NextResponse } from "next/server"
import { ZodError } from "zod"

import {
  createTransaction,
  getAllTransactions,
  getTransactionCategories,
  getTransactions,
  type TransactionFilters,
  type TransactionInput,
} from "@/lib/transactions"
import {
  transactionInputSchema,
  transactionTypeSchema,
} from "@/lib/transactions/schemas"

function parseFilters(searchParams: URLSearchParams): TransactionFilters {
  const startDate = searchParams.get("startDate") || null
  const endDate = searchParams.get("endDate") || null

  const rawCategory = searchParams.get("category")
  const category =
    rawCategory && rawCategory !== "all" ? rawCategory.trim() : null

  const typeParam = searchParams.get("type")
  const typeResult =
    typeParam && typeParam !== "all"
      ? transactionTypeSchema.safeParse(typeParam)
      : null

  return {
    startDate,
    endDate,
    category,
    type: typeResult?.success ? typeResult.data : null,
  }
}

function parseRequestPayload(payload: unknown): TransactionInput {
  if (!payload || typeof payload !== "object") {
    throw new Error("Invalid request payload")
  }

  const data = payload as Record<string, unknown>
  const amountSource = data.amount
  const amount =
    typeof amountSource === "string" || typeof amountSource === "number"
      ? Number(amountSource)
      : amountSource

  const normalized: Record<string, unknown> = {
    ...data,
    amount,
    notes: typeof data.notes === "string" ? data.notes : undefined,
  }

  return transactionInputSchema.parse(normalized)
}

export async function GET(request: NextRequest) {
  try {
    const filters = parseFilters(new URL(request.url).searchParams)
    const transactions = await getTransactions(filters)
    const allTransactions = await getAllTransactions()
    const categories = getTransactionCategories(allTransactions)

    return NextResponse.json({
      data: transactions,
      meta: {
        categories,
        total: transactions.length,
      },
    })
  } catch (error) {
    console.error("Failed to fetch transactions", error)
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const payload = parseRequestPayload(body)
    const transaction = await createTransaction(payload)

    return NextResponse.json({ data: transaction }, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 })
    }

    console.error("Failed to create transaction", error)
    return NextResponse.json(
      { error: "Failed to create transaction" },
      { status: 500 }
    )
  }
}
