import { 
  PatientRegistrationData,
  validateName,
  validateAge,
  validateEmail,
  validatePhone,
  validateSSN,
  validateZip
} from '@patient-registration/shared';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ValidationService {
  async validatePatientData(data: PatientRegistrationData): Promise<ValidationResult> {
    const errors: string[] = [];

    // Validate firstName
    if (!validateName(data.firstName)) {
      errors.push('First name must be 20 characters or less and contain no numbers');
    }

    // Validate lastName
    if (!validateName(data.lastName)) {
      errors.push('Last name must be 20 characters or less and contain no numbers');
    }

    // Validate age
    if (!validateAge(data.dateOfBirth)) {
      errors.push('Age must be 100 years or less');
    }

    // Validate email
    if (!validateEmail(data.email)) {
      errors.push('Please provide a valid email address');
    }

    // Validate phone
    if (!validatePhone(data.phone)) {
      errors.push('Please provide a valid phone number');
    }

    // Validate SSN
    if (!validateSSN(data.ssn)) {
      errors.push('Please provide a valid SSN in format XXX-XX-XXXX');
    }

    // Validate ZIP
    if (!validateZip(data.zip)) {
      errors.push('Please provide a valid ZIP code');
    }

    // Validate required fields
    const requiredFields = [
      'firstName', 'lastName', 'dateOfBirth', 'ssn', 'email',
      'maritalStatus', 'phone', 'addressType', 'street', 'city',
      'state', 'country', 'zip'
    ];

    for (const field of requiredFields) {
      if (!data[field as keyof PatientRegistrationData] || 
          data[field as keyof PatientRegistrationData].toString().trim() === '') {
        errors.push(`${field} is required`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  async validatePatientDataPartial(data: Partial<PatientRegistrationData>): Promise<ValidationResult> {
    const errors: string[] = [];

    // Only validate fields that are provided
    if (data.firstName !== undefined && !validateName(data.firstName)) {
      errors.push('First name must be 20 characters or less and contain no numbers');
    }

    if (data.lastName !== undefined && !validateName(data.lastName)) {
      errors.push('Last name must be 20 characters or less and contain no numbers');
    }

    if (data.dateOfBirth !== undefined && !validateAge(data.dateOfBirth)) {
      errors.push('Age must be 100 years or less');
    }

    if (data.email !== undefined && !validateEmail(data.email)) {
      errors.push('Please provide a valid email address');
    }

    if (data.phone !== undefined && !validatePhone(data.phone)) {
      errors.push('Please provide a valid phone number');
    }

    if (data.ssn !== undefined && !validateSSN(data.ssn)) {
      errors.push('Please provide a valid SSN in format XXX-XX-XXXX');
    }

    if (data.zip !== undefined && !validateZip(data.zip)) {
      errors.push('Please provide a valid ZIP code');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
