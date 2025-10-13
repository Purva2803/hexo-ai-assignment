#!/bin/bash

# Start Both Backend and Frontend
echo "🚀 Code-Solver Agent - Full Stack Startup"
echo "=========================================="
echo ""

# Check dependencies
echo "🔍 Checking prerequisites..."

# Check Python
if ! command -v python &> /dev/null; then
    echo "❌ Python not found. Please install Python 3.8+"
    exit 1
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 16+"
    exit 1
fi

echo "✅ Python: $(python --version)"
echo "✅ Node.js: $(node --version)"
echo ""

# Backend setup
echo "📦 Setting up backend..."
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

# Load env
if [ -f ".env" ]; then
    export $(cat .env | grep -v '^#' | grep -v '^$' | xargs)
fi

# Frontend setup
echo "📦 Setting up frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Installing npm packages..."
    npm install
fi
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "=========================================="
echo "🚀 Starting Applications..."
echo "=========================================="
echo ""

# Start backend in background
echo "🐍 Starting Backend (http://localhost:8000)..."
cd backend
python api.py > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 3

# Start frontend
echo "⚛️  Starting Frontend (http://localhost:3000)..."
echo ""
echo "📝 Backend PID: $BACKEND_PID"
echo "📝 Backend logs: backend.log"
echo ""
echo "⚠️  Press Ctrl+C to stop both servers"
echo ""

cd frontend
npm run dev

# Cleanup on exit
trap "echo ''; echo '🛑 Shutting down...'; kill $BACKEND_PID 2>/dev/null; exit" INT TERM

