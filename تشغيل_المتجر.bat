@echo off
chcp 65001 >nul
echo ========================================================
echo        تشغيل متجر عطور نجد - Atour Najd
echo ========================================================
echo.

echo 1. جاري تشغيل الخادم الخلفي (Backend API) على المنفذ 5184...
start "Najd Backend API" cmd /k "cd /d %~dp0backend && dotnet run --urls http://localhost:5184"

timeout /t 3 >nul

echo 2. جاري تشغيل الواجهة الأمامية (Frontend) على المنفذ 5173...
start "Najd Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 3 >nul

echo.
echo ========================================================
echo تم تشغيل المشروع بنجاح!
echo المتجر: http://localhost:5173
echo لوحة التحكم: http://localhost:5173/admin
echo الباك إند API: http://localhost:5184/swagger
echo ========================================================
start http://localhost:5173
pause
