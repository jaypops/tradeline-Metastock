from pywinauto import Application

app = Application(backend="win32").connect(title="Convert Securities")
dlg = app.window(title="Convert Securities")
dlg.print_control_identifiers()