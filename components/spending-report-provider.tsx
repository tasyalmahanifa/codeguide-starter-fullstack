"use client"

import * as React from "react"

import type { SpendingReport } from "@/lib/reports/spending"

type SpendingReportStatus = "idle" | "loading" | "success" | "error" | "refreshing"

type SpendingReportContextValue = {
  data: SpendingReport | null
  status: SpendingReportStatus
  error: string | null
  refresh: () => Promise<void>
  isLoading: boolean
  isRefreshing: boolean
  isError: boolean
  hasData: boolean
}

const SpendingReportContext = React.createContext<SpendingReportContextValue | null>(
  null
)

const parseErrorMessage = async (response: Response) => {
  const payload = (await response.clone().json().catch(() => undefined)) as unknown

  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message
  }

  return response.statusText || "Request failed"
}

export function SpendingReportProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [data, setData] = React.useState<SpendingReport | null>(null)
  const [status, setStatus] = React.useState<SpendingReportStatus>("loading")
  const [error, setError] = React.useState<string | null>(null)
  const controllerRef = React.useRef<AbortController | null>(null)

  const load = React.useCallback(
    async (
      options: {
        signal?: AbortSignal
        mode?: "loading" | "refreshing"
      } = {}
    ) => {
      const { signal, mode = "loading" } = options

      setStatus(mode === "loading" ? "loading" : "refreshing")
      if (mode === "loading") {
        setData(null)
      }
      setError(null)

      try {
        const response = await fetch("/api/reports/spending", {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
          signal,
        })

        if (!response.ok) {
          const message = await parseErrorMessage(response)
          throw new Error(message)
        }

        const payload = (await response.json()) as SpendingReport
        setData(payload)
        setStatus("success")
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return
        }

        const message = err instanceof Error ? err.message : "Unexpected error"
        setError(message)
        setStatus("error")
      }
    },
    []
  )

  React.useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller

    load({ signal: controller.signal }).finally(() => {
      if (controllerRef.current === controller) {
        controllerRef.current = null
      }
    })

    return () => {
      controller.abort()
      if (controllerRef.current === controller) {
        controllerRef.current = null
      }
    }
  }, [load])

  const refresh = React.useCallback(async () => {
    if (controllerRef.current) {
      controllerRef.current.abort()
    }

    const controller = new AbortController()
    controllerRef.current = controller

    try {
      await load({ signal: controller.signal, mode: "refreshing" })
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null
      }
    }
  }, [load])

  const value = React.useMemo<SpendingReportContextValue>(
    () => ({
      data,
      status,
      error,
      refresh,
      isLoading: status === "loading",
      isRefreshing: status === "refreshing",
      isError: status === "error",
      hasData: Boolean(data && (data.trends.length || data.categories.length)),
    }),
    [data, error, refresh, status]
  )

  return (
    <SpendingReportContext.Provider value={value}>
      {children}
    </SpendingReportContext.Provider>
  )
}

export const useSpendingReport = () => {
  const context = React.useContext(SpendingReportContext)

  if (!context) {
    throw new Error(
      "useSpendingReport must be used within a SpendingReportProvider"
    )
  }

  return context
}
