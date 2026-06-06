from pywinauto import Application

app = Application(backend="win32").connect(title_re=".*Convert.*")
dlg = app.window(title_re=".*Convert.*")
dlg.print_control_identifiers()