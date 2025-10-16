"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { useForm } from "react-hook-form"
import { z } from "zod"

import {
  transactionStatusSchema,
  transactionTypeSchema,
  type TransactionStatus,
  type TransactionType,
} from "@/lib/transactions/schemas"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const transactionFormSchema = z.object({
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  amount: z.coerce.number({ invalid_type_error: "Amount is required" }).positive(
    "Amount must be greater than zero"
  ),
  type: transactionTypeSchema,
  status: transactionStatusSchema,
  date: z
    .string()
    .min(1, "Date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date"),
  notes: z
    .string()
    .max(280, "Notes must be 280 characters or fewer")
    .optional(),
})

export type TransactionFormValues = z.infer<typeof transactionFormSchema>

type TransactionFormDialogProps = {
  open: boolean
  mode: "create" | "edit"
  onOpenChange: (open: boolean) => void
  onSubmit: (values: TransactionFormValues) => Promise<void> | void
  defaultValues?: {
    description: string
    category: string
    amount: number
    type: TransactionType
    status: TransactionStatus
    date: string
    notes?: string
  } | null
}

function getTodayInputFormat() {
  return format(new Date(), "yyyy-MM-dd")
}

function toInputDate(value?: string) {
  if (!value) {
    return getTodayInputFormat()
  }

  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return getTodayInputFormat()
  }

  return format(parsed, "yyyy-MM-dd")
}

export function TransactionFormDialog({
  open,
  mode,
  onOpenChange,
  onSubmit,
  defaultValues,
}: TransactionFormDialogProps) {
  const fallbackDefaults = useMemo<TransactionFormValues>(
    () => ({
      description: "",
      category: "",
      amount: 0,
      type: "expense",
      status: "completed",
      date: getTodayInputFormat(),
      notes: "",
    }),
    []
  )

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: fallbackDefaults,
  })

  useEffect(() => {
    if (open) {
      const values = defaultValues
        ? {
            description: defaultValues.description,
            category: defaultValues.category,
            amount: defaultValues.amount,
            type: defaultValues.type,
            status: defaultValues.status,
            date: toInputDate(defaultValues.date),
            notes: defaultValues.notes ?? "",
          }
        : fallbackDefaults

      form.reset(values)
    }
  }, [defaultValues, fallbackDefaults, form, open])

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      ...values,
      notes: values.notes?.trim() ? values.notes.trim() : undefined,
    })
  })

  const title = mode === "create" ? "Add transaction" : "Edit transaction"
  const description =
    mode === "create"
      ? "Capture a new income or expense entry."
      : "Update details for this transaction."

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Rent payment" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Housing" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Optional details for this transaction"
                      className="min-h-[90px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? mode === "create"
                    ? "Saving..."
                    : "Updating..."
                  : mode === "create"
                    ? "Save transaction"
                    : "Update transaction"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
