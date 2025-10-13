"""Core solver logic for generating and testing Python solutions."""
import os
import json
import subprocess
import tempfile
from datetime import datetime
from pathlib import Path
from typing import List, Tuple, Any, Optional
from openai import OpenAI


class CodeSolver:
    """Agent that generates and tests Python solutions to coding problems."""
    
    def __init__(self, api_key: Optional[str] = None, demo_mode: bool = False):
        """Initialize the solver with OpenAI API key or demo mode."""
        self.demo_mode = demo_mode or os.getenv("DEMO_MODE", "false").lower() == "true"
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        
        if not self.demo_mode and not self.api_key:
            raise ValueError("OpenAI API key not found. Set OPENAI_API_KEY environment variable or use DEMO_MODE=true")
        
        if not self.demo_mode:
            self.client = OpenAI(api_key=self.api_key)
        else:
            self.client = None
        
        self.runs_dir = Path("runs")
        self.runs_dir.mkdir(exist_ok=True)
        self.llm_trajectory = []
    
    def generate_solution(self, problem: str, model: str = "gpt-3.5-turbo") -> str:
        """Generate Python solution code using OpenAI or demo mode."""
        self.llm_trajectory = []
        
        # Demo mode - return mock solutions
        if self.demo_mode:
            return self._generate_demo_solution(problem)
        
        prompt = f"""You are a Python coding assistant. Generate a solution for the following problem.

Problem: {problem}

Requirements:
1. Write a Python script that accepts input via --input command-line argument
2. The input will be a JSON array/list (e.g., ["hello"] or [1, 2, 3])
3. Extract arguments from the list: first element is input_data[0], second is input_data[1], etc.
4. Solve the problem using these arguments
5. Print ONLY the result to stdout as JSON (no extra text, no error messages in normal case)
6. The output should be a simple JSON value (string, number, array, etc.)

CRITICAL: The input is ALWAYS a list/array. Access elements with input_data[0], input_data[1], etc.

Example for "reverse a string":
```python
import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
# input_data is a list, e.g., ["hello"]
s = input_data[0]  # Get first element
result = s[::-1]  # Reverse it
print(json.dumps(result))  # Output: "olleh"
```

Example for "add two numbers":
```python
import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
# input_data is a list, e.g., [1, 2]
a = input_data[0]  # First number
b = input_data[1]  # Second number
result = a + b
print(json.dumps(result))  # Output: 3
```

Example for "sort a list" (without built-in sort):
```python
import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
# input_data is a list, e.g., [[64, 34, 25, 12, 22, 11, 90]]
arr = input_data[0]  # Get the list to sort

# Implement sorting algorithm (bubble sort example)
n = len(arr)
for i in range(n):
    for j in range(0, n - i - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j]

result = arr
print(json.dumps(result))  # Output: [11, 12, 22, 25, 34, 64, 90]
```

Generate the complete solution code that follows this pattern EXACTLY:"""

        # Log the request
        self.llm_trajectory.append({
            "role": "user",
            "content": prompt,
            "timestamp": datetime.now().isoformat()
        })
        
        response = self.client.chat.completions.create(
            model=model,  # Model passed from frontend or defaults to gpt-3.5-turbo
            messages=[
                {"role": "system", "content": "You are a Python expert. Generate clean, working code."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )
        
        solution_code = response.choices[0].message.content
        
        # Log the response
        self.llm_trajectory.append({
            "role": "assistant",
            "content": solution_code,
            "timestamp": datetime.now().isoformat()
        })
        
        # Extract code from markdown if present
        if "```python" in solution_code:
            solution_code = solution_code.split("```python")[1].split("```")[0].strip()
        elif "```" in solution_code:
            solution_code = solution_code.split("```")[1].split("```")[0].strip()
        
        return solution_code
    
    def _generate_demo_solution(self, problem: str) -> str:
        """Generate a demo solution without API calls."""
        problem_lower = problem.lower()
        
        # Log demo mode
        self.llm_trajectory.append({
            "role": "system",
            "content": f"Demo mode: Generating mock solution for: {problem}",
            "timestamp": datetime.now().isoformat()
        })
        
        # Pattern matching for common problems
        if "reverse" in problem_lower and "string" in problem_lower:
            return """import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
s = input_data[0]
result = s[::-1]
print(json.dumps(result))"""
        
        elif "sum" in problem_lower or "add" in problem_lower:
            return """import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
result = sum(input_data)
print(json.dumps(result))"""
        
        elif "factorial" in problem_lower:
            return """import json
import argparse
import math

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
n = input_data[0]
result = math.factorial(n)
print(json.dumps(result))"""
        
        elif "palindrome" in problem_lower:
            return """import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
s = input_data[0]
result = s == s[::-1]
print(json.dumps(result))"""
        
        elif "max" in problem_lower or "maximum" in problem_lower:
            return """import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
# Get the list (first element of input)
numbers = input_data[0]
result = max(numbers)
print(json.dumps(result))"""
        
        elif "sort" in problem_lower:
            return """import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
# Get the list (first element of input)
arr = input_data[0]

# Bubble sort implementation
n = len(arr)
for i in range(n):
    for j in range(0, n - i - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j]

result = arr
print(json.dumps(result))"""
        
        else:
            # Generic solution template
            return """import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--input', type=str, required=True)
args = parser.parse_args()

input_data = json.loads(args.input)
# Demo mode: This is a placeholder solution
# In real mode, AI would generate actual logic
result = input_data
print(json.dumps(result))"""
    
    def run_test_case(self, solution_code: str, test_input: Any, expected_output: Any) -> Tuple[bool, str]:
        """Run a single test case against the solution."""
        try:
            # Create temporary file for solution
            with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
                f.write(solution_code)
                solution_file = f.name
            
            # Prepare input as JSON string
            input_json = json.dumps(test_input)
            
            # Execute the solution
            result = subprocess.run(
                ['python', solution_file, '--input', input_json],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            # Clean up
            os.unlink(solution_file)
            
            if result.returncode != 0:
                return False, f"Error: {result.stderr}"
            
            # Parse output
            output = result.stdout.strip()
            
            # Try to parse as JSON for comparison
            try:
                output_parsed = json.loads(output)
            except json.JSONDecodeError:
                output_parsed = output
            
            # Compare with expected output
            passed = output_parsed == expected_output
            
            return passed, output
            
        except subprocess.TimeoutExpired:
            return False, "Timeout"
        except Exception as e:
            return False, f"Error: {str(e)}"
    
    def _analyze_failures(self, test_results: List[dict]) -> str:
        """Analyze failed test cases and generate feedback for the agent."""
        failures = [r for r in test_results if not r['passed']]
        if not failures:
            return ""
        
        feedback = f"Previous attempt failed {len(failures)} test(s):\n\n"
        
        # Show up to 5 failures (increased from 3)
        for i, failure in enumerate(failures[:5], 1):
            feedback += f"Test {i}:\n"
            feedback += f"  Input: {failure['input']}\n"
            feedback += f"  Expected: {failure['expected_output']}\n"
            feedback += f"  Got: {failure['output']}\n"
            
            # Add type hints if types don't match
            try:
                expected_type = type(eval(failure['expected_output'])).__name__
                got_type = type(eval(failure['output'])).__name__
                if expected_type != got_type:
                    feedback += f"  ⚠️  Type mismatch: expected {expected_type}, got {got_type}\n"
            except:
                pass
            
            feedback += "\n"
        
        if len(failures) > 5:
            feedback += f"... and {len(failures) - 5} more failed tests\n\n"
        
        feedback += "Please analyze the pattern in these failures and fix the logic. Pay attention to:\n"
        feedback += "- Return types (dict, list, string, etc.)\n"
        feedback += "- Edge cases (empty inputs, None values)\n"
        feedback += "- Exact output format required\n"
        return feedback
    
    def solve_problem(self, problem: str, test_cases: List[List[Any]], max_attempts: int = 5, model: str = "gpt-3.5-turbo") -> dict:
        """
        Solve a problem and run all test cases with agent retry loop.
        
        The agent will:
        1. Generate a solution
        2. Run tests
        3. If tests fail, analyze failures and retry with feedback
        4. Repeat up to max_attempts times
        
        Args:
            problem: Problem statement
            test_cases: List of [input, expected_output] pairs
            max_attempts: Maximum number of attempts (default: 5)
            
        Returns:
            Dictionary with results (returns best attempt)
        """
        try:
            best_solution_code = None
            best_score = 0.0
            best_test_results = []
            attempts_log = []
            
            # Agent retry loop
            for attempt in range(1, max_attempts + 1):
                print(f"🤖 Agent attempt {attempt}/{max_attempts}")
                
                # Add retry feedback if not first attempt
                if attempt > 1 and best_test_results:
                    feedback = self._analyze_failures(best_test_results)
                    self.llm_trajectory.append({
                        "role": "system",
                        "content": f"Attempt {attempt}: Self-correction feedback",
                        "feedback": feedback,
                        "timestamp": datetime.now().isoformat()
                    })
                    # Enhance problem with feedback for LLM
                    enhanced_problem = f"{problem}\n\n--- AGENT FEEDBACK (Attempt {attempt}) ---\n{feedback}"
                else:
                    enhanced_problem = problem
                
                # Generate solution
                solution_code = self.generate_solution(enhanced_problem, model=model)
                
                # Run test cases
                test_results = []
                passed_count = 0
                
                for test_case in test_cases:
                    test_input = test_case[0]
                    expected_output = test_case[1]
                    
                    passed, output = self.run_test_case(solution_code, test_input, expected_output)
                    
                    if passed:
                        passed_count += 1
                    
                    test_results.append({
                        "input": json.dumps(test_input),
                        "expected_output": json.dumps(expected_output),
                        "output": output,
                        "passed": passed
                    })
                
                # Calculate score for this attempt
                total_tests = len(test_cases)
                score = passed_count / total_tests if total_tests else 0.0
                
                # Log this attempt
                attempts_log.append({
                    "attempt": attempt,
                    "score": score,
                    "passed_tests": passed_count,
                    "total_tests": total_tests
                })
                
                print(f"   Score: {score * 100:.1f}% ({passed_count}/{total_tests} tests passed)")
                
                # Update best solution if this is better
                if score > best_score:
                    best_score = score
                    best_solution_code = solution_code
                    best_test_results = test_results
                
                # If perfect score, stop trying
                if score == 1.0:
                    print(f"   ✓ Perfect solution found on attempt {attempt}!")
                    break
            
            # Use best attempt for final result
            solution_code = best_solution_code
            test_results = best_test_results
            score = best_score
            passed_count = sum(1 for r in test_results if r['passed'])
            
            # Calculate final evaluation metrics
            total_tests = len(test_cases)
            failed_count = total_tests - passed_count
            
            evaluation_metrics = {
                "total_tests": total_tests,
                "passed_tests": passed_count,
                "failed_tests": failed_count,
                "pass_rate": score,
                "accuracy": score  # Same as pass_rate for this use case
            }
            
            # Generate run ID
            run_id = self._get_next_run_id()
            
            # Save log with agent attempts
            log_data = {
                "run_id": run_id,
                "problem_text": problem,
                "solution_code": solution_code,
                "test_cases": test_results,
                "score": score,
                "evaluation_metrics": evaluation_metrics,
                "agent_attempts": attempts_log,
                "error": None,
                "llm_trajectory": self.llm_trajectory
            }
            
            self._save_log(run_id, log_data)
            
            return {
                "id": run_id,
                "solution_code": solution_code,
                "results": test_results,
                "score": score,
                "evaluation_metrics": evaluation_metrics,
                "agent_attempts": attempts_log,
                "test_cases_generated": False,
                "error": None
            }
            
        except Exception as e:
            run_id = self._get_next_run_id()
            error_msg = str(e)
            
            # Error evaluation metrics
            error_metrics = {
                "total_tests": len(test_cases) if test_cases else 0,
                "passed_tests": 0,
                "failed_tests": len(test_cases) if test_cases else 0,
                "pass_rate": 0.0,
                "accuracy": 0.0
            }
            
            # Save error log
            log_data = {
                "run_id": run_id,
                "problem_text": problem,
                "solution_code": "",
                "test_cases": [],
                "score": 0.0,
                "evaluation_metrics": error_metrics,
                "agent_attempts": [],
                "error": error_msg,
                "llm_trajectory": self.llm_trajectory
            }
            
            self._save_log(run_id, log_data)
            
            return {
                "id": run_id,
                "solution_code": "",
                "results": [],
                "score": 0.0,
                "evaluation_metrics": error_metrics,
                "agent_attempts": [],
                "test_cases_generated": False,
                "error": error_msg
            }
    
    def _get_next_run_id(self) -> int:
        """Get the next available run ID."""
        existing_runs = list(self.runs_dir.glob("run_*.json"))
        if not existing_runs:
            return 1
        
        ids = []
        for run_file in existing_runs:
            try:
                run_id = int(run_file.stem.split("_")[1])
                ids.append(run_id)
            except (IndexError, ValueError):
                continue
        
        return max(ids) + 1 if ids else 1
    
    def _save_log(self, run_id: int, log_data: dict):
        """Save run log to file."""
        log_file = self.runs_dir / f"run_{run_id}.json"
        with open(log_file, 'w') as f:
            json.dump(log_data, f, indent=2)
    
    def get_run_log(self, run_id: int) -> Optional[dict]:
        """Retrieve a run log by ID."""
        log_file = self.runs_dir / f"run_{run_id}.json"
        if not log_file.exists():
            return None
        
        with open(log_file, 'r') as f:
            return json.load(f)
    
    def evaluate_batch(self, problems: List[dict], pass_threshold: float = 0.8, model: str = "gpt-3.5-turbo") -> dict:
        """
        Evaluate agent on a batch of problems.
        
        Args:
            problems: List of dicts with 'problem' and 'test_cases' keys
            pass_threshold: Minimum score to consider problem solved (0.0 to 1.0)
            model: OpenAI model to use (default: gpt-3.5-turbo)
        
        Returns:
            Dictionary with evaluation results
        """
        results = []
        total_problems = len(problems)
        solved_count = 0
        total_score_sum = 0.0
        
        print(f"\n{'='*60}")
        print(f"BATCH EVALUATION: {total_problems} problems")
        print(f"Pass threshold: {pass_threshold * 100}%")
        print(f"{'='*60}\n")
        
        for i, problem_data in enumerate(problems, 1):
            problem_text = problem_data['problem']
            test_cases = problem_data['test_cases']
            
            print(f"Problem {i}/{total_problems}:")
            print(f"  {problem_text[:80]}...")
            
            try:
                # Solve the problem
                result = self.solve_problem(problem_text, test_cases, model=model)
                
                score = result['score']
                evaluation_metrics = result['evaluation_metrics']
                solved = score >= pass_threshold
                
                if solved:
                    solved_count += 1
                    print(f"  ✓ SOLVED - Score: {score * 100:.1f}%")
                else:
                    print(f"  ✗ FAILED - Score: {score * 100:.1f}%")
                
                total_score_sum += score
                
                results.append({
                    "problem_number": i,
                    "problem_text": problem_text[:200],  # Truncate for summary
                    "score": score,
                    "passed_tests": evaluation_metrics['passed_tests'],
                    "total_tests": evaluation_metrics['total_tests'],
                    "solved": solved,
                    "error": result.get('error')
                })
                
            except Exception as e:
                print(f"  ✗ ERROR - {str(e)}")
                results.append({
                    "problem_number": i,
                    "problem_text": problem_text[:200],
                    "score": 0.0,
                    "passed_tests": 0,
                    "total_tests": len(test_cases),
                    "solved": False,
                    "error": str(e)
                })
        
        # Calculate aggregate metrics
        failed_count = total_problems - solved_count
        evaluation_score = (solved_count / total_problems * 100) if total_problems > 0 else 0.0
        average_test_pass_rate = (total_score_sum / total_problems) if total_problems > 0 else 0.0
        
        print(f"\n{'='*60}")
        print(f"EVALUATION COMPLETE")
        print(f"{'='*60}")
        print(f"Problems Solved: {solved_count}/{total_problems}")
        print(f"Evaluation Score: {evaluation_score:.1f}%")
        print(f"Average Test Pass Rate: {average_test_pass_rate * 100:.1f}%")
        print(f"{'='*60}\n")
        
        return {
            "total_problems": total_problems,
            "solved_problems": solved_count,
            "failed_problems": failed_count,
            "evaluation_score": evaluation_score,
            "average_test_pass_rate": average_test_pass_rate,
            "results": results
        }

