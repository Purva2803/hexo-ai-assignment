import { useState } from 'react'
import axios from 'axios'
import ResultDisplay from './ResultDisplay'

function ChatInterface({ apiBase }) {
  const [problem, setProblem] = useState('')
  const [testCases, setTestCases] = useState('[[["hello"], "olleh"]]')
  const [model, setModel] = useState('gpt-3.5-turbo')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // Parse test cases
      const parsedTestCases = JSON.parse(testCases)
      
      // Send request
      const response = await axios.post(`${apiBase}/generate_solution`, {
        problem,
        test_cases: parsedTestCases,
        model
      })

      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleExample = (exampleType) => {
    if (exampleType === 'reverse') {
      setProblem('Reverse a string')
      setTestCases('[[["hello"], "olleh"], [["world"], "dlrow"]]')
    } else if (exampleType === 'sum') {
      setProblem('Given two numbers, return their sum.')
      setTestCases('[[[1, 2], 3], [[5, 7], 12], [[10, -3], 7]]')
    } else if (exampleType === 'factorial') {
      setProblem('Calculate the factorial of a number')
      setTestCases('[[[5], 120], [[3], 6], [[0], 1]]')
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Input Form - Windows XP Window Style */}
      <div className="xp-window mb-6">
        {/* XP Title Bar */}
        <div className="xp-title-bar flex items-center justify-between">
          <div className="flex items-center">
            <svg className="w-3.5 h-3.5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 2L3 14h8l-2 8 10-12h-8l2-8z"/>
            </svg>
            <span>New Problem</span>
          </div>
          <div className="flex items-center space-x-1">
            <button style={{ 
              width: '16px', 
              height: '14px', 
              background: 'linear-gradient(to bottom, #fff 0%, #d4d0c8 100%)',
              border: '1px solid #fff',
              fontSize: '10px',
              lineHeight: '1'
            }}>_</button>
            <button style={{ 
              width: '16px', 
              height: '14px', 
              background: 'linear-gradient(to bottom, #fff 0%, #d4d0c8 100%)',
              border: '1px solid #fff',
              fontSize: '10px',
              lineHeight: '1'
            }}>□</button>
            <button style={{ 
              width: '16px', 
              height: '14px', 
              background: 'linear-gradient(to bottom, #f66 0%, #c33 100%)',
              border: '1px solid #fff',
              fontSize: '10px',
              lineHeight: '1',
              color: '#fff'
            }}>×</button>
          </div>
        </div>

        <div style={{ padding: '12px' }}>
          {/* Example Buttons */}
          <div className="mb-4 flex flex-wrap gap-2 items-center">
            <span style={{ fontSize: '11px', fontFamily: 'Tahoma, sans-serif', color: '#000' }}>
              Examples:
            </span>
            <button
              onClick={() => handleExample('reverse')}
              className="xp-button"
            >
              Reverse String
            </button>
            <button
              onClick={() => handleExample('sum')}
              className="xp-button"
            >
              Sum Numbers
            </button>
            <button
              onClick={() => handleExample('factorial')}
              className="xp-button"
            >
              Factorial
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Model Selection */}
            <div>
              <label style={{ 
                display: 'block',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: '#000',
                marginBottom: '4px'
              }}>
                OpenAI Model
                <span style={{ fontSize: '10px', fontWeight: 'normal', color: '#666', marginLeft: '8px' }}>
                  (gpt-3.5-turbo is cheapest, gpt-4o is best)
                </span>
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={{
                  width: '100%',
                  padding: '4px',
                  border: '2px inset #d4d0c8',
                  background: '#fff',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif',
                  color: '#000'
                }}
              >
                <option value="gpt-3.5-turbo">gpt-3.5-turbo </option>
                <option value="gpt-4o-mini">gpt-4o-mini </option>
                <option value="gpt-4o">gpt-4o </option>
                <option value="gpt-4-turbo">gpt-4-turbo </option>
                <option value="gpt-4">gpt-4 </option>
              </select>
            </div>

            {/* Problem Input */}
            <div>
              <label style={{ 
                display: 'block',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: '#000',
                marginBottom: '4px'
              }}>
                Problem Statement
              </label>
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="Describe the coding problem..."
                style={{
                  width: '100%',
                  padding: '4px 6px',
                  border: '2px inset #d4d0c8',
                  background: '#fff',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif',
                  color: '#000'
                }}
                rows={4}
                required
              />
            </div>

            {/* Test Cases Input */}
            <div>
              <label style={{ 
                display: 'block',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                fontWeight: 'bold',
                color: '#000',
                marginBottom: '4px'
              }}>
                Test Cases
                <span style={{ 
                  fontSize: '10px',
                  fontWeight: 'normal',
                  color: '#666',
                  marginLeft: '8px'
                }}>
                  [[[input], expected_output], ...]
                </span>
              </label>
              <textarea
                value={testCases}
                onChange={(e) => setTestCases(e.target.value)}
                placeholder='[[["input"], "expected_output"]]'
                style={{
                  width: '100%',
                  padding: '4px 6px',
                  border: '2px inset #d4d0c8',
                  background: '#f0f0f0',
                  fontSize: '11px',
                  fontFamily: 'Consolas, Courier New, monospace',
                  color: '#000'
                }}
                rows={3}
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="xp-button-green"
              style={{
                width: '100%',
                padding: '6px 12px',
                fontSize: '11px'
              }}
            >
              {loading ? (
                <>
                  <svg className="animate-spin inline mr-2 h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Solution...
                </>
              ) : (
                '▶ Generate Solution'
              )}
            </button>
          </form>

          {/* Error Display */}
          {error && (
            <div style={{
              marginTop: '12px',
              padding: '8px',
              background: '#fff0f0',
              border: '2px solid #ff6b6b',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              <p style={{ color: '#c00', margin: 0 }}>
                <span style={{ fontWeight: 'bold' }}>Error:</span> {error}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Result Display */}
      {result && <ResultDisplay result={result} />}
    </div>
  )
}

export default ChatInterface

