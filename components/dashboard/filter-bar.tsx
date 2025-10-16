"use client"

import { useMemo } from "react"
import { format } from "date-fns"
import { DateRange } from "react-day-picker"
import {
  IconCalendar,
  IconFilter,
  IconTrash,
} from "@tabler/icons-react"

import type { TransactionType } from "@/lib/transactions"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type FilterState = {
  dateRange?: DateRange
  category: string
  type: TransactionType | "all"
}

type FilterBarProps = {
  filters: FilterState
  categories: string[]
  onFiltersChange: (filters: FilterState) => void
  onClearFilters: () => void
  isLoading?: boolean
}

function formatDateRange(range?: DateRange) {
  if (!range?.from && !range?.to) {
    return "Any time"
  }

  if (range?.from && range?.to) {
    const sameYear = range.from.getFullYear() === range.to.getFullYear()
    const formatString = sameYear ? "MMM d" : "MMM d, yyyy"
    return `${format(range.from, "MMM d, yyyy")} – ${format(
      range.to,
      formatString
    )}`
  }

  const date = range?.from ?? range?.to
  return date ? format(date, "MMM d, yyyy") : "Any time"
}

export function FilterBar({
  filters,
  categories,
  onFiltersChange,
  onClearFilters,
  isLoading,
}: FilterBarProps) {
  const hasFilters = useMemo(() => {
    return (
      !!filters.dateRange?.from ||
      !!filters.dateRange?.to ||
      filters.category !== "all" ||
      filters.type !== "all"
    )
  }, [filters])

  const handleDateChange = (range?: DateRange) => {
    onFiltersChange({
      ...filters,
      dateRange: range,
    })
  }

  const handleCategoryChange = (value: string) => {
    onFiltersChange({
      ...filters,
      category: value,
    })
  }

  const handleTypeChange = (value: TransactionType | "all") => {
    onFiltersChange({
      ...filters,
      type: value,
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <IconFilter className="text-muted-foreground size-4" />
        <span className="text-sm font-medium text-muted-foreground">
          Filters
        </span>
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex w-full max-w-[220px] justify-start gap-2 text-left font-normal sm:w-auto"
            disabled={isLoading}
          >
            <IconCalendar className="size-4" />
            <span className="truncate">{formatDateRange(filters.dateRange)}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            initialFocus
            mode="range"
            selected={filters.dateRange}
            defaultMonth={filters.dateRange?.from}
            onSelect={handleDateChange}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
      <Select
        value={filters.category}
        onValueChange={handleCategoryChange}
        disabled={isLoading}
      >
        <SelectTrigger className="w-[170px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.type}
        onValueChange={(value) =>
          handleTypeChange(value as TransactionType | "all")
        }
        disabled={isLoading}
      >
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All types</SelectItem>
          <SelectItem value="income">Income</SelectItem>
          <SelectItem value="expense">Expense</SelectItem>
        </SelectContent>
      </Select>
      <Button
        variant="ghost"
        size="sm"
        className="gap-2"
        onClick={onClearFilters}
        disabled={!hasFilters || isLoading}
      >
        <IconTrash className="size-4" />
        Clear
      </Button>
    </div>
  )
}
