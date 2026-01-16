@echo off
REM FitTrack AI - Setup Script for Windows
REM Run this after cloning the repository

echo 🚀 Setting up FitTrack AI...

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

REM Install Expo packages
echo 📦 Installing Expo SQLite...
call npx expo install expo-sqlite

echo 📦 Installing AsyncStorage...
call npx expo install @react-native-async-storage/async-storage

echo 📦 Installing File System...
call npx expo install expo-file-system

REM Create necessary directories
echo 📁 Creating directory structure...
if not exist "src\components\workout" mkdir src\components\workout
if not exist "src\screens\onboarding" mkdir src\screens\onboarding
if not exist "src\screens\workout" mkdir src\screens\workout
if not exist "app\(onboarding)" mkdir "app\(onboarding)"
if not exist "app\(workout)" mkdir "app\(workout)"

echo.
echo ✅ Setup complete!
echo.
echo Next steps:
echo 1. Run 'npm start' to start the development server
echo 2. Read docs/QUICKSTART.md for implementation guide
echo 3. Check docs/TASKS.md for the full roadmap
echo.
echo Happy coding! 💪
pause
