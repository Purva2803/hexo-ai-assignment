#!/bin/bash
# Quick test script for batch evaluation

echo "==================================="
echo "Testing Batch Evaluation Feature"
echo "==================================="
echo ""

# Activate virtual environment
source venv/bin/activate

# Run evaluation in demo mode
cd backend
python evaluate.py \
  --eval-file ../evaluation_set_full.json \
  --demo \
  --output ../evaluation_report.json

echo ""
echo "==================================="
echo "Evaluation complete!"
echo "Report saved to: evaluation_report.json"
echo "==================================="

