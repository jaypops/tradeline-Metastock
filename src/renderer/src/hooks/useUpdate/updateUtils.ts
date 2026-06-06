import type { LogEntry } from "../../types/stocks"

export function parseLog(raw: string): LogEntry {
  const parts = raw.split("|--|")
  const level = parts[0]?.toLowerCase() ?? "info"
  const message = parts[1] ?? raw

  const now = new Date()
  const time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  })

  const type =
    level === "success"
      ? "success"
      : level === "error"
        ? "error"
        : level === "warn"
          ? "warn"
          : "info"

  return { time, message, type }
}

export function extractDayProgress(message: string): { current: number; total: number } | null {
  const match = message.match(/Processing (\d+)\/(\d+)/)
  if (match) {
    return {
      current: parseInt(match[1]),
      total: parseInt(match[2])
    }
  }
  return null
}

export function extractTotalDays(message: string): number | null {
  const match = message.match(/(\d+) day\(s\)/)
  if (match) {
    return parseInt(match[1])
  }
  return null
}

export function extractProgressFromMessage(
  message: string
): { current: number; total: number } | null {
  const match = message.match(/(\d+)\/(\d+)/)
  if (match) {
    return {
      current: parseInt(match[1]),
      total: parseInt(match[2])
    }
  }
  return null
}
