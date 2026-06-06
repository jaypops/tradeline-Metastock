import { app, shell, BrowserWindow, ipcMain } from "electron"
import { join } from "path"
import { spawn } from "child_process"
import { homedir } from "os"
import { existsSync, readFileSync, writeFileSync } from "fs"
import { electronApp, optimizer, is } from "@electron-toolkit/utils"
import icon from "../../resources/icon.png?asset"
import { generateCSV } from "./csv"

const LAST_IMPORT_FILE = join(app.getPath("userData"), "last_import.json")

let batchCancelled = false
let currentPythonProcess: ReturnType<typeof spawn> | null = null

function getLastImportedAt(): number {
  try {
    if (existsSync(LAST_IMPORT_FILE)) {
      const data = JSON.parse(readFileSync(LAST_IMPORT_FILE, "utf-8"))
      return data.lastImportedAt ?? 0
    }
  } catch {
    return 0
  }
  return 0
}

function saveLastImportedAt(timestamp: number): void {
  try {
    writeFileSync(LAST_IMPORT_FILE, JSON.stringify({ lastImportedAt: timestamp }), "utf-8")
  } catch {
    // ignore
  }
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === "linux" ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      sandbox: false
    }
  })

  mainWindow.on("ready-to-show", () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: "deny" }
  })

  if (is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"])
  } else {
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"))
  }
}

// ── Kill all MetaStock related processes
function killMetastockProcesses(): void {
  try {
    if (currentPythonProcess) {
      currentPythonProcess.kill()
      currentPythonProcess = null
    }
    spawn("taskkill", ["/F", "/IM", "Dlwin.exe"], { shell: true })
    spawn("taskkill", ["/F", "/IM", "python.exe"], { shell: true })
    spawn("taskkill", ["/F", "/IM", "metastock_import.exe"], { shell: true })
  } catch {
    // ignore
  }
}

// ── Shared Python runner — with cancel support
function runPythonScript(scriptPath: string, sendLog: (msg: string) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const pythonPath = `${homedir()}\\AppData\\Local\\Programs\\Python\\Python313-32\\python.exe`
    const python = is.dev ? spawn(pythonPath, [scriptPath]) : spawn(scriptPath, [])

    currentPythonProcess = python

    // poll for cancel flag every 500ms while Python is running
    const cancelPoller = setInterval(() => {
      if (batchCancelled && currentPythonProcess) {
        clearInterval(cancelPoller)
        killMetastockProcesses()
        resolve(false)
      }
    }, 500)

    python.stdout.on("data", (data: Buffer) => {
      data
        .toString()
        .split("\n")
        .filter(Boolean)
        .forEach((line) => {
          sendLog(line)
        })
    })

    python.stderr.on("data", (data: Buffer) => {
      sendLog(`ERROR|--|${data.toString()}`)
    })

    python.on("close", (code) => {
      clearInterval(cancelPoller)
      currentPythonProcess = null
      resolve(code === 0)
    })
  })
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId("com.electron")

  app.on("browser-window-created", (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // ── Get last imported timestamp
  ipcMain.handle("get-last-imported-at", () => {
    return getLastImportedAt()
  })

  // ── Cancel — sets flag + kills process immediately
  ipcMain.handle("cancel-update", () => {
    batchCancelled = true
    killMetastockProcesses()
    return { success: true }
  })

  // ── Single update
  ipcMain.handle("run-update", async (event, stocks) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const sendLog = (msg: string): void => {
      win?.webContents.send("update-log", msg)
    }

    sendLog("INFO|--|Generating CSV file...")
    const result = generateCSV(stocks)

    if (!result.success) {
      sendLog(`ERROR|--|CSV generation failed: ${result.error}`)
      return { success: false, error: result.error }
    }

    sendLog(`INFO|--|CSV saved — ${result.rows} stocks written`)
    sendLog("INFO|--|Launching MetaStock automation...")

    const scriptPath = is.dev
      ? join(__dirname, "../../src/python/metastock_import.py")
      : join(process.resourcesPath, "python/metastock_import.exe")

    const success = await runPythonScript(scriptPath, sendLog)

    if (success) {
      sendLog("SUCCESS|--|MetaStock update complete")
      return { success: true }
    } else {
      if (batchCancelled) {
        sendLog("WARN|--|Update cancelled by user")
        batchCancelled = false
        return { success: false, error: "Cancelled by user" }
      }
      sendLog("ERROR|--|MetaStock automation failed")
      return { success: false, error: "Automation failed" }
    }
  })

  // ── Batch update
  ipcMain.handle("run-update-all", async (event, updates) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const sendLog = (msg: string): void => {
      win?.webContents.send("update-log", msg)
    }

    batchCancelled = false
    const total = updates.length

    if (total === 0) {
      sendLog("WARN|--|No new updates to process since last import")
      return { success: false, error: "No updates to process" }
    }

    sendLog(`INFO|--|Starting batch update — ${total} day(s) to process`)

    let successCount = 0
    let failCount = 0

    for (let i = 0; i < updates.length; i++) {
      if (batchCancelled) {
        sendLog("WARN|--|Update cancelled by user")
        sendLog(
          `INFO|--|Stopped at day ${i + 1}/${total} — ${successCount} succeeded, ${failCount} failed`
        )
        batchCancelled = false
        return { success: false, cancelled: true, successCount, failCount }
      }

      const update = updates[i]
      const dateLabel = new Date(update.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      })

      sendLog(`INFO|--|Processing ${i + 1}/${total}: ${dateLabel}`)

      const result = generateCSV(update.stocks)

      if (!result.success) {
        sendLog(`ERROR|--|CSV failed for ${dateLabel}: ${result.error}`)
        sendLog(`WARN|--|Skipping ${dateLabel} — continuing with next...`)
        failCount++
        continue
      }

      sendLog(`INFO|--|CSV written — ${result.rows} stocks for ${dateLabel}`)

      const scriptPath = is.dev
        ? join(__dirname, "../../src/python/metastock_import.py")
        : join(process.resourcesPath, "python/metastock_import.exe")

      const success = await runPythonScript(scriptPath, sendLog)

      if (batchCancelled) {
        sendLog("WARN|--|Update cancelled by user")
        sendLog(
          `INFO|--|Stopped at day ${i + 1}/${total} — ${successCount} succeeded, ${failCount} failed`
        )
        batchCancelled = false
        return { success: false, cancelled: true, successCount, failCount }
      }

      if (success) {
        sendLog(`SUCCESS|--|${dateLabel} imported successfully`)
        successCount++
        saveLastImportedAt(update.createdAt)
      } else {
        sendLog(`WARN|--|${dateLabel} failed — continuing with next...`)
        failCount++
      }

      if (i < updates.length - 1 && !batchCancelled) {
        sendLog("INFO|--|Waiting before next run...")
        await new Promise((r) => setTimeout(r, 3000))
      }
    }

    sendLog(`SUCCESS|--|Batch complete — ${successCount} succeeded, ${failCount} failed`)
    batchCancelled = false
    return { success: true, successCount, failCount }
  })

  createWindow()

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit()
  }
})
