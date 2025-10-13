import { useState, useEffect } from 'react'
import axios from 'axios'
import ChatInterface from './components/ChatInterface'
import History from './components/History'
import Evaluation from './components/Evaluation'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function App() {
  const [activeTab, setActiveTab] = useState('chat')

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#ECE9D8' }}>
      {/* Windows XP Taskbar-style Header */}
      <header style={{
        background: 'linear-gradient(to bottom, #245EDC 0%, #3C8CF7 50%, #245EDC 100%)',
        borderBottom: '2px solid #0054E3',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
      }}>
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center space-x-3">
            <div style={{
              width: '28px',
              height: '28px',
              background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
              border: '2px solid #fff',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <div>
              <h1 style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: 'white',
                textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                letterSpacing: '0.3px',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Code-Solver Agent
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Windows XP Menu Bar */}
      <div style={{
        background: 'linear-gradient(to bottom, #f9f9f9 0%, #e8e8e8 100%)',
        borderBottom: '1px solid #c0c0c0',
        padding: '2px 0'
      }}>
        <div className="container mx-auto px-4">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('chat')}
              style={{
                padding: '4px 16px',
                fontFamily: 'Tahoma, sans-serif',
                fontSize: '11px',
                border: activeTab === 'chat' ? '1px solid #003C74' : '1px solid transparent',
                background: activeTab === 'chat' 
                  ? 'linear-gradient(to bottom, #ece9d8 0%, #ffffff 100%)' 
                  : 'transparent',
                boxShadow: activeTab === 'chat' ? 'inset 0 0 3px rgba(0,0,0,0.1)' : 'none',
                color: '#000',
                cursor: 'pointer'
              }}
            >
              Editor
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={{
                padding: '4px 16px',
                fontFamily: 'Tahoma, sans-serif',
                fontSize: '11px',
                border: activeTab === 'history' ? '1px solid #003C74' : '1px solid transparent',
                background: activeTab === 'history' 
                  ? 'linear-gradient(to bottom, #ece9d8 0%, #ffffff 100%)' 
                  : 'transparent',
                boxShadow: activeTab === 'history' ? 'inset 0 0 3px rgba(0,0,0,0.1)' : 'none',
                color: '#000',
                cursor: 'pointer'
              }}
            >
              History
            </button>
            <button
              onClick={() => setActiveTab('evaluation')}
              style={{
                padding: '4px 16px',
                fontFamily: 'Tahoma, sans-serif',
                fontSize: '11px',
                border: activeTab === 'evaluation' ? '1px solid #003C74' : '1px solid transparent',
                background: activeTab === 'evaluation' 
                  ? 'linear-gradient(to bottom, #ece9d8 0%, #ffffff 100%)' 
                  : 'transparent',
                boxShadow: activeTab === 'evaluation' ? 'inset 0 0 3px rgba(0,0,0,0.1)' : 'none',
                color: '#000',
                cursor: 'pointer'
              }}
            >
              Evaluation
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 flex-1">
        {activeTab === 'chat' ? (
          <ChatInterface apiBase={API_BASE} />
        ) : activeTab === 'history' ? (
          <History apiBase={API_BASE} />
        ) : (
          <Evaluation apiBase={API_BASE} />
        )}
      </main>

      {/* Windows XP Status Bar */}
      <footer style={{
        background: 'linear-gradient(to bottom, #f9f9f9 0%, #e8e8e8 100%)',
        borderTop: '1px solid #c0c0c0',
        marginTop: 'auto'
      }}>
        <div className="container mx-auto px-4 py-1.5 flex items-center justify-center">
          <div style={{ 
            fontSize: '11px', 
            color: '#000',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            <span>made with ❤️</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App

