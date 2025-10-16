import { NextRequest, NextResponse } from "next/server"
import { ZodError } from "zod"

import {
  TransactionNotFoundError,
  getTransactionById,
  updateTransaction,
  type TransactionInput,
} from "@/lib/transactions"
import { transactionInputSchema } from "@/lib/transactions/schemas"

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

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const payload = parseRequestPayload(body)
    const transaction = await updateTransaction(params.id, payload)

    return NextResponse.json({ data: transaction })
  } catch (error) {
    if (error instanceof TransactionNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 })
    }

    console.error(`Failed to update transaction ${params.id}`, error)
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 }
    )
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const transaction = await getTransactionById(params.id)
    if (!transaction) {
      return NextResponse.json(
        { error: `Transaction with id ${params.id} was not found` },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: transaction })
  } catch (error) {
    console.error(`Failed to retrieve transaction ${params.id}`, error)
    return NextResponse.json(
      { error: "Failed to retrieve transaction" },
      { status: 500 }
    )
  }
}
