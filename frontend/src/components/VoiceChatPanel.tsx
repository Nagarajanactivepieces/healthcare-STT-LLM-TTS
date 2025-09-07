import { VoiceSessionState } from '@patient-registration/shared'
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface VoiceChatPanelProps {
  voiceSession: VoiceSessionState | null
  onSessionUpdate: (session: VoiceSessionState) => void
  isLoading: boolean
}

export function VoiceChatPanel({ voiceSession, onSessionUpdate, isLoading }: VoiceChatPanelProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const handleStartRecording = () => {
    setIsRecording(true)
    // TODO: Implement voice recording
  }

  const handleStopRecording = () => {
    setIsRecording(false)
    // TODO: Implement stop recording and process audio
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
    // TODO: Implement mute/unmute functionality
  }

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
    // TODO: Implement audio playback control
  }

  const startNewSession = () => {
    // TODO: Implement new voice session creation
    console.log('Starting new voice session...')
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-healthcare-200">
        <h2 className="text-lg font-semibold text-healthcare-900 mb-2">
          Voice Assistant Chat
        </h2>
        <p className="text-sm text-healthcare-600">
          Speak with our AI assistant to complete your registration
        </p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 p-4 overflow-y-auto">
        {!voiceSession ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-24 h-24 bg-healthcare-100 rounded-full flex items-center justify-center mb-4">
              <Mic className="w-12 h-12 text-healthcare-500" />
            </div>
            <h3 className="text-lg font-medium text-healthcare-900 mb-2">
              Ready to Start
            </h3>
            <p className="text-healthcare-600 mb-6 max-w-sm">
              Click the button below to begin your voice-assisted patient registration
            </p>
            <button
              onClick={startNewSession}
              disabled={isLoading}
              className="px-6 py-3 bg-healthcare-500 hover:bg-healthcare-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
            >
              {isLoading ? 'Connecting...' : 'Start Voice Registration'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Messages will be rendered here */}
            <AnimatePresence>
              {voiceSession.messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-healthcare-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="bg-gray-100 px-4 py-3 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Voice Controls */}
      {voiceSession && (
        <div className="p-4 border-t border-healthcare-200 bg-gray-50/50">
          <div className="flex items-center justify-center gap-4">
            {/* Mute/Unmute Button */}
            <button
              onClick={toggleMute}
              className={`p-3 rounded-full transition-colors ${
                isMuted
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-healthcare-100 text-healthcare-600 hover:bg-healthcare-200'
              }`}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>

            {/* Record Button */}
            <button
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              disabled={isLoading}
              className={`p-4 rounded-full transition-all duration-200 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 text-white voice-recording'
                  : 'bg-healthcare-500 hover:bg-healthcare-600 text-white'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            {/* Audio Playback Button */}
            <button
              onClick={togglePlayback}
              className={`p-3 rounded-full transition-colors ${
                isPlaying
                  ? 'bg-medical-500 text-white'
                  : 'bg-medical-100 text-medical-600 hover:bg-medical-200'
              }`}
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-center text-healthcare-600 mt-3">
            {isRecording ? 'Recording... Click to stop' : 'Click microphone to speak'}
          </p>
        </div>
      )}
    </div>
  )
}
