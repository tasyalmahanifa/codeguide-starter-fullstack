import { z } from "zod"

export const transactionTypeSchema = z.enum(["income", "expense"] as const)

export const transactionStatusSchema = z.enum(
  ["completed", "pending", "failed"] as const
)

const isoDateString = z
  .string()
  .min(1, "Date is required")
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Invalid date provided",
  })

const baseTransactionSchema = z.object({
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  type: transactionTypeSchema,
  amount: z.number().nonnegative("Amount must be zero or greater"),
  status: transactionStatusSchema,
  date: isoDateString,
  notes: z
    .string()
    .max(280, "Notes must be 280 characters or fewer")
    .optional(),
})

export const transactionSchema = baseTransactionSchema.extend({
  id: z.string().min(1),
})

export const transactionInputSchema = baseTransactionSchema

export type Transaction = z.infer<typeof transactionSchema>
export type TransactionInput = z.infer<typeof transactionInputSchema>
export type TransactionType = z.infer<typeof transactionTypeSchema>
export type TransactionStatus = z.infer<typeof transactionStatusSchema>

export type TransactionFilters = {
  startDate?: string | null
  endDate?: string | null
  category?: string | null
  type?: TransactionType | null
}
