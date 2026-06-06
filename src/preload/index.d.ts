import { ElectronAPI } from "@electron-toolkit/preload"

export interface IElectronAPI {
  runUpdate: (stocks: unknown[]) => Promise<{ success: boolean; error?: string }>
  runUpdateAll: (updates: unknown[]) => Promise<{
    success: boolean
    successCount?: number
    failCount?: number
    error?: string
    cancelled?: boolean
  }>
  getLastImportedAt: () => Promise<number>
  cancelUpdate: () => Promise<void>
  onUpdateLog: (callback: (log: string) => void) => () => void
  onUpdateStatus?: (callback: (msg: string) => void) => () => void
  onUpdateDownloaded?: (callback: () => void) => () => void
  installUpdate?: () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: IElectronAPI
  }
}

export {}
