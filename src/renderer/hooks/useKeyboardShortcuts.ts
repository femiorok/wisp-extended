import { useEffect } from 'react'
import { useStore } from '../store/useStore'
import { useDeepgram } from './useDeepgram'

export const useKeyboardShortcuts = () => {
  const {
    transcribedText,
    clearTranscribedText,
    isRecording,
    isProcessing,
    setCopySuccess,
    llmProvider,
    llmMode,
    setCleanupStatus
  } = useStore()
  const { startRecording, stopRecording } = useDeepgram()

  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      if (isProcessing) return

      if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
        if (transcribedText) {
          event.preventDefault()

          setCleanupStatus('cleaning')

          try {
            const cleanedText = await window.electronAPI?.cleanTranscript(
              transcribedText,
              llmProvider,
              llmMode
            )

            if (cleanedText) {
              await window.electronAPI?.copyToClipboard(cleanedText)
              setCleanupStatus('cleaned')
              setCopySuccess(true)
              setTimeout(() => {
                setCopySuccess(false)
                setCleanupStatus('idle')
              }, 3000)
            }
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            console.error('Failed to clean transcript:', error)
            setCleanupStatus('error', errorMessage)
            setTimeout(() => {
              setCleanupStatus('idle')
            }, 5000)
          }
        }
      }

      if (event.key === 'Delete' && transcribedText) {
        event.preventDefault()
        clearTranscribedText()
      }

      if (event.key === ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        if (isRecording) {
          await stopRecording()
        } else {
          await startRecording()
        }
      }

      if (event.key === 'Escape' && isRecording) {
        event.preventDefault()
        await stopRecording()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [
    transcribedText,
    clearTranscribedText,
    isRecording,
    isProcessing,
    startRecording,
    stopRecording,
    setCopySuccess,
    llmProvider,
    llmMode,
    setCleanupStatus
  ])
}
