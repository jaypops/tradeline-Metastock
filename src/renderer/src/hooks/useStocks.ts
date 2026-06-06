import * as React from "react"
import { useQuery } from "convex/react"
import { api } from "../../../../convex/_generated/api"
import type { UpdateRecord, StockUpdate } from "../types/stocks"

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  })
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  })
}

interface UseStocksReturn {
  all: StockUpdate[]
  latest: StockUpdate | null
  history: UpdateRecord[]
  isLoading: boolean
  error: string | null
  refreshLastImported: () => Promise<void>
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === "string") return error
  return "An unknown error occurred"
}

export function useStocks(): UseStocksReturn {
  const latestData = useQuery(api.stocks.getLatest, {})
  const historyData = useQuery(api.stocks.getHistory, {})
  const allData = useQuery(api.stocks.getAllstocks, {})

  const [lastImportedAt, setLastImportedAt] = React.useState<number | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  // Load last imported timestamp on mount
  React.useEffect(() => {
    let mounted = true

    window.api
      .getLastImportedAt()
      .then((ts) => {
        if (mounted) {
          setLastImportedAt(ts)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (mounted) {
          console.error("Failed to get last imported timestamp:", err)
          setError(getErrorMessage(err) || "Failed to load import history")
        }
      })

    return () => {
      mounted = false
    }
  }, [])

  const refreshLastImported = React.useCallback(async () => {
    try {
      const ts = await window.api.getLastImportedAt()
      setLastImportedAt(ts)
      setError(null)
    } catch (err: unknown) {
      console.error("Failed to refresh last imported timestamp:", err)
      const errorMessage = getErrorMessage(err) || "Failed to refresh import history"
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }, [])

  // Check if any data is still loading
  const isLoading =
    latestData === undefined ||
    historyData === undefined ||
    allData === undefined ||
    lastImportedAt === null

  // Transform latest data
  const latest: StockUpdate | null = React.useMemo(() => {
    if (!latestData) return null

    return {
      id: latestData.id,
      publishDate: latestData.publishDate,
      stocks: latestData.stocks,
      stocksCount: latestData.stocksCount,
      createdAt: latestData.createdAt
    }
  }, [latestData])

  // Filter and transform all stocks data
  const all: StockUpdate[] = React.useMemo(() => {
    if (!allData || lastImportedAt === null) return []

    return allData
      .filter((update) => {
        const isWithin30Days = Date.now() - update.createdAt <= THIRTY_DAYS_MS
        const notImportedYet = lastImportedAt === 0 ? true : update.createdAt > lastImportedAt
        return isWithin30Days && notImportedYet
      })
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((update) => ({
        id: update.id,
        publishDate: update.publishDate,
        stocks: update.stocks,
        stocksCount: update.stocksCount,
        createdAt: update.createdAt
      }))
  }, [allData, lastImportedAt])

  // Transform history data
  const history: UpdateRecord[] = React.useMemo(() => {
    if (!historyData) return []

    return historyData.map((record) => ({
      id: record.id,
      date: formatDate(record.publishDate),
      time: formatTime(record.createdAt),
      stocks: record.stocksCount,
      status: "Success" as const
    }))
  }, [historyData])

  return {
    all,
    latest,
    history,
    isLoading,
    error,
    refreshLastImported
  }
}
