import { PatientRegistrationData } from '@patient-registration/shared';
import { v4 as uuidv4 } from 'uuid';

export class PatientService {
  // In-memory storage for development (replace with actual database)
  private patients: Map<string, PatientRegistrationData & { id: string; createdAt: Date; updatedAt: Date }> = new Map();

  async getAllPatients() {
    return Array.from(this.patients.values());
  }

  async getPatientById(id: string) {
    return this.patients.get(id) || null;
  }

  async getPatientBySSN(ssn: string) {
    return Array.from(this.patients.values()).find(patient => patient.ssn === ssn) || null;
  }

  async createPatient(patientData: PatientRegistrationData) {
    const id = uuidv4();
    const now = new Date();
    
    const newPatient = {
      ...patientData,
      id,
      createdAt: now,
      updatedAt: now
    };

    this.patients.set(id, newPatient);
    return newPatient;
  }

  async updatePatient(id: string, updateData: Partial<PatientRegistrationData>) {
    const existingPatient = this.patients.get(id);
    if (!existingPatient) {
      return null;
    }

    const updatedPatient = {
      ...existingPatient,
      ...updateData,
      updatedAt: new Date()
    };

    this.patients.set(id, updatedPatient);
    return updatedPatient;
  }

  async deletePatient(id: string) {
    return this.patients.delete(id);
  }

  // For development - seed with sample data
  async seedSampleData() {
    const samplePatient: PatientRegistrationData = {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-01-01',
      ssn: '123-45-6789',
      email: 'john.doe@example.com',
      maritalStatus: 'Single',
      phone: '555-123-4567',
      addressType: 'Home',
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      country: 'USA',
      zip: '12345'
    };

    await this.createPatient(samplePatient);
  }
}
