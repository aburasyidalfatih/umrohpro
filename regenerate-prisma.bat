@echo off
echo ========================================
echo Regenerating Prisma Client
echo ========================================
echo.

echo Step 1: Stopping any node processes...
taskkill /F /IM node.exe /T 2>nul
timeout /t 2 /nobreak >nul

echo Step 2: Cleaning .prisma folder...
if exist "node_modules\.prisma" (
    rmdir /s /q "node_modules\.prisma"
    echo .prisma folder removed
) else (
    echo .prisma folder not found
)

echo.
echo Step 3: Generating Prisma Client...
call npx prisma generate

echo.
echo ========================================
echo Done! You can now run: npm run dev
echo ========================================
pause
