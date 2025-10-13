#!/usr/bin/env python
"""Batch evaluation script for the Code-Solver Agent."""
import argparse
import json
import sys
import os
from datetime import datetime
from solver import CodeSolver


def load_evaluation_set(file_path):
    """Load evaluation set from JSON file."""
    with open(file_path, 'r') as f:
        return json.load(f)


def save_evaluation_report(results, output_path):
    """Save detailed evaluation report to file."""
    timestamp = datetime.now().isoformat()
    
    report = {
        "timestamp": timestamp,
        "summary": {
            "total_problems": results["total_problems"],
            "solved_problems": results["solved_problems"],
            "failed_problems": results["failed_problems"],
            "evaluation_score": results["evaluation_score"],
            "average_test_pass_rate": results["average_test_pass_rate"]
        },
        "details": results["results"]
    }
    
    with open(output_path, 'w') as f:
        json.dump(report, f, indent=2)
    
    print(f"\nDetailed report saved to: {output_path}")


def main():
    """Main evaluation entry point."""
    parser = argparse.ArgumentParser(
        description="Batch Evaluation for Code-Solver Agent"
    )
    parser.add_argument(
        "--eval-file",
        type=str,
        required=True,
        help="Path to evaluation set JSON file"
    )
    parser.add_argument(
        "--threshold",
        type=float,
        default=0.8,
        help="Pass threshold (0.0-1.0, default 0.8)"
    )
    parser.add_argument(
        "--output",
        type=str,
        default="evaluation_report.json",
        help="Output file for evaluation report"
    )
    parser.add_argument(
        "--demo",
        action="store_true",
        help="Run in demo mode (no API key required)"
    )
    
    args = parser.parse_args()
    
    try:
        # Load evaluation set
        print(f"Loading evaluation set from: {args.eval_file}")
        eval_data = load_evaluation_set(args.eval_file)
        
        # Support both array and object with "problems" key
        if isinstance(eval_data, list):
            problems = eval_data
        elif isinstance(eval_data, dict) and "problems" in eval_data:
            problems = eval_data["problems"]
        else:
            print("Error: Invalid evaluation file format")
            print("Expected: JSON array of problems OR object with 'problems' key")
            sys.exit(1)
        
        print(f"Loaded {len(problems)} problems\n")
        
        # Initialize solver
        demo_mode = args.demo or os.getenv("DEMO_MODE", "false").lower() == "true"
        if demo_mode:
            print("Running in DEMO MODE (using mock solutions)\n")
        
        solver = CodeSolver(demo_mode=demo_mode)
        
        # Run batch evaluation
        results = solver.evaluate_batch(problems, args.threshold)
        
        # Save report
        save_evaluation_report(results, args.output)
        
        # Exit with appropriate code
        if results["evaluation_score"] == 100.0:
            print("\n🎉 Perfect score! All problems solved!")
            sys.exit(0)
        elif results["evaluation_score"] >= 70.0:
            print("\n✓ Good performance!")
            sys.exit(0)
        else:
            print("\n⚠ More work needed to improve score")
            sys.exit(1)
            
    except FileNotFoundError:
        print(f"Error: Evaluation file not found: {args.eval_file}")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"Error: Invalid JSON in evaluation file: {e}")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\n\nEvaluation interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()

