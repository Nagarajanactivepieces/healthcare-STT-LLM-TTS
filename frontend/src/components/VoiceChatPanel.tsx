import { VoiceSessionState, PatientRegistrationData } from '@patient-registration/shared'
import { Mic, Volume2, VolumeX } from 'lucide-react'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import textToSpeechService from '../services/textToSpeechService'
import speechRecognitionService from '../services/speechRecognitionService'

interface VoiceChatPanelProps {
  voiceSession: VoiceSessionState | null
  onSessionUpdate: (session: VoiceSessionState) => void
  isLoading: boolean
}

// Patient fields in order for voice processing
const PATIENT_FIELDS = [
  'firstName',
  'lastName', 
  'dateOfBirth',
  'ssn',
  'email',
  'maritalStatus',
  'phone',
  'addressType',
  'street',
  'city',
  'state',
  'country',
  'zip'
] as const

export function VoiceChatPanel({ voiceSession, onSessionUpdate, isLoading }: VoiceChatPanelProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [lastSpokenMessageId, setLastSpokenMessageId] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  // Auto-speak agent messages (without auto-listening)
  useEffect(() => {
    if (!voiceSession || isMuted) return;
    
    const latestMessage = voiceSession.messages[voiceSession.messages.length - 1];
    if (latestMessage && 
        latestMessage.type === 'agent' && 
        latestMessage.id !== lastSpokenMessageId) {
      
      setLastSpokenMessageId(latestMessage.id);
      
      textToSpeechService.speak(latestMessage.content, {
        onStart: () => setIsPlaying(true),
        onEnd: () => {
          setIsPlaying(false);
          // Continue conversation after agent speaks (unless it's the final message)
          if (isConnected && !isMuted && !latestMessage.content.includes('Perfect! I have collected all your information')) {
            setTimeout(() => {
              if (isConnected && !isMuted && !isRecording && !isProcessing) {
                startListeningForResponse();
              }
            }, 800); // Shorter delay for more natural flow
          }
        },
        onError: (error) => {
          console.error('Text-to-speech error:', error);
          setIsPlaying(false);
        }
      });
    }
  }, [voiceSession?.messages, isMuted, lastSpokenMessageId, isConnected]);

  // Cleanup listening on unmount
  useEffect(() => {
    return () => {
      speechRecognitionService.stopTurnListening();
    }
  }, []);

  const connectToVoiceAssistant = async () => {
    if (!speechRecognitionService.supported) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    // Request microphone permission
    const hasPermission = await speechRecognitionService.requestPermission();
    if (!hasPermission) {
      alert('Microphone permission is required. Please allow microphone access and try again.');
      return;
    }

    setIsConnected(true);
    console.log('Voice assistant connected');
    
    // Start the conversation by adding a new agent message
    if (voiceSession) {
      const newMessage = {
        id: `msg_connect_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'agent' as const,
        content: "Great! I'm now connected and ready to help. Let's start with your first name. What is your first name?",
        timestamp: new Date()
      };

      const updatedSession = {
        ...voiceSession,
        messages: [...voiceSession.messages, newMessage]
      };

      onSessionUpdate(updatedSession);
    }
  }

  const disconnectFromVoiceAssistant = () => {
    speechRecognitionService.stopTurnListening();
    textToSpeechService.stop();
    setIsConnected(false);
    setIsRecording(false);
    setIsPlaying(false);
    setInterimTranscript('');
    console.log('Voice assistant disconnected');
  }

  const startListeningForResponse = () => {
    if (!isConnected || !speechRecognitionService.supported || isRecording) {
      return; // Don't start if already recording
    }

    setIsRecording(true);
    setInterimTranscript('');

    speechRecognitionService.startTurnListening(
      // On final voice input received
      async (transcript) => {
        setIsRecording(false);
        setInterimTranscript('');
        setIsProcessing(true);
        await handleVoiceInput(transcript);
        setIsProcessing(false);
      },
      {
        onStart: () => {
          console.log('Listening for user response');
        },
        onInterim: (transcript) => {
          setInterimTranscript(transcript);
        },
        onEnd: () => {
          setIsRecording(false);
          setInterimTranscript('');
        },
        onError: (error) => {
          console.log('Speech error:', error.message);
          setIsRecording(false);
          setInterimTranscript('');
          
          // Always retry unless it's a permission issue
          if (!error.message.includes('permission') && !error.message.includes('Microphone not available')) {
            // Silently retry after a short delay to maintain continuous conversation
            setTimeout(() => {
              if (isConnected && !isMuted && !isRecording) {
                startListeningForResponse();
              }
            }, 1500);
          }
        },
        timeout: 8000 // Shorter timeout for better UX
      }
    );
  }

  const handleVoiceInput = async (transcript: string) => {
    if (!voiceSession) return;

    // Add user message to session
    const userMessage = {
      id: `msg_user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'user' as const,
      content: transcript,
      timestamp: new Date()
    };

    const updatedSession = {
      ...voiceSession,
      messages: [...voiceSession.messages, userMessage]
    };

    onSessionUpdate(updatedSession);

    // Process the input and generate response
    await processVoiceResponse(transcript, updatedSession);
  }

  const processVoiceResponse = async (userInput: string, session: VoiceSessionState) => {
    // Simple AI-like logic for patient registration
    let response = '';
    let nextField: keyof PatientRegistrationData | null = null;
    let updatedData = { ...session.collectedData };

    // If no current field set, this is the first name
    if (session.currentField === null) {
      updatedData.firstName = userInput;
      nextField = 'lastName';
      response = `Thank you! I've recorded your first name as "${userInput}". Now, what's your last name?`;
    }
    // Process subsequent fields based on current field
    else {
      const currentFieldIndex = PATIENT_FIELDS.findIndex(field => field === session.currentField);
      
      // Update the current field
      if (session.currentField) {
        updatedData[session.currentField] = userInput;
      }
      
      // Move to next field
      const nextFieldIndex = currentFieldIndex + 1;
      if (nextFieldIndex < PATIENT_FIELDS.length) {
        nextField = PATIENT_FIELDS[nextFieldIndex] as keyof PatientRegistrationData;
        response = getFieldPrompt(nextField, userInput);
      } else {
        nextField = null;
        response = `Perfect! I have collected all your information. Please review the form and click 'Complete Registration' when ready.`;
      }
    }

    // Create agent response message
    const agentMessage = {
      id: `msg_agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'agent' as const,
      content: response,
      timestamp: new Date()
    };

    // Update session with new data and message
    const finalSession: VoiceSessionState = {
      ...session,
      currentField: nextField,
      collectedData: updatedData,
      messages: [...session.messages, agentMessage]
    };

    onSessionUpdate(finalSession);
  }

  const getFieldPrompt = (field: keyof PatientRegistrationData, previousValue: string): string => {
    const prompts = {
      firstName: `Hello! What's your first name?`,
      lastName: `Thank you ${previousValue}! What's your last name?`,
      dateOfBirth: `Thank you ${previousValue}! What's your date of birth? Please say it like 'January 1st, 1990'.`,
      ssn: `Great! Now I need your Social Security Number. Please say the digits clearly.`,
      email: `What's your email address? Please spell it out clearly.`,
      maritalStatus: `What's your marital status? Single, married, divorced, widowed, or separated?`,
      phone: `What's your phone number? Please say the digits clearly.`,
      addressType: `What type of address is this? Home, work, or temporary?`,
      street: `What's your street address?`,
      city: `What city do you live in?`,
      state: `What state do you live in? Please say the full name or abbreviation.`,
      country: `What country do you live in?`,
      zip: `Finally, what's your ZIP code?`
    };

    return prompts[field] || `Please provide your ${field}.`;
  }

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    
    if (newMutedState) {
      // Stop any currently playing speech and listening
      textToSpeechService.stop();
      speechRecognitionService.stopTurnListening();
      setIsPlaying(false);
      setIsRecording(false);
      setInterimTranscript('');
    }
  }

  const togglePlayback = () => {
    if (textToSpeechService.isSpeaking) {
      textToSpeechService.stop();
      setIsPlaying(false);
    } else if (textToSpeechService.isPaused) {
      textToSpeechService.resume();
      setIsPlaying(true);
    } else if (voiceSession && voiceSession.messages.length > 0) {
      // Replay the last agent message
      const lastAgentMessage = voiceSession.messages
        .filter(m => m.type === 'agent')
        .pop();
      
      if (lastAgentMessage && !isMuted) {
        textToSpeechService.speak(lastAgentMessage.content, {
          onStart: () => setIsPlaying(true),
          onEnd: () => setIsPlaying(false),
          onError: () => setIsPlaying(false)
        });
      }
    }
  }

  const startNewSession = () => {
    console.log('Starting new voice session...')
    
    // Create a voice session ready for input
    const mockSession: VoiceSessionState = {
      sessionId: `session_${Date.now()}`,
      currentField: null, // Will be set to firstName after first response
      collectedData: {},
      messages: [{
        id: `msg_init_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'agent',
        content: 'Hello! I\'m your voice assistant. I\'ll help you complete your patient registration. Click Connect to start the voice conversation.',
        timestamp: new Date()
      }],
      isActive: true
    }
    
    onSessionUpdate(mockSession)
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
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg relative ${
                      message.type === 'user'
                        ? 'bg-healthcare-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs opacity-70">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                      {message.type === 'agent' && isPlaying && message.id === lastSpokenMessageId && (
                        <div className="flex items-center gap-1 text-xs text-healthcare-600">
                          <Volume2 className="w-3 h-3 animate-pulse" />
                          <span>Speaking...</span>
                        </div>
                      )}
                    </div>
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
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-4">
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

            {/* Connect/Disconnect Button */}
            <button
              onClick={isConnected ? disconnectFromVoiceAssistant : connectToVoiceAssistant}
              disabled={isLoading || !voiceSession}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                isConnected
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              } ${(isLoading || !voiceSession) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isConnected ? 'Disconnect' : 'Connect'}
            </button>
            
            {/* Manual Speak Button (backup) */}
            {isConnected && !isRecording && (
              <button
                onClick={startListeningForResponse}
                disabled={isLoading || !isConnected}
                className="px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors"
              >
                🎤 Click to Speak
              </button>
            )}
          </div>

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

          {/* Recording Indicator */}
          {isRecording && (
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-red-600 font-medium">Recording...</span>
            </div>
          )}

          <p className="text-xs text-center text-healthcare-600 mt-3">
            {isConnected
              ? (isRecording 
                  ? '🎤 Listening... Speak clearly into your microphone' 
                  : isProcessing
                    ? '⏳ Processing your response...'
                    : 'Connected - Voice assistant will listen after speaking'
                )
              : 'Click Connect to start voice conversation'
            }
          </p>
          
          {/* Additional helpful text when listening */}
          {isRecording && (
            <p className="text-xs text-center text-blue-600 mt-1">
              Say your response clearly. The microphone will stop automatically when you finish.
            </p>
          )}
          
          {/* Show what user is currently saying */}
          {interimTranscript && (
            <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-center text-blue-600">
              You're saying: "{interimTranscript}"...
            </div>
          )}
        </div>
      )}
    </div>
  )
}
