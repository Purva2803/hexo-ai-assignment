"""FastAPI server for the Code-Solver Agent."""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import (
    GenerateSolutionRequest, 
    GenerateSolutionResponse, 
    RunLog, 
    EvaluationMetrics,
    BatchEvaluationRequest,
    BatchEvaluationResponse
)
from solver import CodeSolver

app = FastAPI(
    title="Code-Solver Agent API",
    description="API for generating and testing Python solutions",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize solver (with demo mode support)
demo_mode = os.getenv("DEMO_MODE", "false").lower() == "true"
if demo_mode:
    print("⚠️  API running in DEMO MODE - no OpenAI API calls")
solver = CodeSolver(demo_mode=demo_mode)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "message": "Code-Solver Agent API",
        "status": "running",
        "endpoints": ["/generate_solution", "/results/{id}"]
    }


@app.post("/generate_solution", response_model=GenerateSolutionResponse)
async def generate_solution(request: GenerateSolutionRequest):
    """
    Generate a solution for a coding problem and run test cases.
    
    Args:
        request: Problem statement and test cases
        
    Returns:
        Solution code, test results, and score
    """
    try:
        result = solver.solve_problem(request.problem, request.test_cases, model=request.model)
        return GenerateSolutionResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/results/{run_id}", response_model=RunLog)
async def get_results(run_id: int):
    """
    Retrieve previous run log by ID.
    
    Args:
        run_id: The run ID to retrieve
        
    Returns:
        Complete run log
    """
    log = solver.get_run_log(run_id)
    
    if log is None:
        raise HTTPException(status_code=404, detail=f"Run {run_id} not found")
    
    return RunLog(**log)


@app.get("/results")
async def list_results():
    """List all available run IDs."""
    runs_dir = solver.runs_dir
    run_files = sorted(runs_dir.glob("run_*.json"))
    
    runs = []
    for run_file in run_files:
        try:
            run_id = int(run_file.stem.split("_")[1])
            import json
            with open(run_file, 'r') as f:
                log = json.load(f)
            runs.append({
                "run_id": run_id,
                "problem": log.get("problem_text", "")[:100],
                "score": log.get("score", 0.0)
            })
        except (IndexError, ValueError):
            continue
    
    return {"runs": runs}


@app.post("/evaluate_batch", response_model=BatchEvaluationResponse)
async def evaluate_batch(request: BatchEvaluationRequest):
    """
    Evaluate agent on a batch of problems.
    
    Args:
        request: Batch of problems with test cases
        
    Returns:
        Aggregate evaluation results with score
    """
    try:
        # Convert Pydantic models to dicts for solver
        problems = [
            {
                "problem": p.problem,
                "test_cases": p.test_cases
            }
            for p in request.problems
        ]
        
        result = solver.evaluate_batch(problems, request.pass_threshold, model=request.model)
        return BatchEvaluationResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

