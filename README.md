# Code-Solver Agent Platform

A full-stack AI-powered coding agent that generates Python solutions, runs test cases, and provides detailed execution logs. Built for automated problem-solving and code generation.

## Table of Contents

- [Features](#features)
- [Quick Start](#quick-start)
- [Demo Mode](#demo-mode)
- [Running the Application](#running-the-application)
- [Usage](#usage)
- [How It Works](#how-it-works)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Testing](#testing)
- [Tech Stack](#tech-stack)

---

## Features

### Backend (FastAPI + OpenAI)
- **AI Solution Generation**: Uses GPT-3.5-turbo or selected models to generate Python solutions
- **Demo Mode**: Run without API key for testing and development
- **Automated Testing**: Executes test cases via subprocess
- **Batch Evaluation**: Run agent on multiple problems, calculate aggregate score (e.g., "7/10 problems solved = 70%")
- **Evaluation Metrics**: Tracks total tests, passed tests, pass rate, and accuracy per problem
- **Detailed Logging**: Saves complete run history with LLM trajectories
- **REST API**: Easy integration with frontend or external tools
- **CLI Tool**: Direct command-line usage for quick testing

### Frontend (React + Vite + TailwindCSS)
- **Clean Interface**: Modern code editor theme with Inter and JetBrains Mono fonts
- **Problem Input**: Text editor for problem statements and test cases
- **Real-time Results**: View generated code and test results instantly
- **Test Results Table**: Clean display of inputs, outputs, and pass/fail status
- **History View**: Browse previous runs with expandable details
- **Responsive Design**: Works on desktop and mobile

---

## Quick Start

### Prerequisites

- **Python 3.8 - 3.12** (⚠️ Python 3.13+ not yet supported due to dependency compatibility)
- Node.js 16+
- OpenAI API Key (optional - can use Demo Mode)

### Option 1: Demo Mode (No API Key Required)

Run the app without any OpenAI account or API key. Perfect for testing, development, and demonstrations.

```bash
# Set up virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
cd frontend && npm install && cd ..

# Create .env file
echo "DEMO_MODE=true" > .env

# Start backend (Terminal 1)
./start-backend.sh

# Start frontend (Terminal 2)
./start-frontend.sh
```

Open http://localhost:3000 and start testing!

### Option 2: With OpenAI API (Real AI)

For actual AI-powered code generation using GPT-3.5-turbo.

```bash
# Set up virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
cd frontend && npm install && cd ..

# Create .env file with your API key
cat > .env << EOF
DEMO_MODE=false
OPENAI_API_KEY=your-api-key-here
EOF

# Start servers
./start-backend.sh    # Terminal 1
./start-frontend.sh   # Terminal 2
```


---

## Demo Mode

### What is Demo Mode?

Demo Mode lets you test the Code-Solver Agent **without an OpenAI API key**. Perfect for:
- Testing the application logic and features
- Avoiding API costs during development
- Quick demos and presentations
- Anyone who wants to try the app without signing up for OpenAI

### Demo Mode Features

- **Works without API key**: No OpenAI account needed
- **No API costs**: Completely free
- **Mock solutions**: Pattern-matched responses for common problems
- **Full testing**: All features work (execution, logs, UI)

### Supported Demo Problems

1. **Reverse String**: "Reverse a string" → Works
2. **Sum/Add Numbers**: "Add two numbers" → Works
3. **Factorial**: "Calculate factorial" → Works
4. **Palindrome**: "Check palindrome" → Works
5. **Other problems**: Returns generic template

### How to Use Demo Mode

**Environment Variable:**
```bash
export DEMO_MODE=true
./start-backend.sh
```

**CLI Flag:**
```bash
python backend/agent.py --demo \
  --problem "Reverse a string" \
  --test-cases '[[["hello"], "olleh"]]'
```

**Inline Command:**
```bash
DEMO_MODE=true python backend/api.py
```

### Demo Mode vs AI Mode

| Feature | Demo Mode | AI Mode |
|---------|-----------|---------|
| API Key Required | No | Yes |
| Supported Problems | Common patterns | Any problem |
| Solution Quality | Template-based | AI-generated |
| Internet Required | No | Yes |
| Good For | Testing, demos, development | Production, custom problems |

---

## Running the Application

### Using Helper Scripts (Recommended)

**Terminal 1 - Start Backend:**
```bash
./start-backend.sh
```
Server runs on: http://localhost:8000

**Terminal 2 - Start Frontend:**
```bash
./start-frontend.sh
```
Frontend runs on: http://localhost:3000

### All-in-One Script

```bash
./START_FULL_APP.sh
```
Starts both servers automatically. Press Ctrl+C to stop both.

### Manual Start

**Backend:**
```bash
source venv/bin/activate
cd backend
python api.py
```

**Frontend:**
```bash
cd frontend
npm run dev
```

### What's Running Where

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React UI |
| Backend API | http://localhost:8000 | FastAPI server |
| API Docs | http://localhost:8000/docs | Swagger UI |

---

## Usage

### Web Interface

1. Open http://localhost:3000 in your browser
2. Enter your coding problem
3. Add test cases in JSON format: `[[[input], expected_output], ...]`
4. Click "Generate Solution"
5. View results, code, and test outcomes
6. Browse history in the "History" tab

**Example Problems:**

- **Reverse String**: `[[["hello"], "olleh"]]`
- **Sum Numbers**: `[[[1, 2], 3], [[5, 7], 12]]`
- **Factorial**: `[[[5], 120], [[3], 6]]`

### CLI Tool

```bash
source venv/bin/activate
cd backend

# With demo mode (no API key)
python agent.py --demo \
  --problem "Reverse a string" \
  --test-cases '[[["hello"], "olleh"], [["world"], "dlrow"]]'

# With API key (real AI)
python agent.py \
  --problem "Given two numbers, return their sum." \
  --test-cases '[[[1,2],3], [[5,7],12]]'
```

### API Endpoints

#### POST `/generate_solution`
Generate and test a solution.

**Request:**
```json
{
  "problem": "Given two numbers, return their sum.",
  "test_cases": [[[1, 2], 3], [[5, 7], 12]]
}
```

**Response:**
```json
{
  "id": 1,
  "solution_code": "import json\nimport argparse\n...",
  "results": [
    {
      "input": "[1, 2]",
      "expected_output": "3",
      "output": "3",
      "passed": true
    }
  ],
  "score": 1.0,
  "test_cases_generated": false,
  "error": null
}
```

#### GET `/results/{id}`
Retrieve a specific run log.

#### GET `/results`
List all runs with summaries.

#### POST `/evaluate_batch`
Evaluate agent on multiple problems and calculate aggregate score.

**Request:**
```json
{
  "problems": [
    {
      "problem": "Reverse a string",
      "test_cases": [[["hello"], "olleh"], [["world"], "dlrow"]]
    },
    {
      "problem": "Add two numbers",
      "test_cases": [[[1, 2], 3], [[5, 7], 12]]
    }
  ],
  "pass_threshold": 0.8
}
```

**Response:**
```json
{
  "total_problems": 2,
  "solved_problems": 2,
  "failed_problems": 0,
  "evaluation_score": 100.0,
  "average_test_pass_rate": 1.0,
  "results": [
    {
      "problem_number": 1,
      "problem_text": "Reverse a string",
      "score": 1.0,
      "passed_tests": 2,
      "total_tests": 2,
      "solved": true,
      "error": null
    }
  ]
}
```

---

## How It Works

### Architecture Flow

1. **Problem Input**: User provides problem statement and test cases via web UI or CLI
2. **Solution Generation**: 
   - **Demo Mode**: Pattern-matched Python solutions for common problems
   - **AI Mode**: GPT-3.5-turbo or selected models generates custom Python solutions
3. **Test Execution**: Generated code runs via subprocess with each test case
4. **Result Processing**: Compares actual output with expected output, calculates pass rate
5. **Logging**: Saves complete run data to `runs/run_<id>.json` including:
   - Problem text
   - Generated code
   - Test results
   - LLM conversation (AI mode only)
6. **Display**: Shows results in UI with code, test table, and score percentage

### Log Format

Each run creates a JSON log in `runs/`:

```json
{
  "run_id": 1,
  "problem_text": "Reverse a string",
  "solution_code": "import json\nimport argparse\n...",
  "test_cases": [
    {
      "input": "[\"hello\"]",
      "expected_output": "\"olleh\"",
      "output": "\"olleh\"",
      "passed": true
    }
  ],
  "score": 1.0,
  "error": null,
  "llm_trajectory": [
    {
      "role": "user",
      "content": "You are a Python coding assistant...",
      "timestamp": "2025-10-12T10:30:00"
    }
  ]
}
```

---

## Configuration

### Backend Configuration

**Environment Variables (.env file):**
```bash
# Demo mode (no API key required)
DEMO_MODE=true

# OR with OpenAI API
DEMO_MODE=false
OPENAI_API_KEY=sk-your-api-key-here
```

**Server Settings:**
- Port: 8000 (change in `backend/api.py`)
- Model: GPT-3.5-turbo (change in `backend/solver.py`)
- Timeout: 5 seconds per test case

### Frontend Configuration

**Environment Variables (frontend/.env):**
```bash
VITE_API_BASE=http://localhost:8000
```

**Development Server:**
- Port: 3000 (change in `frontend/vite.config.js`)
- Fonts: Inter (UI) and JetBrains Mono (code)

### Virtual Environment Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (macOS/Linux)
source venv/bin/activate

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Deactivate when done
deactivate
```

---

## Troubleshooting

### Python Version Issues

**Error:** `pip install` fails or dependency conflicts

**Solution:** Use Python 3.8 - 3.12 (Python 3.13+ not supported yet)

```bash
# Check your Python version
python --version

# If you have Python 3.13+, install Python 3.12
# On macOS:
brew install python@3.12
python3.12 -m venv venv
source venv/bin/activate

# On Windows:
# Download Python 3.12 from python.org

# Then install requirements
pip install -r requirements.txt
```

### "OpenAI API key not found"

**Solution:** Use Demo Mode or set API key
```bash
# Option 1: Use Demo Mode
echo "DEMO_MODE=true" > .env

# Option 2: Add API key
echo "OPENAI_API_KEY=your-key-here" > .env
```

### "Connection refused" in frontend

**Check:**
- Backend is running on port 8000: `curl http://localhost:8000`
- CORS is enabled in `backend/api.py` (already configured)
- Frontend .env has correct API base URL

### "Module not found"

**Solution:** Install dependencies
```bash
# Backend - use virtual environment
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### "Port already in use"

**Port 8000 (Backend):**
```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9

# Or change port in backend/api.py
```

**Port 3000 (Frontend):**
```bash
# Frontend will ask to use 3001 instead
# Or change in frontend/vite.config.js
```

### Test cases failing

**Common issues:**
- Incorrect format: Use `[[[input_args], expected_output], ...]`
- Type mismatch: String "3" vs number 3
- JSON parsing: Ensure inputs are JSON-serializable

**Example:**
```javascript
// Wrong
[["hello", "olleh"]]

// Correct
[[["hello"], "olleh"]]
```

### Virtual environment not activating

```bash
# Create new venv
rm -rf venv
python -m venv venv

# Activate
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows
```

---

## Testing

### CLI Testing

```bash
source venv/bin/activate
cd backend

# Test with demo mode
python agent.py --demo \
  --problem "Return the larger of two numbers" \
  --test-cases '[[[5,3],5],[[2,8],8]]'

# Test with AI mode (requires API key)
python agent.py \
  --problem "Reverse a string" \
  --test-cases '[[["hello"],"olleh"]]'
```

### Batch Evaluation

Evaluate your agent on a set of multiple problems to calculate an aggregate score. This is useful for benchmarking and assessment.

**Important Distinction:**
- **Single Problem Metrics** (per-request): When you submit ONE problem, you get test-level accuracy (e.g., "75% of test cases passed")
- **Batch Evaluation Score** (aggregate): When you run evaluation on MULTIPLE problems, you get problem-level accuracy (e.g., "7 out of 10 problems solved = 70% score")

For example, if you have 10 evaluation problems:
- A problem is considered "solved" if it passes ≥ 80% of its test cases (configurable via `--threshold`)
- Your final **Evaluation Score** = `(Problems Solved / Total Problems) × 100`

**Evaluation Set Format:**

Create a JSON file (e.g., `evaluation_set.json`) with an array of problems:

```json
[
  {
    "problem": "Write a function that reverses a string.",
    "test_cases": [
      [["hello"], "olleh"],
      [["world"], "dlrow"],
      [["python"], "nohtyp"]
    ]
  },
  {
    "problem": "Write a function that adds two numbers.",
    "test_cases": [
      [[5, 3], 8],
      [[10, 20], 30],
      [[0, 0], 0]
    ]
  }
]
```

**Run Batch Evaluation (CLI):**

```bash
source venv/bin/activate
cd backend


# Run evaluation with API key
python evaluate.py --eval-file evaluation_set.json --threshold 0.8

# Custom output file
python evaluate.py --eval-file evaluation_set.json --output my_results.json
```

**Options:**
- `--eval-file`: Path to evaluation set JSON file (required)
- `--threshold`: Pass threshold (0.0-1.0, default 0.8). Problem is "solved" if score ≥ threshold
- `--output`: Output file for detailed report (default: `evaluation_report.json`)
- `--demo`: Run in demo mode (no API key required)

**Evaluation Metrics:**

The evaluation calculates:
- **Total Problems**: Number of problems in evaluation set
- **Solved Problems**: Problems with score ≥ threshold
- **Evaluation Score**: `(Solved Problems / Total Problems) × 100`
- **Average Test Pass Rate**: Average pass rate across all problems

**Example Output:**

```
============================================================
BATCH EVALUATION: 10 problems
Pass threshold: 80.0%
============================================================

Problem 1/10:
  You are given a string `expression` consisting of characters including parent...
  ✓ SOLVED - Score: 100.0%

Problem 2/10:
  You are given a list of integers `numbers`. Your task is to implement a func...
  ✗ FAILED - Score: 60.0%

...

============================================================
EVALUATION COMPLETE
============================================================
Problems Solved: 7/10
Evaluation Score: 70.0%
Average Test Pass Rate: 78.5%
============================================================

Detailed report saved to: evaluation_report.json
```

**Batch Evaluation API Endpoint:**

```bash
curl -X POST http://localhost:8000/evaluate_batch \
  -H "Content-Type: application/json" \
  -d '{
    "problems": [
      {
        "problem": "Reverse a string",
        "test_cases": [[["hello"], "olleh"]]
      }
    ],
    "pass_threshold": 0.8
  }'
```

**Response:**

```json
{
  "total_problems": 10,
  "solved_problems": 7,
  "failed_problems": 3,
  "evaluation_score": 70.0,
  "average_test_pass_rate": 0.785,
  "results": [
    {
      "problem_number": 1,
      "problem_text": "Write a function...",
      "score": 1.0,
      "passed_tests": 10,
      "total_tests": 10,
      "solved": true,
      "error": null
    }
  ]
}
```

### API Testing

```bash
# Health check
curl http://localhost:8000/

# Generate solution
curl -X POST http://localhost:8000/generate_solution \
  -H "Content-Type: application/json" \
  -d '{"problem":"Add two numbers","test_cases":[[[1,2],3]]}'

# Get specific run
curl http://localhost:8000/results/1

# List all runs
curl http://localhost:8000/results
```

### Frontend Testing

1. Open http://localhost:3000
2. Click example buttons (Reverse String, Sum Numbers, Factorial)
3. Click "Generate Solution"
4. Verify results display correctly
5. Check History tab for past runs
6. Verify logs created in `runs/` directory

### Example Test Cases Format

```javascript
// Single argument (string)
[[["hello"], "olleh"]]

// Multiple arguments (two numbers)
[[[1, 2], 3], [[5, 7], 12], [[10, -5], 5]]

// Single argument (array)
[[[[1,2,3]], 6], [[[4,5]], 9]]

// Multiple test cases
[
  [["hello"], "olleh"],
  [["world"], "dlrow"],
  [["python"], "nohtyp"]
]

// Complex input
[[[{"a": 1, "b": 2}], 3]]
```

---

## Tech Stack

**Backend:**
- Python 3.10+
- FastAPI (web framework)
- Uvicorn (ASGI server)
- OpenAI SDK (GPT-3.5-turbo)
- Pydantic (data validation)

**Frontend:**
- React 18
- Vite (build tool)
- TailwindCSS (styling)
- Axios (HTTP client)
- Inter font (UI text)
- JetBrains Mono font (code)

**Infrastructure:**
- Subprocess execution for test isolation
- JSON file-based storage
- Virtual environment for Python isolation
- npm for JavaScript dependencies

## Quick Reference

### Start Demo Mode:
```bash
DEMO_MODE=true ./start-backend.sh
```

### Start Real AI Mode:
```bash
export OPENAI_API_KEY='your-key'
./start-backend.sh
```

### Test CLI Demo:
```bash
python backend/agent.py --demo \
  --problem "Reverse a string" \
  --test-cases '[[["hello"], "olleh"]]'
```

### Accessing the App:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

