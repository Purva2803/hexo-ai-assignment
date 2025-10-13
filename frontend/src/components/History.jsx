import { useState, useEffect } from 'react'
import axios from 'axios'

function History({ apiBase }) {
  const [runs, setRuns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedRun, setExpandedRun] = useState(null)
  const [runDetails, setRunDetails] = useState({})

  useEffect(() => {
    fetchRuns()
  }, [])

  const fetchRuns = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${apiBase}/results`)
      setRuns(response.data.runs.reverse()) // Most recent first
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchRunDetails = async (runId) => {
    if (expandedRun === runId) {
      setExpandedRun(null)
      return
    }

    if (runDetails[runId]) {
      setExpandedRun(runId)
      return
    }

    try {
      const response = await axios.get(`${apiBase}/results/${runId}`)
      setRunDetails(prev => ({ ...prev, [runId]: response.data }))
      setExpandedRun(runId)
    } catch (err) {
      console.error('Error fetching run details:', err)
    }
  }

  if (loading) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '48px 0',
        fontFamily: 'Tahoma, sans-serif'
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          border: '4px solid #0054E3',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          margin: '0 auto 12px',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ fontSize: '11px', color: '#000' }}>Loading history...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        padding: '12px',
        background: '#fff0f0',
        border: '2px solid #f00',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif'
      }}>
        <p style={{ color: '#c00', margin: 0 }}>
          <span style={{ fontWeight: 'bold' }}>Error:</span> {error}
        </p>
      </div>
    )
  }

  if (runs.length === 0) {
    return (
      <div className="xp-window">
        <div className="xp-title-bar">
          <span>Execution History</span>
        </div>
        <div style={{ 
          padding: '48px 24px',
          textAlign: 'center',
          fontSize: '11px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>📂</div>
          <p style={{ fontWeight: 'bold', marginBottom: '4px' }}>No runs yet</p>
          <p style={{ color: '#666' }}>Generate your first solution to see it here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="xp-window">
        <div className="xp-title-bar">
          <span>📁 Execution History</span>
        </div>

        <div style={{ padding: '12px' }}>
          <div style={{ marginBottom: '16px' }}>
            {runs.map((run) => {
              const details = runDetails[run.run_id]
              const isExpanded = expandedRun === run.run_id

              return (
                <div
                  key={run.run_id}
                  style={{
                    marginBottom: '8px',
                    border: '1px solid #c0c0c0',
                    background: '#fff'
                  }}
                >
                  {/* Run Summary - XP Explorer Style */}
                  <button
                    onClick={() => fetchRunDetails(run.run_id)}
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      background: 'linear-gradient(to bottom, #ffffff 0%, #ece9d8 100%)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '11px',
                      fontFamily: 'Tahoma, sans-serif',
                      textAlign: 'left'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'linear-gradient(to bottom, #fefefe 0%, #d8e9fd 100%)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'linear-gradient(to bottom, #ffffff 0%, #ece9d8 100%)'}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px',
                      flex: 1
                    }}>
                      <span style={{ color: '#0054E3' }}>
                        {isExpanded ? '▼' : '▶'}
                      </span>
                      <span style={{
                        fontFamily: 'Consolas, monospace',
                        background: 'linear-gradient(to bottom, #fff 0%, #e8e8e8 100%)',
                        border: '1px solid #c0c0c0',
                        padding: '2px 6px',
                        fontWeight: 'bold'
                      }}>
                        #{run.run_id}
                      </span>
                      <span style={{ flex: 1, color: '#000' }}>
                        {run.problem}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        fontWeight: 'bold',
                        fontSize: '10px',
                        background: run.score === 1.0 
                          ? 'linear-gradient(to bottom, #90EE90 0%, #32CD32 100%)'
                          : run.score > 0.5
                          ? 'linear-gradient(to bottom, #FFD700 0%, #FFA500 100%)'
                          : 'linear-gradient(to bottom, #FFB6C1 0%, #FF6B6B 100%)',
                        border: '1px solid ' + (run.score === 1.0 ? '#228B22' : run.score > 0.5 ? '#FF8C00' : '#DC143C'),
                        color: run.score === 1.0 ? '#006400' : run.score > 0.5 ? '#8B4500' : '#8B0000'
                      }}>
                        {(run.score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </button>

                  {/* Expanded Details */}
                  {isExpanded && details && (
                    <div style={{
                      borderTop: '1px solid #c0c0c0',
                      padding: '12px',
                      background: '#f9f9f9'
                    }}>
                      {/* Problem */}
                      <fieldset style={{
                        border: '2px groove #d4d0c8',
                        padding: '8px',
                        marginBottom: '12px',
                        background: '#fff'
                      }}>
                        <legend style={{
                          fontSize: '11px',
                          fontFamily: 'Tahoma, sans-serif',
                          fontWeight: 'bold',
                          padding: '0 4px'
                        }}>
                          Problem
                        </legend>
                        <p style={{
                          margin: 0,
                          fontSize: '11px',
                          fontFamily: 'Tahoma, sans-serif',
                          color: '#000'
                        }}>
                          {details.problem_text}
                        </p>
                      </fieldset>

                      {/* Generated Code */}
                      <fieldset style={{
                        border: '2px groove #d4d0c8',
                        padding: '8px',
                        marginBottom: '12px',
                        background: '#fff'
                      }}>
                        <legend style={{
                          fontSize: '11px',
                          fontFamily: 'Tahoma, sans-serif',
                          fontWeight: 'bold',
                          padding: '0 4px'
                        }}>
                          Solution Code
                        </legend>
                        <div style={{
                          border: '2px inset #d4d0c8',
                          background: '#fff',
                          maxHeight: '200px',
                          overflow: 'auto'
                        }}>
                          <pre style={{
                            margin: 0,
                            padding: '8px',
                            fontSize: '10px',
                            fontFamily: 'Consolas, Courier New, monospace',
                            color: '#000',
                            lineHeight: '1.4'
                          }}>
                            <code>{details.solution_code}</code>
                          </pre>
                        </div>
                      </fieldset>

                      {/* Test Results */}
                      <fieldset style={{
                        border: '2px groove #d4d0c8',
                        padding: '8px',
                        marginBottom: '12px',
                        background: '#fff'
                      }}>
                        <legend style={{
                          fontSize: '11px',
                          fontFamily: 'Tahoma, sans-serif',
                          fontWeight: 'bold',
                          padding: '0 4px'
                        }}>
                          Test Cases
                        </legend>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {details.test_cases.map((test, idx) => (
                            <div
                              key={idx}
                              style={{
                                border: '1px solid ' + (test.passed ? '#90EE90' : '#FFB6C1'),
                                padding: '6px',
                                background: test.passed ? '#f0fff0' : '#fff5f5',
                                fontSize: '10px',
                                fontFamily: 'Tahoma, sans-serif'
                              }}
                            >
                              <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: '4px',
                                fontWeight: 'bold'
                              }}>
                                <span>Test {idx + 1}</span>
                                <span style={{
                                  color: test.passed ? '#080' : '#c00'
                                }}>
                                  {test.passed ? '✓ Pass' : '✗ Fail'}
                                </span>
                              </div>
                              <div style={{
                                fontFamily: 'Consolas, monospace',
                                fontSize: '9px',
                                color: '#333'
                              }}>
                                <div>Input: {test.input}</div>
                                <div>Expected: {test.expected_output}</div>
                                <div>Got: {test.output}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </fieldset>

                      {/* Error (if any) */}
                      {details.error && (
                        <fieldset style={{
                          border: '2px solid #f00',
                          padding: '8px',
                          marginBottom: '12px',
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
                            fontSize: '10px',
                            fontFamily: 'Consolas, monospace',
                            color: '#c00'
                          }}>
                            {details.error}
                          </p>
                        </fieldset>
                      )}

                      {/* LLM Trajectory */}
                      {details.llm_trajectory && details.llm_trajectory.length > 0 && (
                        <fieldset style={{
                          border: '2px groove #d4d0c8',
                          padding: '8px',
                          background: '#fff'
                        }}>
                          <legend style={{
                            fontSize: '11px',
                            fontFamily: 'Tahoma, sans-serif',
                            fontWeight: 'bold',
                            padding: '0 4px'
                          }}>
                            LLM Conversation
                          </legend>
                          <div style={{
                            maxHeight: '200px',
                            overflow: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px'
                          }}>
                            {details.llm_trajectory.map((msg, idx) => (
                              <div
                                key={idx}
                                style={{
                                  padding: '6px',
                                  border: '1px solid ' + (msg.role === 'user' ? '#ADD8E6' : '#DDA0DD'),
                                  background: msg.role === 'user' ? '#f0f8ff' : '#faf0ff',
                                  fontSize: '10px'
                                }}
                              >
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  marginBottom: '4px',
                                  fontFamily: 'Tahoma, sans-serif',
                                  fontWeight: 'bold'
                                }}>
                                  <span>
                                    {msg.role === 'user' ? '👤 User' : '🤖 AI'}
                                  </span>
                                  {msg.timestamp && (
                                    <span style={{ color: '#666', fontSize: '9px' }}>
                                      {new Date(msg.timestamp).toLocaleTimeString()}
                                    </span>
                                  )}
                                </div>
                                <div style={{
                                  fontFamily: 'Consolas, monospace',
                                  fontSize: '9px',
                                  color: '#333',
                                  whiteSpace: 'pre-wrap'
                                }}>
                                  {msg.content.substring(0, 200)}
                                  {msg.content.length > 200 && '...'}
                                </div>
                              </div>
                            ))}
                          </div>
                        </fieldset>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default History
