#!/bin/bash

# Start Backend Server
echo "🚀 Starting Code-Solver Agent Backend..."

# Check if in correct directory
if [ ! -d "backend" ]; then
    echo "❌ Error: backend directory not found. Please run from project root."
    exit 1
fi

# Activate virtual environment
if [ -d "venv" ]; then
    echo "📦 Activating virtual environment..."
    source venv/bin/activate
else
    echo "⚠️  Virtual environment not found. Creating one..."
    python -m venv venv
    source venv/bin/activate
    echo "📦 Installing dependencies..."
    pip install -r requirements.txt
fi

# Load environment variables
if [ -f ".env" ]; then
    echo "📦 Loading environment variables..."
    export $(cat .env | grep -v '^#' | grep -v '^$' | xargs)
fi

# Check for OpenAI API key or demo mode
if [ -z "$OPENAI_API_KEY" ] && [ "$DEMO_MODE" != "true" ]; then
    echo "⚠️  Warning: OPENAI_API_KEY not set and DEMO_MODE not enabled!"
    echo "   Option 1: Set API key in .env file"
    echo "   Option 2: Use demo mode: DEMO_MODE=true ./start-backend.sh"
    exit 1
fi

# Create runs directory if it doesn't exist
mkdir -p runs

# Start the server
echo "✅ Starting FastAPI server on http://localhost:8000"
if [ "$DEMO_MODE" = "true" ]; then
    echo "⚠️  Running in DEMO MODE (no API costs)"
fi
cd backend
python api.py

