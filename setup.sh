#!/bin/bash

# FitTrack AI - Setup Script
# Run this after cloning the repository

echo "🚀 Setting up FitTrack AI..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Install Expo packages
echo "📦 Installing Expo SQLite..."
npx expo install expo-sqlite

echo "📦 Installing AsyncStorage..."
npx expo install @react-native-async-storage/async-storage

echo "📦 Installing File System..."
npx expo install expo-file-system

# Create necessary directories (in case they don't exist)
echo "📁 Creating directory structure..."
mkdir -p src/components/workout
mkdir -p src/screens/onboarding
mkdir -p src/screens/workout
mkdir -p app/\(onboarding\)
mkdir -p app/\(workout\)

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Run 'npm start' to start the development server"
echo "2. Read docs/QUICKSTART.md for implementation guide"
echo "3. Check docs/TASKS.md for the full roadmap"
echo ""
echo "Happy coding! 💪"
