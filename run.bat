@echo off
echo ===================================================
echo   Đang build giao diện Frontend (ReactJS)...
echo ===================================================
cd frontend
call npm install
call npm run build
cd ..

echo.
echo ===================================================
echo   Đang khởi động Server Backend (Golang)...
echo ===================================================
cd backend
go run main.go

pause
