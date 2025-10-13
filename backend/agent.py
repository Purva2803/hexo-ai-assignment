#!/usr/bin/env python
"""CLI tool for the Code-Solver Agent."""
import argparse
import json
import sys
import os
from solver import CodeSolver


def main():
    """Main CLI entry point."""
    parser = argparse.ArgumentParser(
        description="Code-Solver Agent CLI - Generate and test Python solutions"
    )
    parser.add_argument(
        "--problem",
        type=str,
        required=True,
        help="Problem statement to solve"
    )
    parser.add_argument(
        "--test-cases",
        type=str,
        required=True,
        help="Test cases as JSON string: [[[input], expected_output], ...]"
    )
    parser.add_argument(
        "--demo",
        action="store_true",
        help="Run in demo mode (no API key required)"
    )
    
    args = parser.parse_args()
    
    try:
        # Parse test cases
        test_cases = json.loads(args.test_cases)
        
        # Initialize solver
        solver = CodeSolver(demo_mode=args.demo)
        
        # Solve the problem
        result = solver.solve_problem(args.problem, test_cases)
        
        if result["error"]:
            print(f"Error: {result['error']}")
            sys.exit(1)
        
        # Display results
        print("\nGenerated Code:")
        print("-" * 60)
        print(result["solution_code"])
        print("-" * 60)
        
        print("\nTest Results:")
        for i, test_result in enumerate(result["results"], 1):
            status = "PASS" if test_result["passed"] else "FAIL"
            print(f"  Test {i}: {status}")
            print(f"    Input: {test_result['input']}")
            print(f"    Expected: {test_result['expected_output']}")
            print(f"    Got: {test_result['output']}")
        
        passed = sum(1 for r in result['results'] if r['passed'])
        total = len(result['results'])
        print(f"\nScore: {result['score']:.1%} ({passed}/{total} tests passed)")
        print(f"Log saved: runs/run_{result['id']}.json")
        
    except json.JSONDecodeError as e:
        print(f"Error parsing test cases JSON: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()

