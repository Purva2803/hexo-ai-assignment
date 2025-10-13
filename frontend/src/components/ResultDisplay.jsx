function ResultDisplay({ result }) {
  const passedCount = result.results.filter(r => r.passed).length
  const totalCount = result.results.length
  const scorePercent = (result.score * 100).toFixed(1)

  return (
    <div className="xp-window">
      {/* XP Title Bar */}
      <div className="xp-title-bar flex items-center justify-between">
        <div className="flex items-center">
          <svg className="w-3.5 h-3.5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span>Solution Generated</span>
        </div>
        <div className="flex items-center">
          <span style={{
            fontSize: '10px',
            background: 'linear-gradient(to bottom, #fff 0%, #d4d0c8 100%)',
            border: '1px solid #fff',
            padding: '2px 6px',
            marginRight: '4px',
            fontFamily: 'Consolas, monospace',
            color: '#000'
          }}>
            Run #{result.id}
          </span>
        </div>
      </div>

      <div style={{ padding: '12px' }}>
        {/* Evaluation Metrics - XP Style Group Box */}
        <fieldset style={{
          border: '2px groove #d4d0c8',
          padding: '12px',
          marginBottom: '16px',
          background: 'linear-gradient(to bottom, #ffffff 0%, #f5f5f5 100%)'
        }}>
          <legend style={{
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            fontWeight: 'bold',
            color: '#000',
            padding: '0 4px'
          }}>
            Evaluation Metrics
          </legend>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '16px' 
          }}>
            {/* Score */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ 
                fontSize: '10px', 
                fontFamily: 'Tahoma, sans-serif',
                color: '#666',
                marginBottom: '4px'
              }}>
                Accuracy
              </p>
              <p style={{
                fontSize: '32px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: scorePercent >= 100 ? '#080' : scorePercent >= 50 ? '#f80' : '#f00',
                margin: 0
              }}>
                {scorePercent}%
              </p>
            </div>
            
            {/* Tests Passed */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ 
                fontSize: '10px', 
                fontFamily: 'Tahoma, sans-serif',
                color: '#666',
                marginBottom: '4px'
              }}>
                Tests Passed
              </p>
              <p style={{
                fontSize: '24px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: '#000',
                margin: 0
              }}>
                {result.evaluation_metrics?.passed_tests || passedCount} / {result.evaluation_metrics?.total_tests || totalCount}
              </p>
            </div>
            
            {/* Pass Rate */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ 
                fontSize: '10px', 
                fontFamily: 'Tahoma, sans-serif',
                color: '#666',
                marginBottom: '4px'
              }}>
                Pass Rate
              </p>
              <p style={{
                fontSize: '20px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: '#080',
                margin: 0
              }}>
                {((result.evaluation_metrics?.pass_rate || result.score) * 100).toFixed(1)}%
              </p>
            </div>
            
            {/* Failed Tests */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ 
                fontSize: '10px', 
                fontFamily: 'Tahoma, sans-serif',
                color: '#666',
                marginBottom: '4px'
              }}>
                Failed Tests
              </p>
              <p style={{
                fontSize: '20px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: '#c00',
                margin: 0
              }}>
                {result.evaluation_metrics?.failed_tests || (totalCount - passedCount)}
              </p>
            </div>
          </div>
        </fieldset>

        {/* Agent Attempts - Show retry loop */}
        {result.agent_attempts && result.agent_attempts.length > 0 && (
          <fieldset style={{
            border: '2px groove #d4d0c8',
            padding: '12px',
            marginBottom: '16px',
            background: 'linear-gradient(to bottom, #fffff0 0%, #ffffd8 100%)'
          }}>
            <legend style={{
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              fontWeight: 'bold',
              color: '#000',
              padding: '0 4px'
            }}>
              🤖 Agent Retry Loop
            </legend>
            <div style={{ fontSize: '10px', color: '#666', marginBottom: '8px', fontFamily: 'Tahoma, sans-serif' }}>
              The agent attempted {result.agent_attempts.length} time(s) with self-correction
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {result.agent_attempts.map((attempt, idx) => (
                <div 
                  key={idx}
                  style={{
                    flex: '1',
                    minWidth: '120px',
                    border: '2px solid #808080',
                    padding: '8px',
                    background: attempt.score === 1.0 ? '#d0ffd0' : '#fff',
                    fontFamily: 'Tahoma, sans-serif'
                  }}
                >
                  <div style={{ 
                    fontSize: '10px', 
                    color: '#666',
                    marginBottom: '4px',
                    fontWeight: 'bold'
                  }}>
                    Attempt #{attempt.attempt}
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: attempt.score === 1.0 ? '#008000' : '#cc0000'
                  }}>
                    {(attempt.score * 100).toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '10px', color: '#666' }}>
                    {attempt.passed_tests}/{attempt.total_tests} passed
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
        )}

        {/* Generated Code - XP Code Editor Style */}
        <fieldset style={{
          border: '2px groove #d4d0c8',
          padding: '8px',
          marginBottom: '16px'
        }}>
          <legend style={{
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            fontWeight: 'bold',
            color: '#000',
            padding: '0 4px'
          }}>
            Generated Code
          </legend>
          <div style={{
            border: '2px inset #d4d0c8',
            background: '#fff'
          }}>
            {/* Code Editor Toolbar */}
            <div style={{
              background: 'linear-gradient(to bottom, #f9f9f9 0%, #e8e8e8 100%)',
              borderBottom: '1px solid #c0c0c0',
              padding: '3px 6px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{
                fontSize: '11px',
                fontFamily: 'Consolas, Courier New, monospace',
                color: '#000',
                fontWeight: 'bold'
              }}>
                solution.py
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(result.solution_code)}
                className="xp-button"
                style={{ padding: '2px 8px', fontSize: '10px' }}
              >
                Copy
              </button>
            </div>
            {/* Code Content */}
            <pre style={{
              padding: '8px',
              margin: 0,
              overflow: 'auto',
              fontSize: '11px',
              lineHeight: '1.5',
              fontFamily: 'Consolas, Courier New, monospace',
              color: '#000',
              background: '#fff',
              maxHeight: '400px'
            }}>
              <code>{result.solution_code}</code>
            </pre>
          </div>
        </fieldset>

        {/* Test Results Table - Classic XP Table */}
        <fieldset style={{
          border: '2px groove #d4d0c8',
          padding: '8px',
          marginBottom: '16px'
        }}>
          <legend style={{
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            fontWeight: 'bold',
            color: '#000',
            padding: '0 4px'
          }}>
            Test Results
          </legend>
          <div style={{ 
            border: '2px inset #d4d0c8',
            overflow: 'auto'
          }}>
            <table style={{
              width: '100%',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              borderCollapse: 'collapse',
              background: '#fff'
            }}>
              <thead>
                <tr style={{
                  background: 'linear-gradient(to bottom, #f9f9f9 0%, #e8e8e8 100%)',
                  borderBottom: '1px solid #c0c0c0'
                }}>
                  <th style={{ padding: '4px 8px', textAlign: 'left', borderRight: '1px solid #c0c0c0' }}>#</th>
                  <th style={{ padding: '4px 8px', textAlign: 'left', borderRight: '1px solid #c0c0c8' }}>Input</th>
                  <th style={{ padding: '4px 8px', textAlign: 'left', borderRight: '1px solid #c0c0c8' }}>Expected</th>
                  <th style={{ padding: '4px 8px', textAlign: 'left', borderRight: '1px solid #c0c0c8' }}>Output</th>
                  <th style={{ padding: '4px 8px', textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {result.results.map((test, index) => (
                  <tr 
                    key={index}
                    style={{
                      background: index % 2 === 0 ? '#fff' : '#f9f9f9',
                      borderBottom: '1px solid #e8e8e8'
                    }}
                  >
                    <td style={{ 
                      padding: '4px 8px',
                      borderRight: '1px solid #e8e8e8',
                      color: '#666'
                    }}>
                      {index + 1}
                    </td>
                    <td style={{ 
                      padding: '4px 8px',
                      borderRight: '1px solid #e8e8e8',
                      fontFamily: 'Consolas, monospace',
                      fontSize: '10px'
                    }}>
                      {test.input}
                    </td>
                    <td style={{ 
                      padding: '4px 8px',
                      borderRight: '1px solid #e8e8e8',
                      fontFamily: 'Consolas, monospace',
                      fontSize: '10px'
                    }}>
                      {test.expected_output}
                    </td>
                    <td style={{ 
                      padding: '4px 8px',
                      borderRight: '1px solid #e8e8e8',
                      fontFamily: 'Consolas, monospace',
                      fontSize: '10px'
                    }}>
                      {test.output}
                    </td>
                    <td style={{ padding: '4px 8px', textAlign: 'center' }}>
                      {test.passed ? (
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          background: 'linear-gradient(to bottom, #90EE90 0%, #32CD32 100%)',
                          border: '1px solid #228B22',
                          color: '#006400',
                          boxShadow: 'inset 1px 1px 0 rgba(255,255,255,0.5)'
                        }}>
                          ✓ Pass
                        </span>
                      ) : (
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          background: 'linear-gradient(to bottom, #FFB6C1 0%, #FF6B6B 100%)',
                          border: '1px solid #DC143C',
                          color: '#8B0000',
                          boxShadow: 'inset 1px 1px 0 rgba(255,255,255,0.5)'
                        }}>
                          ✗ Fail
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </fieldset>

        {/* Error Message (if any) */}
        {result.error && (
          <fieldset style={{
            border: '2px solid #f00',
            padding: '8px',
            marginBottom: '16px',
            background: '#fff0f0'
          }}>
            <legend style={{
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              fontWeight: 'bold',
              color: '#c00',
              padding: '0 4px'
            }}>
              ⚠ Error
            </legend>
            <p style={{
              margin: 0,
              fontSize: '11px',
              fontFamily: 'Consolas, monospace',
              color: '#c00'
            }}>
              {result.error}
            </p>
          </fieldset>
        )}

        {/* Log Location - Status Bar Style */}
        <div style={{
          background: 'linear-gradient(to bottom, #f9f9f9 0%, #e8e8e8 100%)',
          border: '1px solid #c0c0c0',
          padding: '4px 8px',
          fontSize: '10px',
          fontFamily: 'Tahoma, sans-serif',
          textAlign: 'center'
        }}>
          <span>Log saved: </span>
          <code style={{
            fontFamily: 'Consolas, monospace',
            background: '#fff',
            border: '1px solid #c0c0c0',
            padding: '1px 4px'
          }}>
            runs/run_{result.id}.json
          </code>
        </div>
      </div>
    </div>
  )
}

export default ResultDisplay
