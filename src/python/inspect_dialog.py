from pywinauto import Application

app = Application(backend="win32").connect(title="Choose Source Files")
dlg = app.window(title="Choose Source Files")
dlg.print_control_identifiers()