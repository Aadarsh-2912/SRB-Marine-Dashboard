@echo off
echo 🚀 Running Database Setup Script...
echo.

cd /d "%~dp0"
node setup-database.js

echo.
echo ✅ Setup script completed!
pause 