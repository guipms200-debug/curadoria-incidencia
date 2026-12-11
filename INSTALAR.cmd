@echo off
setlocal
cd /d "%~dp0"
echo Preparando a curadoria neste computador...
python -c "import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)"
if errorlevel 1 (
  echo Instale o Python 3.12 ou mais recente e marque Add Python to PATH.
  pause
  exit /b 1
)
if not exist ".venv\Scripts\python.exe" python -m venv .venv
if errorlevel 1 goto erro
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 goto erro
where codex >nul 2>nul
if errorlevel 1 (
  call npm install -g @openai/codex
  if errorlevel 1 goto erro
)
echo Entre na sua conta ChatGPT se o Codex solicitar.
call codex login
if errorlevel 1 goto erro
echo Pronto. Abra INICIAR-PAINEL.cmd para comecar.
pause
exit /b 0
:erro
echo A instalacao parou. Confira a mensagem acima antes de continuar.
pause
exit /b 1
