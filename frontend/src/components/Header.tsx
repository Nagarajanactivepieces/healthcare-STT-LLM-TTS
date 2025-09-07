import { Stethoscope, Activity } from 'lucide-react'

export function Header() {
  return (
    <header className="bg-white/90 backdrop-blur-sm border-b border-healthcare-200 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-healthcare-500 rounded-lg">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-healthcare-900">
                MedVoice Registration
              </h1>
              <p className="text-sm text-healthcare-600">
                AI-Powered Patient Registration Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-medical-600">
            <Activity className="w-4 h-4" />
            <span className="text-sm font-medium">Live Voice Assistant</span>
            <div className="w-2 h-2 bg-medical-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </header>
  )
}
