#!/bin/bash
# Helper script to load environment variables from .env

if [ -f .env ]; then
    echo "📦 Loading environment variables from .env..."
    export $(cat .env | grep -v '^#' | grep -v '^$' | xargs)
    echo "✅ Environment loaded!"
    echo ""
    
    if [ "$DEMO_MODE" = "true" ]; then
        echo "⚠️  DEMO_MODE is enabled (no API key needed)"
    elif [ "$OPENAI_API_KEY" = "sk-your-new-key-here" ]; then
        echo "⚠️  WARNING: You need to add your real API key to .env"
        echo "   Or use: DEMO_MODE=true"
    else
        echo "✅ OpenAI API key is set"
    fi
else
    echo "❌ .env file not found!"
    echo "   Create one from .env.example"
fi

