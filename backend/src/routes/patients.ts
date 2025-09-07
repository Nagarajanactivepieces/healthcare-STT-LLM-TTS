import express from 'express';
import { PatientRegistrationData, ApiResponse } from '@patient-registration/shared';
import { PatientService } from '../services/PatientService';
import { ValidationService } from '../services/ValidationService';
import { logger } from '../utils/logger';

const router = express.Router();
const patientService = new PatientService();
const validationService = new ValidationService();

// GET /api/patients - Get all patients (for development/admin)
router.get('/', async (req, res) => {
  try {
    const patients = await patientService.getAllPatients();
    const response: ApiResponse = {
      success: true,
      data: patients,
      message: `Retrieved ${patients.length} patients`
    };
    res.json(response);
  } catch (error) {
    logger.error('Error fetching patients:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch patients'
    };
    res.status(500).json(response);
  }
});

// POST /api/patients - Register a new patient
router.post('/', async (req, res) => {
  try {
    const patientData: PatientRegistrationData = req.body;
    
    // Validate the patient data
    const validationResult = await validationService.validatePatientData(patientData);
    if (!validationResult.isValid) {
      const response: ApiResponse = {
        success: false,
        error: 'Validation failed',
        data: validationResult.errors
      };
      return res.status(400).json(response);
    }

    // Check for duplicate SSN
    const existingPatient = await patientService.getPatientBySSN(patientData.ssn);
    if (existingPatient) {
      const response: ApiResponse = {
        success: false,
        error: 'A patient with this SSN already exists'
      };
      return res.status(409).json(response);
    }

    // Create the patient
    const newPatient = await patientService.createPatient(patientData);
    
    const response: ApiResponse = {
      success: true,
      data: newPatient,
      message: 'Patient registered successfully'
    };
    
    logger.info(`New patient registered: ${newPatient.firstName} ${newPatient.lastName}`);
    res.status(201).json(response);
    
  } catch (error) {
    logger.error('Error registering patient:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to register patient'
    };
    res.status(500).json(response);
  }
});

// GET /api/patients/:id - Get a specific patient
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await patientService.getPatientById(id);
    
    if (!patient) {
      const response: ApiResponse = {
        success: false,
        error: 'Patient not found'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: patient
    };
    res.json(response);
    
  } catch (error) {
    logger.error('Error fetching patient:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch patient'
    };
    res.status(500).json(response);
  }
});

// PUT /api/patients/:id - Update a patient
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData: Partial<PatientRegistrationData> = req.body;
    
    // Validate the update data
    const validationResult = await validationService.validatePatientDataPartial(updateData);
    if (!validationResult.isValid) {
      const response: ApiResponse = {
        success: false,
        error: 'Validation failed',
        data: validationResult.errors
      };
      return res.status(400).json(response);
    }

    const updatedPatient = await patientService.updatePatient(id, updateData);
    
    if (!updatedPatient) {
      const response: ApiResponse = {
        success: false,
        error: 'Patient not found'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: updatedPatient,
      message: 'Patient updated successfully'
    };
    res.json(response);
    
  } catch (error) {
    logger.error('Error updating patient:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to update patient'
    };
    res.status(500).json(response);
  }
});

export default router;
