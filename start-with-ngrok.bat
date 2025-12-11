@echo off
echo 🚀 Starting VNPay Sandbox with Ngrok...
echo.

REM Check if ngrok is installed
where ngrok >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Ngrok not found! Please install ngrok first:
    echo 📥 Download from: https://ngrok.com/download
    echo 🍫 Or use chocolatey: choco install ngrok
    pause
    exit /b 1
)

echo ✅ Ngrok found!
echo.

REM Start ngrok in background
echo 🌐 Starting ngrok tunnel for port 8080...
start "Ngrok Tunnel" ngrok http 8080

echo.
echo ⏳ Waiting for ngrok to start...
timeout /t 5 /nobreak >nul

echo.
echo 📋 Next steps:
echo 1. Check ngrok terminal for your public URL (https://xxxxx.ngrok-free.app)
echo 2. Update VNPAY_RETURN_URL in .env file with your ngrok URL
echo 3. Restart your backend server
echo 4. Test VNPay payment!
echo.
echo 🏦 VNPay Test Data:
echo Card: 9704198526191432198
echo Name: NGUYEN VAN A
echo Date: 07/15
echo Pass: 123456
echo.
pause