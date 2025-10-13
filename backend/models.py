"""Pydantic models for request/response validation."""
from typing import List, Tuple, Any, Optional
from pydantic import BaseModel


class TestCaseResult(BaseModel):
    """Result of a single test case execution."""
    input: str
    expected_output: str
    output: str
    passed: bool


class GenerateSolutionRequest(BaseModel):
    """Request body for /generate_solution endpoint."""
    problem: str
    test_cases: List[List[Any]]  # Format: [[[input_args], expected_output], ...]
    model: str = "gpt-3.5-turbo"  # OpenAI model to use


class EvaluationMetrics(BaseModel):
    """Evaluation metrics for the solution."""
    total_tests: int
    passed_tests: int
    failed_tests: int
    pass_rate: float  # 0.0 to 1.0
    accuracy: float   # Same as pass_rate (0.0 to 1.0)
    

class AgentAttempt(BaseModel):
    """Log of a single agent attempt."""
    attempt: int
    score: float
    passed_tests: int
    total_tests: int


class GenerateSolutionResponse(BaseModel):
    """Response for /generate_solution endpoint."""
    id: int
    solution_code: str
    results: List[TestCaseResult]
    score: float
    evaluation_metrics: EvaluationMetrics
    agent_attempts: List[AgentAttempt]
    test_cases_generated: bool
    error: Optional[str] = None


class RunLog(BaseModel):
    """Complete log of a solver run."""
    run_id: int
    problem_text: str
    solution_code: str
    test_cases: List[TestCaseResult]
    score: float
    evaluation_metrics: EvaluationMetrics
    error: Optional[str]
    llm_trajectory: List[dict]


class EvaluationProblem(BaseModel):
    """Single problem in evaluation set."""
    problem: str
    test_cases: List[List[Any]]


class BatchEvaluationRequest(BaseModel):
    """Request for batch evaluation."""
    problems: List[EvaluationProblem]
    pass_threshold: float = 0.8  # Consider problem solved if >= 80% tests pass
    model: str = "gpt-3.5-turbo"  # OpenAI model to use


class ProblemResult(BaseModel):
    """Result for a single problem in batch evaluation."""
    problem_number: int
    problem_text: str
    score: float
    passed_tests: int
    total_tests: int
    solved: bool  # True if score >= pass_threshold
    error: Optional[str]


class BatchEvaluationResponse(BaseModel):
    """Response for batch evaluation."""
    total_problems: int
    solved_problems: int
    failed_problems: int
    evaluation_score: float  # Percentage of problems solved (0-100)
    average_test_pass_rate: float  # Average pass rate across all problems
    results: List[ProblemResult]

