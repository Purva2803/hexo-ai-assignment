import { useState } from 'react';

export default function Evaluation({ apiBase }) {
  const [evaluationSet, setEvaluationSet] = useState('');
  const [threshold, setThreshold] = useState(0.8);
  const [model, setModel] = useState('gpt-3.5-turbo');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const loadSampleSet = () => {
    const sample = [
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
      },
      {
        "problem": "Write a function that finds the maximum value in a list.",
        "test_cases": [
          [[[1, 5, 3, 9, 2]], 9],
          [[[10, 20, 5]], 20]
        ]
      }
    ];
    setEvaluationSet(JSON.stringify(sample, null, 2));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      // Parse the evaluation set
      const problems = JSON.parse(evaluationSet);
      
      if (!Array.isArray(problems)) {
        throw new Error('Evaluation set must be a JSON array of problems');
      }

      // Call the batch evaluation endpoint
      const response = await fetch(`${apiBase}/evaluate_batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          problems: problems,
          pass_threshold: threshold,
          model: model
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Evaluation failed');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Main Input Window */}
      <div className="xp-window mb-6">
        <div className="xp-title-bar flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'white' }}>
              Batch Evaluation
            </span>
          </div>
          <div className="flex gap-0.5">
            <div style={{ width: '13px', height: '11px', background: '#c0c0c0', border: '1px solid #808080' }}></div>
            <div style={{ width: '13px', height: '11px', background: '#c0c0c0', border: '1px solid #808080' }}></div>
            <div style={{ width: '13px', height: '11px', background: '#c0c0c0', border: '1px solid #808080' }}></div>
          </div>
        </div>

        <div style={{ padding: '12px' }}>
          {/* Description */}
          <div style={{
            background: '#ffffcc',
            border: '1px solid #c0c0c0',
            padding: '8px',
            marginBottom: '12px',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            <strong>Batch Evaluation:</strong> Run your agent on multiple problems to calculate an aggregate score.
            <br />
            Score = (Problems Solved / Total Problems) × 100
          </div>

          {/* Load Sample Button */}
          <div style={{ marginBottom: '12px' }}>
            <button
              type="button"
              onClick={loadSampleSet}
              className="xp-button"
              style={{ fontSize: '11px', padding: '2px 8px' }}
            >
              Load 3-Problem Demo (Quick Test)
            </button>
            <span style={{ marginLeft: '8px', fontSize: '10px', color: '#666' }}>
              Or paste your full evaluation set below
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Evaluation Set Input */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '4px',
                fontSize: '11px',
                fontWeight: 'bold',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Evaluation Set (JSON):
              </label>
              <textarea
                value={evaluationSet}
                onChange={(e) => setEvaluationSet(e.target.value)}
                placeholder='[{"problem": "...", "test_cases": [...]}, ...]'
                required
                style={{
                  width: '100%',
                  minHeight: '300px',
                  padding: '4px',
                  fontFamily: 'Consolas, monospace',
                  fontSize: '12px',
                  border: '2px inset #808080',
                  background: 'white',
                  resize: 'vertical'
                }}
              />
              <div style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>
                Format: Array of objects with "problem" and "test_cases" keys
              </div>
            </div>

            {/* Threshold Input */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '4px',
                fontSize: '11px',
                fontWeight: 'bold',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Pass Threshold (0.0 - 1.0):
              </label>
              <input
                type="number"
                min="0"
                max="1"
                step="0.1"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                style={{
                  width: '100px',
                  padding: '4px',
                  fontFamily: 'Tahoma, sans-serif',
                  fontSize: '11px',
                  border: '2px inset #808080',
                  background: 'white'
                }}
              />
              <div style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>
                Problem is "solved" if it passes ≥ {(threshold * 100).toFixed(0)}% of test cases
              </div>
            </div>

            {/* Model Selection */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '4px',
                fontSize: '11px',
                fontWeight: 'bold',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                OpenAI Model:
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={{
                  width: '100%',
                  padding: '4px',
                  fontFamily: 'Tahoma, sans-serif',
                  fontSize: '11px',
                  border: '2px inset #808080',
                  background: 'white'
                }}
              >
                <option value="gpt-3.5-turbo">gpt-3.5-turbo </option>
                <option value="gpt-4o-mini">gpt-4o-mini </option>
                <option value="gpt-4o">gpt-4o </option>
                <option value="gpt-4-turbo">gpt-4-turbo </option>
                <option value="gpt-4">gpt-4 </option>
              </select>
              <div style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>
                Choose model based on API credits. gpt-3.5-turbo is recommended to start.
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="xp-button-green"
              style={{
                width: '100%',
                padding: '8px',
                fontSize: '11px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    border: '2px solid #fff',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                  }}></div>
                  Running Evaluation...
                </>
              ) : (
                'Run Batch Evaluation'
              )}
            </button>
          </form>

          {/* Error Display */}
          {error && (
            <div style={{
              marginTop: '12px',
              padding: '8px',
              background: '#fff0f0',
              border: '2px solid #ff0000',
              color: '#cc0000',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      {/* Results Display */}
      {results && (
        <div className="xp-window">
          <div className="xp-title-bar flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'white' }}>
                Evaluation Results
              </span>
            </div>
            <div className="flex gap-0.5">
              <div style={{ width: '13px', height: '11px', background: '#c0c0c0', border: '1px solid #808080' }}></div>
              <div style={{ width: '13px', height: '11px', background: '#c0c0c0', border: '1px solid #808080' }}></div>
              <div style={{ width: '13px', height: '11px', background: '#c0c0c0', border: '1px solid #808080' }}></div>
            </div>
          </div>

          <div style={{ padding: '12px' }}>
            {/* Overall Score - Big Display */}
            <fieldset style={{
              border: '2px groove #c0c0c0',
              padding: '16px',
              marginBottom: '16px',
              background: 'white'
            }}>
              <legend style={{
                fontSize: '11px',
                fontWeight: 'bold',
                fontFamily: 'Tahoma, sans-serif',
                padding: '0 4px'
              }}>
                Final Evaluation Score
              </legend>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: '48px',
                  fontWeight: 'bold',
                  fontFamily: 'Tahoma, sans-serif',
                  color: results.evaluation_score >= 70 ? '#008000' : '#cc0000'
                }}>
                  {results.evaluation_score.toFixed(1)}%
                </div>
                <div style={{
                  fontSize: '14px',
                  fontFamily: 'Tahoma, sans-serif',
                  color: '#666',
                  marginTop: '8px'
                }}>
                  {results.solved_problems} out of {results.total_problems} problems solved
                </div>
              </div>
            </fieldset>

            {/* Summary Metrics */}
            <fieldset style={{
              border: '2px groove #c0c0c0',
              padding: '12px',
              marginBottom: '16px',
              background: 'white'
            }}>
              <legend style={{
                fontSize: '11px',
                fontWeight: 'bold',
                fontFamily: 'Tahoma, sans-serif',
                padding: '0 4px'
              }}>
                Summary
              </legend>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: '#666', fontFamily: 'Tahoma, sans-serif' }}>
                    Total Problems
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', fontFamily: 'Tahoma, sans-serif' }}>
                    {results.total_problems}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#666', fontFamily: 'Tahoma, sans-serif' }}>
                    Solved Problems
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', fontFamily: 'Tahoma, sans-serif', color: '#008000' }}>
                    {results.solved_problems}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#666', fontFamily: 'Tahoma, sans-serif' }}>
                    Failed Problems
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', fontFamily: 'Tahoma, sans-serif', color: '#cc0000' }}>
                    {results.failed_problems}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#666', fontFamily: 'Tahoma, sans-serif' }}>
                    Avg Test Pass Rate
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', fontFamily: 'Tahoma, sans-serif' }}>
                    {(results.average_test_pass_rate * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </fieldset>

            {/* Detailed Results Table */}
            <fieldset style={{
              border: '2px groove #c0c0c0',
              padding: '12px',
              background: 'white'
            }}>
              <legend style={{
                fontSize: '11px',
                fontWeight: 'bold',
                fontFamily: 'Tahoma, sans-serif',
                padding: '0 4px'
              }}>
                Problem Details
              </legend>
              <div style={{ overflowX: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif'
                }}>
                  <thead>
                    <tr style={{ background: '#c0c0c0' }}>
                      <th style={{ border: '1px solid #808080', padding: '4px', textAlign: 'left' }}>#</th>
                      <th style={{ border: '1px solid #808080', padding: '4px', textAlign: 'left' }}>Problem</th>
                      <th style={{ border: '1px solid #808080', padding: '4px', textAlign: 'center' }}>Tests</th>
                      <th style={{ border: '1px solid #808080', padding: '4px', textAlign: 'center' }}>Score</th>
                      <th style={{ border: '1px solid #808080', padding: '4px', textAlign: 'center' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.results.map((result, idx) => (
                      <tr key={idx} style={{ background: idx % 2 === 0 ? 'white' : '#f0f0f0' }}>
                        <td style={{ border: '1px solid #c0c0c0', padding: '4px' }}>
                          {result.problem_number}
                        </td>
                        <td style={{ border: '1px solid #c0c0c0', padding: '4px' }}>
                          {result.problem_text.length > 80 
                            ? result.problem_text.substring(0, 80) + '...'
                            : result.problem_text
                          }
                        </td>
                        <td style={{ border: '1px solid #c0c0c0', padding: '4px', textAlign: 'center' }}>
                          {result.passed_tests}/{result.total_tests}
                        </td>
                        <td style={{ border: '1px solid #c0c0c0', padding: '4px', textAlign: 'center' }}>
                          {(result.score * 100).toFixed(1)}%
                        </td>
                        <td style={{ 
                          border: '1px solid #c0c0c0', 
                          padding: '4px', 
                          textAlign: 'center',
                          fontWeight: 'bold',
                          color: result.solved ? '#008000' : '#cc0000'
                        }}>
                          {result.solved ? '✓ SOLVED' : '✗ FAILED'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </fieldset>
          </div>
        </div>
      )}
    </div>
  );
}

