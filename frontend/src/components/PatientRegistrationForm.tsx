import { PatientRegistrationData, VoiceSessionState } from '@patient-registration/shared'
import { Check, User, Calendar, Hash, Mail, Heart, Phone, Home, MapPin, Globe, Archive } from 'lucide-react'
import { motion } from 'framer-motion'

interface PatientRegistrationFormProps {
  patientData: Partial<PatientRegistrationData>
  onFieldUpdate: (field: keyof PatientRegistrationData, value: string) => void
  onSubmit: () => void
  isLoading: boolean
  voiceSession: VoiceSessionState | null
}

// Local definition to avoid import issues during build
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

const fieldIcons = {
  firstName: User,
  lastName: User,
  dateOfBirth: Calendar,
  ssn: Hash,
  email: Mail,
  maritalStatus: Heart,
  phone: Phone,
  addressType: Home,
  street: MapPin,
  city: MapPin,
  state: MapPin,
  country: Globe,
  zip: Archive,
}

const fieldLabels = {
  firstName: 'First Name',
  lastName: 'Last Name',
  dateOfBirth: 'Date of Birth',
  ssn: 'Social Security Number',
  email: 'Email Address',
  maritalStatus: 'Marital Status',
  phone: 'Phone Number',
  addressType: 'Address Type',
  street: 'Street Address',
  city: 'City',
  state: 'State',
  country: 'Country',
  zip: 'ZIP Code',
}

export function PatientRegistrationForm({
  patientData,
  onFieldUpdate,
  onSubmit,
  isLoading,
  voiceSession
}: PatientRegistrationFormProps) {
  const currentField = voiceSession?.currentField
  const completedFields = Object.keys(patientData).filter(key => patientData[key as keyof PatientRegistrationData])
  const totalFields = PATIENT_FIELDS.length
  const progress = (completedFields.length / totalFields) * 100

  const handleInputChange = (field: keyof PatientRegistrationData, value: string) => {
    onFieldUpdate(field, value)
  }

  const isFieldCompleted = (field: string) => {
    return patientData[field as keyof PatientRegistrationData] !== undefined && 
           patientData[field as keyof PatientRegistrationData] !== ''
  }

  const canSubmit = completedFields.length === totalFields

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-healthcare-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-healthcare-900">
            Patient Registration Form
          </h2>
          <div className="text-sm text-healthcare-600">
            {completedFields.length}/{totalFields} completed
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-healthcare-100 rounded-full h-2">
          <motion.div
            className="bg-healthcare-500 h-2 rounded-full transition-all duration-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Form Fields */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="space-y-4">
          {PATIENT_FIELDS.map((field) => {
            const IconComponent = fieldIcons[field]
            const isCompleted = isFieldCompleted(field)
            const isCurrent = currentField === field
            
            return (
              <motion.div
                key={field}
                className={`relative p-4 border rounded-lg transition-all duration-200 ${
                  isCurrent
                    ? 'border-healthcare-500 bg-healthcare-50 shadow-md'
                    : isCompleted
                    ? 'border-medical-500 bg-medical-50'
                    : 'border-gray-200 bg-white'
                }`}
                animate={{
                  scale: isCurrent ? 1.02 : 1,
                  y: isCurrent ? -2 : 0
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-full ${
                    isCompleted
                      ? 'bg-medical-500 text-white'
                      : isCurrent
                      ? 'bg-healthcare-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {isCompleted ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <IconComponent className="w-4 h-4" />
                    )}
                  </div>
                  <label className="text-sm font-medium text-gray-900">
                    {fieldLabels[field]}
                  </label>
                  {isCurrent && (
                    <div className="flex items-center gap-1 ml-auto">
                      <div className="w-2 h-2 bg-healthcare-500 rounded-full animate-pulse" />
                      <span className="text-xs text-healthcare-600 font-medium">Active</span>
                    </div>
                  )}
                </div>
                
                <input
                  type={field === 'email' ? 'email' : field === 'dateOfBirth' ? 'date' : 'text'}
                  value={patientData[field] || ''}
                  onChange={(e) => handleInputChange(field, e.target.value)}
                  placeholder={`Enter your ${fieldLabels[field].toLowerCase()}`}
                  className={`w-full px-3 py-2 border rounded-md transition-colors ${
                    isCurrent
                      ? 'border-healthcare-500 focus:ring-2 focus:ring-healthcare-200'
                      : isCompleted
                      ? 'border-medical-500 bg-medical-50'
                      : 'border-gray-300 focus:border-healthcare-500 focus:ring-2 focus:ring-healthcare-200'
                  } focus:outline-none`}
                  disabled={isLoading}
                />

                {/* Voice feedback indicator */}
                {voiceSession && isCurrent && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute -right-1 -top-1"
                  >
                    <div className="w-3 h-3 bg-healthcare-500 rounded-full animate-pulse" />
                  </motion.div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Submit Button */}
      <div className="p-6 border-t border-healthcare-200 bg-gray-50/50">
        <button
          onClick={onSubmit}
          disabled={!canSubmit || isLoading}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
            canSubmit && !isLoading
              ? 'bg-medical-500 hover:bg-medical-600 text-white shadow-md hover:shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Submitting Registration...
            </div>
          ) : canSubmit ? (
            'Complete Registration'
          ) : (
            `Complete ${totalFields - completedFields.length} more field${
              totalFields - completedFields.length === 1 ? '' : 's'
            }`
          )}
        </button>
        
        {canSubmit && !isLoading && (
          <p className="text-xs text-center text-medical-600 mt-2">
            All required information has been collected
          </p>
        )}
      </div>
    </div>
  )
}
