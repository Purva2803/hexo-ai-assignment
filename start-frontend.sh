#!/bin/bash

# Start Frontend Server
echo "🎨 Starting Code-Solver Agent Frontend..."

# Check if in correct directory
if [ ! -d "frontend" ]; then
    echo "❌ Error: frontend directory not found. Please run from project root."
    exit 1
fi

cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    
    if [ $? -ne 0 ]; then
        echo "❌ Error: npm install failed"
        exit 1
    fi
fi

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 16+"
    exit 1
fi

echo "✅ Starting Vite dev server on http://localhost:3000"
echo "📡 API configured to connect to: http://localhost:8000"
echo ""
echo "⚠️  Make sure backend is running! (./start-backend.sh in another terminal)"
echo ""

npm run dev

