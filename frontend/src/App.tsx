import { useState } from 'react'
import { PatientRegistrationData, VoiceSessionState } from '@patient-registration/shared'
import { VoiceChatPanel } from './components/VoiceChatPanel'
import { PatientRegistrationForm } from './components/PatientRegistrationForm'
import { Header } from './components/Header'
import { Toaster } from 'sonner'

function App() {
  const [patientData, setPatientData] = useState<Partial<PatientRegistrationData>>({})
  const [voiceSession, setVoiceSession] = useState<VoiceSessionState | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleFieldUpdate = (field: keyof PatientRegistrationData, value: string) => {
    setPatientData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleVoiceSessionUpdate = (session: VoiceSessionState) => {
    setVoiceSession(session)
    
    // Sync voice session data to form
    Object.entries(session.collectedData).forEach(([key, value]) => {
      if (value) {
        handleFieldUpdate(key as keyof PatientRegistrationData, value)
      }
    })
  }

  const handleSubmitRegistration = async () => {
    setIsLoading(true)
    try {
      // TODO: Implement API call to submit patient registration
      console.log('Submitting patient registration:', patientData)
      
      // Placeholder implementation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Reset form after successful submission
      setPatientData({})
      setVoiceSession(null)
      
    } catch (error) {
      console.error('Failed to submit registration:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-healthcare-50 to-medical-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 h-[calc(100vh-200px)]">
          {/* Left Panel - Voice Chat Interface */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20">
            <VoiceChatPanel
              voiceSession={voiceSession}
              onSessionUpdate={handleVoiceSessionUpdate}
              isLoading={isLoading}
            />
          </div>

          {/* Right Panel - Patient Registration Form */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20">
            <PatientRegistrationForm
              patientData={patientData}
              onFieldUpdate={handleFieldUpdate}
              onSubmit={handleSubmitRegistration}
              isLoading={isLoading}
              voiceSession={voiceSession}
            />
          </div>
        </div>
      </main>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: 'bg-white border-healthcare-200',
        }}
      />
    </div>
  )
}

export default App
