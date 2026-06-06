import { contextBridge, ipcRenderer } from "electron"
import { electronAPI } from "@electron-toolkit/preload"

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld("electron", electronAPI)
    contextBridge.exposeInMainWorld("api", {
      runUpdate: (stocks: unknown[]) => ipcRenderer.invoke("run-update", stocks),
      runUpdateAll: (updates: unknown[]) => ipcRenderer.invoke("run-update-all", updates),
      getLastImportedAt: () => ipcRenderer.invoke("get-last-imported-at"),
      cancelUpdate: () => ipcRenderer.invoke("cancel-update"),
      onUpdateLog: (callback: (log: string) => void) => {
        const handler = (_event: any, log: string) => callback(log)
        ipcRenderer.on("update-log", handler)
        return () => ipcRenderer.removeListener("update-log", handler)
      }
    })
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = {
    runUpdate: (stocks: unknown[]) => ipcRenderer.invoke("run-update", stocks),
    runUpdateAll: (updates: unknown[]) => ipcRenderer.invoke("run-update-all", updates),
    getLastImportedAt: () => ipcRenderer.invoke("get-last-imported-at"),
    cancelUpdate: () => ipcRenderer.invoke("cancel-update"),
    onUpdateLog: (callback: (log: string) => void) => {
      const handler = (_event: any, log: string) => callback(log)
      ipcRenderer.on("update-log", handler)
      return () => ipcRenderer.removeListener("update-log", handler)
    }
  }
}
