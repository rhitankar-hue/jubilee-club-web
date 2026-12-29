@echo off
title Jubilee Club Local Server
echo Starting local web server at http://localhost:8080/ ...
echo Press Ctrl+C in this window to stop the server.
echo.
start "" "http://localhost:8080/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-server.ps1"
