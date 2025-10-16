import { promises as fs } from "fs"
import path from "path"
import { randomUUID } from "node:crypto"
import { z } from "zod"

import {
  transactionInputSchema,
  transactionSchema,
  type Transaction,
  type TransactionFilters,
  type TransactionInput,
  type TransactionStatus,
  type TransactionType,
} from "@/lib/transactions/schemas"

const DATA_DIR = path.join(process.cwd(), "db", "data")
const DATA_FILE_PATH = path.join(DATA_DIR, "transactions.json")

const transactionListSchema = z.array(transactionSchema)

export class TransactionNotFoundError extends Error {
  constructor(id: string) {
    super(`Transaction with id ${id} was not found`)
    this.name = "TransactionNotFoundError"
  }
}

async function ensureStoreExists() {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(DATA_FILE_PATH)
  } catch (error) {
    await fs.writeFile(DATA_FILE_PATH, "[]", "utf-8")
  }
}

async function readStore(): Promise<Transaction[]> {
  await ensureStoreExists()
  const fileContents = await fs.readFile(DATA_FILE_PATH, "utf-8")
  if (!fileContents.trim()) {
    return []
  }

  const parsed = JSON.parse(fileContents)
  return sortTransactions(transactionListSchema.parse(parsed))
}

async function writeStore(transactions: Transaction[]) {
  await ensureStoreExists()
  const payload = JSON.stringify(sortTransactions(transactions), null, 2)
  await fs.writeFile(DATA_FILE_PATH, `${payload}\n`, "utf-8")
}

function sortTransactions(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const aTime = new Date(a.date).getTime()
    const bTime = new Date(b.date).getTime()
    return bTime - aTime
  })
}

function normalizeDate(date: string): string {
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid date supplied")
  }
  return parsed.toISOString()
}

function normalizeNotes(notes?: string): string | undefined {
  if (typeof notes !== "string") {
    return undefined
  }
  const trimmed = notes.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function normalizeInput(input: TransactionInput): TransactionInput {
  return {
    ...input,
    date: normalizeDate(input.date),
    notes: normalizeNotes(input.notes),
  }
}

function applyFilters(
  transactions: Transaction[],
  filters: TransactionFilters = {}
): Transaction[] {
  const start = filters.startDate ? new Date(filters.startDate) : null
  const end = filters.endDate ? new Date(filters.endDate) : null
  const category = filters.category?.toLowerCase().trim()
  const type = filters.type

  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date)

    if (start && !Number.isNaN(start.getTime())) {
      if (transactionDate.getTime() < start.getTime()) {
        return false
      }
    }

    if (end && !Number.isNaN(end.getTime())) {
      if (transactionDate.getTime() > end.getTime()) {
        return false
      }
    }

    if (category && category.length > 0) {
      if (transaction.category.toLowerCase() !== category) {
        return false
      }
    }

    if (type && transaction.type !== type) {
      return false
    }

    return true
  })
}

export async function getAllTransactions(): Promise<Transaction[]> {
  return readStore()
}

export async function getTransactions(
  filters: TransactionFilters = {}
): Promise<Transaction[]> {
  const transactions = await readStore()
  return sortTransactions(applyFilters(transactions, filters))
}

export async function getTransactionById(
  id: string
): Promise<Transaction | null> {
  const transactions = await readStore()
  return transactions.find((transaction) => transaction.id === id) ?? null
}

export async function createTransaction(
  input: TransactionInput
): Promise<Transaction> {
  const payload = transactionInputSchema.parse(normalizeInput(input))
  const transactions = await readStore()
  const newTransaction: Transaction = {
    ...payload,
    id: randomUUID(),
  }

  transactions.push(newTransaction)
  await writeStore(transactions)

  return newTransaction
}

export async function updateTransaction(
  id: string,
  input: TransactionInput
): Promise<Transaction> {
  const payload = transactionInputSchema.parse(normalizeInput(input))
  const transactions = await readStore()
  const index = transactions.findIndex((transaction) => transaction.id === id)

  if (index === -1) {
    throw new TransactionNotFoundError(id)
  }

  const updated: Transaction = {
    ...transactions[index],
    ...payload,
    id,
  }

  transactions[index] = updated
  await writeStore(transactions)

  return updated
}

export function getTransactionCategories(
  transactions: Transaction[]
): string[] {
  const categories = new Set<string>()
  for (const transaction of transactions) {
    categories.add(transaction.category)
  }

  return Array.from(categories).sort((a, b) => a.localeCompare(b))
}

export type {
  Transaction,
  TransactionFilters,
  TransactionInput,
  TransactionStatus,
  TransactionType,
}
