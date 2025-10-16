const DEFAULT_LOCALE = "en-US"
const DEFAULT_CURRENCY = "USD"

type CurrencyOptions = {
  locale?: string
  currency?: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

type PercentOptions = {
  locale?: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  signDisplay?: Intl.NumberFormatOptions["signDisplay"]
}

export const formatCurrency = (value: number, options: CurrencyOptions = {}) => {
  if (!Number.isFinite(value)) {
    return "—"
  }

  const {
    locale = DEFAULT_LOCALE,
    currency = DEFAULT_CURRENCY,
    minimumFractionDigits = 0,
    maximumFractionDigits = 0,
  } = options

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value)
}

export const formatPercent = (value: number, options: PercentOptions = {}) => {
  if (!Number.isFinite(value)) {
    return "—"
  }

  const {
    locale = DEFAULT_LOCALE,
    minimumFractionDigits = 0,
    maximumFractionDigits = 1,
    signDisplay = "auto",
  } = options

  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits,
    maximumFractionDigits,
    signDisplay,
  }).format(value / 100)
}

type DateRangeOptions = {
  locale?: string
}

export const formatMonthRange = (
  start?: string | null,
  end?: string | null,
  options: DateRangeOptions = {}
) => {
  if (!start || !end) {
    return null
  }

  const { locale = DEFAULT_LOCALE } = options
  const formatter = new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
  })

  const startDate = new Date(start)
  const endDate = new Date(end)

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return null
  }

  if (typeof formatter.formatRange === "function") {
    return formatter.formatRange(startDate, endDate)
  }

  return `${formatter.format(startDate)} – ${formatter.format(endDate)}`
}
