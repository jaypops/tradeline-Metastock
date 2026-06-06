import { existsSync, mkdirSync, writeFileSync } from "fs"
import { join } from "path"
import { app } from "electron"

interface Stock {
  symbol: string
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

const DATA_FOLDER = app.getPath("documents")
const FILE_NAME = "METASTOCK_DATA.txt"
export const FILE_PATH = join(DATA_FOLDER, FILE_NAME)

function formatDate(date: string): string {
  const [mm, dd, yy] = date.split("/")
  return `${yy}${mm}${dd}`
}

function toCSVRow(stock: Stock): string {
  const date = formatDate(stock.date)
  return `${stock.symbol},D,${date},${stock.open},${stock.high},${stock.low},${stock.close},${stock.volume},0`
}

export interface CSVResult {
  success: boolean
  filePath: string
  rows: number
  preview: string[]
  error?: string
}

export function generateCSV(stocks: Stock[]): CSVResult {
  try {
    if (!existsSync(DATA_FOLDER)) {
      mkdirSync(DATA_FOLDER, { recursive: true })
    }

    const rows = stocks.map(toCSVRow)
    const content = rows.join("\n")
    writeFileSync(FILE_PATH, content, "utf-8")

    return {
      success: true,
      filePath: FILE_PATH,
      rows: rows.length,
      preview: rows.slice(0, 5)
    }
  } catch (error) {
    return {
      success: false,
      filePath: FILE_PATH,
      rows: 0,
      preview: [],
      error: error instanceof Error ? error.message : "Unknown error"
    }
  }
}
