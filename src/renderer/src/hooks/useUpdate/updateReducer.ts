// hooks/useUpdate/updateReducer.ts
import type { UpdateState, UpdateAction } from "../../types/stocks"
import { initialState, PROGRESS_STAGES, PROGRESS_LABELS } from "./updateConstants"
import { extractDayProgress, extractTotalDays, extractProgressFromMessage } from "./updateUtils"

function updateProgressFromMessage(
  state: UpdateState,
  message: string,
  entryType?: string
): Partial<UpdateState> {
  let progress = state.progress
  let label = state.progressLabel
  let isDone = state.isDone
  let isRunning = state.isRunning
  const msg = message.toLowerCase()

  if (msg.includes("generating csv")) {
    progress = PROGRESS_STAGES.GENERATING_CSV
    label = PROGRESS_LABELS.GENERATING
  } else if (msg.includes("csv saved")) {
    progress = PROGRESS_STAGES.CSV_SAVED
    label = PROGRESS_LABELS.CSV_SAVED
  } else if (msg.includes("launching metastock") || msg.includes("launching or connecting")) {
    progress = PROGRESS_STAGES.LAUNCHING_DOWNLOADER
    label = PROGRESS_LABELS.LAUNCHING
  } else if (msg.includes("connected to downloader")) {
    progress = PROGRESS_STAGES.CONNECTED
    label = PROGRESS_LABELS.CONNECTED
  } else if (msg.includes("opening convert")) {
    progress = PROGRESS_STAGES.OPENING_CONVERT
    label = PROGRESS_LABELS.OPENING
  } else if (msg.includes("source file set")) {
    progress = PROGRESS_STAGES.SOURCE_FILE_SET
    label = PROGRESS_LABELS.SOURCE_SET
  } else if (msg.includes("conversion options")) {
    progress = PROGRESS_STAGES.SETTING_OPTIONS
    label = PROGRESS_LABELS.SETTING
  } else if (msg.includes("dates set")) {
    progress = PROGRESS_STAGES.DATE_CONFIGURED
    label = PROGRESS_LABELS.DATE_SET
  } else if (msg.includes("starting conversion")) {
    progress = PROGRESS_STAGES.CONVERTING
    label = PROGRESS_LABELS.CONVERTING
  } else if (msg.includes("securities converted")) {
    progress = PROGRESS_STAGES.PROCESSING
    label = PROGRESS_LABELS.PROCESSING
  } else if (msg.includes("starting batch update")) {
    const totalDays = extractTotalDays(msg)
    if (totalDays) {
      label = `Starting batch (${totalDays} days)...`
      progress = 5
    }
  } else if (msg.includes("processing") && msg.includes("/") && msg.includes("day")) {
    const dayProgress = extractDayProgress(msg)
    if (dayProgress) {
      const percentPerDay = 90 / dayProgress.total
      progress = Math.min(5 + dayProgress.current * percentPerDay, 95)
      label = `Processing day ${dayProgress.current}/${dayProgress.total}...`
    }
  } else if (msg.includes("processing") && msg.includes("/")) {
    const progressMatch = extractProgressFromMessage(msg)
    if (progressMatch) {
      progress = Math.round((progressMatch.current / progressMatch.total) * 85) + 5
      label = `Processing ${progressMatch.current}/${progressMatch.total}...`
    }
  } else if (
    msg.includes("success") ||
    msg.includes("all stocks updated") ||
    msg.includes("update complete")
  ) {
    progress = PROGRESS_STAGES.COMPLETE
    label = PROGRESS_LABELS.DONE
    isDone = true
    isRunning = false
  } else if (msg.includes("batch complete")) {
    progress = PROGRESS_STAGES.COMPLETE
    label = PROGRESS_LABELS.BATCH_COMPLETE
    isDone = true
    isRunning = false
  } else if (entryType === "error") {
    label = PROGRESS_LABELS.FAILED
    isRunning = false
  }

  return { progress, progressLabel: label, isDone, isRunning }
}

export function updateReducer(state: UpdateState, action: UpdateAction): UpdateState {
  switch (action.type) {
    case "START_UPDATE":
      return {
        ...state,
        isRunning: true,
        isDone: false,
        progress: 5,
        progressLabel: "Generating CSV...",
        logs: [],
        csvLines: []
      }

    case "UPDATE_PROGRESS":
      return {
        ...state,
        progress: action.progress,
        progressLabel: action.label
      }

    case "ADD_LOG":
      return {
        ...state,
        logs: [...state.logs, action.entry]
      }

    case "SET_CSV_LINES":
      return {
        ...state,
        csvLines: action.lines
      }

    case "UPDATE_FROM_MESSAGE": {
      const progressUpdate = updateProgressFromMessage(
        state,
        action.entry.message,
        action.entry.type
      )

      return {
        ...state,
        ...progressUpdate,
        logs: [...state.logs, action.entry]
      }
    }

    case "COMPLETE_UPDATE":
      return {
        ...state,
        isRunning: false,
        isDone: true,
        progress: PROGRESS_STAGES.COMPLETE,
        progressLabel: PROGRESS_LABELS.DONE
      }

    case "FAIL_UPDATE":
      return {
        ...state,
        isRunning: false,
        progressLabel: PROGRESS_LABELS.FAILED
      }

    case "RESET":
      return initialState

    default:
      return state
  }
}
