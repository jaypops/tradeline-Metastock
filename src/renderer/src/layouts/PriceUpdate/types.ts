import type { LogEntry } from "../../types/stocks"

export type UpdateMode = "single" | "all"

export const logColors: Record<LogEntry["type"], string> = {
  info: "text-green-600",
  success: "text-green-600",
  error: "text-red-600",
  warn: "text-amber-600"
}
