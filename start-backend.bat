@echo off
echo ============================================
echo   TestGen AI Backend - http://localhost:8000
echo   API Docs - http://localhost:8000/docs
echo   Press Ctrl+C to stop
echo ============================================
echo.
cd /d "%~dp0"
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
pause
