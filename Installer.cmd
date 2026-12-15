@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
    python installer.py %*
) else (
    py -3 installer.py %*
)
if errorlevel 1 echo Installation interrompue. Consultez le depannage de docs/wifi.md.
pause
