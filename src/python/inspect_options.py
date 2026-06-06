from pywinauto import Application

app = Application(backend="win32").connect(title_re=".*Conversion Options.*|.*Options.*")
dlg = app.top_window()
print("Title:", dlg.window_text())
dlg.print_control_identifiers()