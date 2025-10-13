#!/bin/bash

echo "🚀 Code-Solver Agent - Quick Demo Test"
echo "======================================"
echo ""
echo "This script will test the application in DEMO MODE"
echo "No OpenAI API key required!"
echo ""

# Check Python
if ! command -v python &> /dev/null; then
    echo "❌ Python not found. Please install Python 3.8+"
    exit 1
fi

echo "✅ Python found: $(python --version)"
echo ""

# Check dependencies
echo "📦 Checking Python dependencies..."
pip show fastapi > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

echo "✅ Dependencies ready"
echo ""

# Create runs directory
mkdir -p runs

# Test CLI
echo "🧪 Testing CLI in demo mode..."
echo ""
echo "Test 1: Reverse String"
echo "----------------------"
cd backend
python agent.py --demo \
  --problem "Reverse a string" \
  --test-cases '[[["hello"], "olleh"]]'

echo ""
echo ""
echo "Test 2: Sum Numbers"
echo "-------------------"
python agent.py --demo \
  --problem "Add two numbers" \
  --test-cases '[[[1,2],3], [[5,7],12]]'

echo ""
echo ""
echo "✅ CLI Tests Complete!"
echo ""
echo "📚 Check the logs in runs/ directory"
echo "🌐 To test the web UI:"
echo "   Terminal 1: DEMO_MODE=true python backend/api.py"
echo "   Terminal 2: cd frontend && npm run dev"
echo "   Open: http://localhost:3000"
echo ""
echo "📖 Read README.md for more info"

