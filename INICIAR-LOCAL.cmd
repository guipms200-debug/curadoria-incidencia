@echo off
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" ponte.py --local
) else (
  python ponte.py --local
)
if errorlevel 1 pause
