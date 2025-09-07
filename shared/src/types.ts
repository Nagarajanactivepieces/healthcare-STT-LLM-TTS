// Patient registration data types
export interface PatientRegistrationData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  ssn: string;
  email: string;
  maritalStatus: string;
  phone: string;
  addressType: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zip: string;
}

// Voice conversation types
export interface ConversationMessage {
  id: string;
  type: 'user' | 'agent';
  content: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface VoiceSessionState {
  sessionId: string;
  currentField: keyof PatientRegistrationData | null;
  collectedData: Partial<PatientRegistrationData>;
  messages: ConversationMessage[];
  isActive: boolean;
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// LiveKit configuration
export interface LiveKitConfig {
  wsUrl: string;
  token: string;
}

// Google Cloud configuration
export interface GoogleCloudConfig {
  projectId: string;
  keyFilename?: string;
  credentials?: any;
}
