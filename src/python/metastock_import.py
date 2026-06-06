import sys
import os
import time
import ctypes
import subprocess
from datetime import datetime
from pywinauto import Application, timings, findwindows

# ─── Configuration ────────────────────────────────────────────────
DOWNLOADER_PATH      = r"C:\Program Files (x86)\Equis\The DownLoader\Dlwin.exe"
CSV_FILE_PATH        = os.path.join(os.path.expanduser("~"), "Documents", "METASTOCK_DATA.txt")

WINDOW_WAIT_TIMEOUT  = 10
STEP_DELAY           = 0.5
CONVERSION_WAIT_TIME = 20
REPORT_WAIT_TIMEOUT  = 40

# ─── Logging ──────────────────────────────────────────────────────
def log(msg: str, level: str = "info") -> None:
    timestamp = datetime.now().strftime("%H:%M:%S")
    print(f"{level.upper()}|{timestamp}|{msg}", flush=True)

# ─── Helpers ──────────────────────────────────────────────────────
def wait(seconds: float = STEP_DELAY) -> None:
    time.sleep(seconds)

def abort(msg: str) -> None:
    log(msg, "error")
    kill_downloader()
    sys.exit(1)

def kill_downloader() -> None:
    try:
        subprocess.run(
            ["taskkill", "/F", "/IM", "Dlwin.exe"],
            capture_output=True
        )
        log("DownLoader process terminated", "warn")
    except Exception:
        pass

def get_screen_size():
    """Get screen dimensions for off-screen positioning."""
    try:
        user32 = ctypes.windll.user32
        return user32.GetSystemMetrics(0), user32.GetSystemMetrics(1)
    except Exception:
        return 1920, 1080

def move_off_screen(window) -> None:
    """Move a window off-screen so user can't see it."""
    try:
        screen_w, screen_h = get_screen_size()
        window.move_window(
            x=screen_w + 100,
            y=screen_h + 100,
            width=800,
            height=600
        )
    except Exception:
        pass

def move_dialog_off_screen(dialog) -> None:
    """Move a dialog off-screen — smaller offset for child windows."""
    try:
        screen_w, screen_h = get_screen_size()
        dialog.move_window(
            x=screen_w + 100,
            y=screen_h + 100,
            width=500,
            height=400
        )
    except Exception:
        pass

# ─── Auto-elevate ─────────────────────────────────────────────────
def is_admin() -> bool:
    try:
        return bool(ctypes.windll.shell32.IsUserAnAdmin())
    except Exception:
        return False

def elevate() -> None:
    if not is_admin():
        log("Requesting elevation...")
        ctypes.windll.shell32.ShellExecuteW(
            None,
            "runas",
            sys.executable,
            " ".join(f'"{arg}"' for arg in sys.argv),
            None,
            1
        )
        sys.exit(0)

# ─── Main automation ──────────────────────────────────────────────
def run() -> None:
    elevate()

    # Step 1 — validate files
    log("Validating files...")
    if not os.path.exists(CSV_FILE_PATH):
        abort(f"Data file not found: {CSV_FILE_PATH}")
    if not os.path.exists(DOWNLOADER_PATH):
        abort(f"MetaStock DownLoader not found: {DOWNLOADER_PATH}")
    log("Files validated successfully")

    # Step 2 & 3 — launch or connect to DownLoader
    log("Launching or connecting to MetaStock DownLoader...")
    try:
        existing_windows = findwindows.find_elements(title_re=".*DownLoader.*")

        if existing_windows:
            log("DownLoader already running — connecting to existing instance...")
            app = Application(backend="win32").connect(title_re=".*DownLoader.*")
        else:
            log("Launching new DownLoader instance...")
            app = Application(backend="win32").start(
                DOWNLOADER_PATH,
                wait_for_idle=False
            )
            wait(3)

        timings.Timings.window_find_timeout = WINDOW_WAIT_TIMEOUT
        downloader = app.window(title_re=".*DownLoader.*")
        downloader.wait("visible", timeout=WINDOW_WAIT_TIMEOUT)

        # move off-screen immediately
        move_off_screen(downloader)
        wait(0.5)
        log("Connected to DownLoader window")
    except Exception as e:
        abort(f"Could not connect to DownLoader: {e}")

    # Step 4 — open Convert dialog via Tools menu
    log("Opening Convert dialog...")
    try:
        downloader.menu_select("Tools->Convert")
        wait(1)
    except Exception as e:
        abort(f"Could not open Convert dialog: {e}")

    # Step 5 — connect to Convert Securities dialog
    log("Connecting to Convert Securities dialog...")
    try:
        convert_dlg = app.window(title="Convert Securities")
        convert_dlg.wait("visible", timeout=WINDOW_WAIT_TIMEOUT)
        wait()
        # move off-screen after confirmed visible
        move_dialog_off_screen(convert_dlg)
        wait(0.3)
    except Exception as e:
        abort(f"Convert Securities dialog not found: {e}")

    # Step 6 — verify source file type is ASCII Text
    log("Verifying source file type...")
    try:
        source_combo = convert_dlg.child_window(
            title="ASCII Text", class_name="ComboBox"
        )
        source_combo.wait("visible", timeout=WINDOW_WAIT_TIMEOUT)
        current = source_combo.selected_text()
        if "ASCII" not in current:
            source_combo.select("ASCII Text")
            log("Source type set to ASCII Text")
        else:
            log("Source type already ASCII Text — skipping")
        wait()
    except Exception as e:
        abort(f"Could not verify source file type: {e}")

    # Step 7 — click Browse and select source file
    log(f"Setting source file: {CSV_FILE_PATH}")
    try:
        convert_dlg.child_window(
            title="&Browse...", class_name="Button"
        ).click()
        wait(2)

        file_dlg = app.window(title="Choose Source Files")
        file_dlg.wait("visible", timeout=WINDOW_WAIT_TIMEOUT)
        wait(0.5)
        move_dialog_off_screen(file_dlg)
        wait(0.5)

        file_name_edit = file_dlg.child_window(class_name="Edit")
        file_name_edit.wait("visible", timeout=WINDOW_WAIT_TIMEOUT)
        file_name_edit.set_text(CSV_FILE_PATH)
        wait(1)

        file_dlg.child_window(title="&Open", class_name="Button").click()
        wait(1)
        log("Source file set successfully")
    except Exception as e:
        abort(f"Could not set source file: {e}")

    # Step 8 — click Options button
    log("Opening conversion options...")
    try:
        convert_dlg.child_window(
            title="&Options...", class_name="Button"
        ).click()
        wait(1)

        options_dlg = app.window(title="Conversion Options")
        options_dlg.wait("visible", timeout=WINDOW_WAIT_TIMEOUT)
        wait(0.3)
        move_dialog_off_screen(options_dlg)
        wait(0.3)
        log("Conversion Options dialog opened")
    except Exception as e:
        abort(f"Could not open Options dialog: {e}")

    # Step 9 — set First Date and Last Date from file (UPDATED VERSION)
    log("Setting conversion date...")
    try:
        with open(CSV_FILE_PATH, "r") as f:
            first_line = f.readline().strip()
        raw_date = first_line.split(",")[2]  # YYMMDD
        target_year  = int("20" + raw_date[0:2])
        target_month = int(raw_date[2:4])
        target_day   = int(raw_date[4:6])
        log(f"Target date: {target_month}/{target_day}/{target_year}")

        def set_date_field(edit_control, month, day, year):
            log(f"Setting date to {month:02d}/{day:02d}/{year}")

            edit_control.set_focus()
            wait(0.5)

            # ── First: clear the entire field ─────────────────────
            # Select all text and delete to start fresh
            edit_control.type_keys("^a", with_spaces=True, set_foreground=False)
            wait(0.2)
            edit_control.type_keys("{DELETE}", with_spaces=True, set_foreground=False)
            wait(0.3)

            # ── Then: go to start and type each section ────────────
            edit_control.type_keys("{HOME}", with_spaces=True, set_foreground=False)
            wait(0.2)

            # type month — 2 digits auto-advances to day section
            edit_control.type_keys(f"{month:02d}", with_spaces=True, set_foreground=False)
            wait(0.3)

            # type day — 2 digits auto-advances to year section
            edit_control.type_keys(f"{day:02d}", with_spaces=True, set_foreground=False)
            wait(0.3)

            # type year — 4 digits
            edit_control.type_keys(str(year), with_spaces=True, set_foreground=False)
            wait(0.3)

            # Tab to confirm
            edit_control.type_keys("{TAB}", with_spaces=True, set_foreground=False)
            wait(0.2)

            try:
                current_text = edit_control.window_text()
                log(f"Date field now contains: '{current_text}'")
            except Exception:
                pass

        first_date = options_dlg.child_window(class_name="Edit", control_id=229)
        last_date = options_dlg.child_window(class_name="Edit", control_id=176)

        if not first_date.exists():
            abort("Could not find First Date field (control_id=229)")
        if not last_date.exists():
            abort("Could not find Last Date field (control_id=176)")

        log("Setting first date...")
        set_date_field(first_date, target_month, target_day, target_year)
        log(f"First date set: {target_month}/{target_day}/{target_year}")

        wait(0.5)

        log("Setting last date...")
        set_date_field(last_date, target_month, target_day, target_year)
        log(f"Last date set: {target_month}/{target_day}/{target_year}")

        log("Dates set successfully")
    except Exception as e:
        abort(f"Could not set date: {e}")

    # Step 10 — set Periodicity to Daily
    log("Setting periodicity to Daily...")
    try:
        options_dlg.child_window(
            title="&Daily", class_name="Button"
        ).click()
        wait()
        log("Periodicity set to Daily")
    except Exception as e:
        abort(f"Could not set periodicity: {e}")

    # Step 11 — click OK on Options
    log("Confirming options...")
    try:
        options_dlg.child_window(
            title="OK", class_name="Button"
        ).click()
        wait()
        log("Options confirmed")
    except Exception as e:
        abort(f"Could not confirm options: {e}")

    # Step 12 — click OK on Convert Securities
    log("Starting conversion...")
    try:
        convert_dlg.child_window(
            title="OK", class_name="Button"
        ).click()
        wait(CONVERSION_WAIT_TIME)
    except Exception as e:
        abort(f"Could not start conversion: {e}")

    # Step 13 — check Conversion Report with retry
    log("Checking conversion report...")
    try:
        report_dlg = None
        for attempt in range(3):
            try:
                report_dlg = app.window(title_re=".*Conversion Report.*")
                report_dlg.wait("visible", timeout=REPORT_WAIT_TIMEOUT)
                break
            except Exception:
                log(f"Report not found yet — retry {attempt + 1}/3...")
                wait(5)

        if report_dlg is None:
            abort("Conversion report did not appear after 3 attempts")

        # move report off-screen too
        move_dialog_off_screen(report_dlg)
        wait(0.3)

        status = ""
        try:
            status = report_dlg.child_window(
                title="Errors Occurred", class_name="Static"
            ).window_text()
            log(f"Conversion status: {status}")
        except Exception:
            pass

        try:
            list_box = report_dlg.child_window(
                class_name="ListBox", found_index=0
            )
            items = list_box.item_texts()
            log(f"Securities converted: {len(items)}")
        except Exception:
            pass

        report_dlg.child_window(title="Close", class_name="Button").click()

        if "Errors Occurred" in status:
            abort("Conversion completed with errors — check MetaStock logs")
        else:
            log("Conversion complete — all stocks updated", "success")

    except Exception as e:
        abort(f"Could not read conversion report: {e}")

    # Step 14 — close DownLoader cleanly
    log("Closing DownLoader...")
    try:
        # bring back on screen before closing so it closes cleanly
        downloader.move_window(x=0, y=0, width=800, height=600)
        wait(0.3)
        downloader.close()
        wait(1)
        log("DownLoader closed")
    except Exception:
        log("DownLoader did not close cleanly — force killing...")
        kill_downloader()

    log("SUCCESS", "success")
    sys.exit(0)


if __name__ == "__main__":
    run()