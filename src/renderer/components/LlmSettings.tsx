import React, { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'

export const LlmSettings: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false)
  const { llmProvider, llmMode, llmKeyAvailable, setLlmProvider, setLlmMode, setLlmKeyAvailable, isDarkMode } = useStore()

  useEffect(() => {
    checkApiKey()
  }, [llmProvider])

  const checkApiKey = async () => {
    try {
      const hasKey = await window.electronAPI?.hasLlmApiKey(llmProvider)
      setLlmKeyAvailable(hasKey || false)
    } catch (error) {
      console.error('Error checking LLM API key:', error)
      setLlmKeyAvailable(false)
    }
  }

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLlmProvider(e.target.value as 'google' | 'groq')
  }

  const handleModeChange = (mode: 'general' | 'email') => {
    setLlmMode(mode)
  }

  const envVarName = llmProvider === 'google' ? 'GOOGLE_GENERATIVE_AI_API_KEY' : 'GROQ_API_KEY'

  return (
    <div className={`mb-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-4 py-3 flex items-center justify-between ${isDarkMode ? 'text-white hover:bg-white/10' : 'text-gray-700 hover:bg-gray-100'} transition-colors rounded-lg`}
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="font-medium">LLM Cleanup Settings</span>
          {llmKeyAvailable && (
            <div className={`w-2 h-2 rounded-full ${isDarkMode ? 'bg-green-400' : 'bg-green-500'}`} title="API key configured"></div>
          )}
        </div>
        <svg
          className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className={`px-4 pb-4 space-y-4 border-t ${isDarkMode ? 'border-white/10' : 'border-gray-200'} pt-4`}>
          {/* Provider Selection */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
              LLM Provider
            </label>
            <select
              value={llmProvider}
              onChange={handleProviderChange}
              className={`w-full px-3 py-2 rounded-md border ${
                isDarkMode
                  ? 'bg-white/10 border-white/20 text-white focus:border-white/40'
                  : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
            >
              <option value="google">Gemini (Google)</option>
              <option value="groq">Groq</option>
            </select>
          </div>

          {/* Mode Selection */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
              Cleanup Mode
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => handleModeChange('general')}
                className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
                  llmMode === 'general'
                    ? isDarkMode
                      ? 'bg-blue-500 text-white'
                      : 'bg-blue-600 text-white'
                    : isDarkMode
                    ? 'bg-white/10 text-white/70 hover:bg-white/20'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                General notes
              </button>
              <button
                onClick={() => handleModeChange('email')}
                className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
                  llmMode === 'email'
                    ? isDarkMode
                      ? 'bg-blue-500 text-white'
                      : 'bg-blue-600 text-white'
                    : isDarkMode
                    ? 'bg-white/10 text-white/70 hover:bg-white/20'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Email-style
              </button>
            </div>
          </div>

          {/* API Key Status */}
          <div className={`p-3 rounded-md ${llmKeyAvailable ? (isDarkMode ? 'bg-green-500/20 border border-green-500/30' : 'bg-green-50 border border-green-200') : (isDarkMode ? 'bg-yellow-500/20 border border-yellow-500/30' : 'bg-yellow-50 border border-yellow-200')}`}>
            <div className="flex items-start gap-2">
              {llmKeyAvailable ? (
                <svg className={`w-5 h-5 ${isDarkMode ? 'text-green-400' : 'text-green-600'} flex-shrink-0`} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className={`w-5 h-5 ${isDarkMode ? 'text-yellow-400' : 'text-yellow-600'} flex-shrink-0`} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
              <div>
                <p className={`text-sm font-medium ${llmKeyAvailable ? (isDarkMode ? 'text-green-300' : 'text-green-800') : (isDarkMode ? 'text-yellow-300' : 'text-yellow-800')}`}>
                  {llmKeyAvailable ? 'API Key Configured' : 'API Key Required'}
                </p>
                <p className={`text-xs mt-1 ${llmKeyAvailable ? (isDarkMode ? 'text-green-400/80' : 'text-green-700') : (isDarkMode ? 'text-yellow-400/80' : 'text-yellow-700')}`}>
                  {llmKeyAvailable
                    ? `Using ${envVarName} from environment`
                    : `Set ${envVarName} environment variable to enable cleanup`
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
