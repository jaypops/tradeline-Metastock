from pywinauto import Application
from pywinauto import findwindows

# prints ALL open window titles
elements = findwindows.find_elements(visible_only=True)
for e in elements:
    if e.name:
        print(e.name)

