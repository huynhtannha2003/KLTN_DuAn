@echo off
echo 🚀 VNPay Sandbox - Auto Setup Tunnel
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found! Please install Node.js first
    pause
    exit /b 1
)

echo ✅ Node.js found!

REM Check if localtunnel is installed
where lt >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo 📦 Installing LocalTunnel...
    npm install -g localtunnel
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install LocalTunnel
        pause
        exit /b 1
    )
)

echo ✅ LocalTunnel ready!
echo.

REM Start tunnel with fixed subdomain
echo 🌐 Starting tunnel for VNPay...
echo 📋 URL will be: https://vnpay-test.loca.lt
echo.

start "VNPay Tunnel" lt --port 8080 --subdomain vnpay-test

echo ⏳ Waiting for tunnel to start...
timeout /t 3 /nobreak >nul

echo.
echo 🎯 Next steps:
echo 1. Update .env file:
echo    VNPAY_RETURN_URL=https://vnpay-test.loca.lt/api/vnpay/return
echo.
echo 2. Restart your backend server
echo.
echo 3. Test VNPay payment!
echo.
echo 🏦 VNPay Test Data:
echo Card: 9704198526191432198
echo Name: NGUYEN VAN A  
echo Date: 07/15
echo Pass: 123456
echo.
echo ⚠️  Keep this window open while testing VNPay
pause