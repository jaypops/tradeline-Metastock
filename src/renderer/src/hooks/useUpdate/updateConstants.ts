import type { UpdateState } from "../../types/stocks"

export const initialState: UpdateState = {
  isRunning: false,
  isDone: false,
  progress: 0,
  progressLabel: "Ready",
  logs: [],
  csvLines: []
}

export const PROGRESS_STAGES = {
  GENERATING_CSV: 10,
  CSV_SAVED: 20,
  LAUNCHING_DOWNLOADER: 25,
  CONNECTED: 35,
  OPENING_CONVERT: 42,
  SOURCE_FILE_SET: 55,
  SETTING_OPTIONS: 62,
  DATE_CONFIGURED: 70,
  CONVERTING: 78,
  PROCESSING: 88,
  COMPLETE: 100
} as const

export const PROGRESS_LABELS = {
  GENERATING: "Generating CSV...",
  CSV_SAVED: "CSV saved",
  LAUNCHING: "Launching DownLoader...",
  CONNECTED: "Connected",
  OPENING: "Opening Convert dialog...",
  SOURCE_SET: "Source file set",
  SETTING: "Setting options...",
  DATE_SET: "Date configured",
  CONVERTING: "Converting...",
  PROCESSING: "Processing...",
  DONE: "Done",
  FAILED: "Failed",
  BATCH_COMPLETE: "Batch complete"
} as const
