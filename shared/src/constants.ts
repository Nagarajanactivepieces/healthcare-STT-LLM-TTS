// Application constants and configuration

export const PATIENT_FIELDS = [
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
] as const;

export const MARITAL_STATUS_OPTIONS = [
  'Single',
  'Married',
  'Divorced',
  'Widowed',
  'Separated'
] as const;

export const ADDRESS_TYPE_OPTIONS = [
  'Home',
  'Work',
  'Temporary'
] as const;

export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
] as const;

export const DEFAULT_VOICE_CONFIG = {
  sampleRate: 16000,
  language: 'en-US',
  encoding: 'LINEAR16'
} as const;

export const API_ENDPOINTS = {
  PATIENT_REGISTRATION: '/api/patients',
  VOICE_SESSION: '/api/voice/session',
  VOICE_PROCESS: '/api/voice/process'
} as const;
