import express from 'express';
import { ApiResponse } from '@patient-registration/shared';
import { VoiceService } from '../services/VoiceService';
import { LiveKitService } from '../services/LiveKitService';
import { logger } from '../utils/logger';
import multer from 'multer';

const router = express.Router();

// Lazy initialization to ensure environment variables are loaded
let voiceService: VoiceService | null = null;
let liveKitService: LiveKitService | null = null;

const getVoiceService = () => {
  if (!voiceService) {
    voiceService = new VoiceService();
  }
  return voiceService;
};

const getLiveKitService = () => {
  if (!liveKitService) {
    liveKitService = new LiveKitService();
  }
  return liveKitService;
};

// Configure multer for audio file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  },
});

// POST /api/voice/session - Create a new voice session
router.post('/session', async (req, res) => {
  try {
    const { patientId } = req.body;
    
    // Create LiveKit room and access token
    const sessionData = await getLiveKitService().createVoiceSession(patientId);
    
    const response: ApiResponse = {
      success: true,
      data: sessionData,
      message: 'Voice session created successfully'
    };
    
    logger.info(`Voice session created for patient: ${patientId}`);
    res.json(response);
    
  } catch (error) {
    logger.error('Error creating voice session:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to create voice session'
    };
    res.status(500).json(response);
  }
});

// POST /api/voice/process - Process voice input and generate response
router.post('/process', upload.single('audio'), async (req, res) => {
  try {
    const { sessionId, currentField } = req.body;
    const audioBuffer = req.file?.buffer;
    
    if (!audioBuffer) {
      const response: ApiResponse = {
        success: false,
        error: 'No audio file provided'
      };
      return res.status(400).json(response);
    }

    // Process the audio through the voice pipeline
    const processedResult = await getVoiceService().processVoiceInput({
      sessionId,
      currentField,
      audioBuffer
    });
    
    const response: ApiResponse = {
      success: true,
      data: processedResult,
      message: 'Voice input processed successfully'
    };
    
    res.json(response);
    
  } catch (error) {
    logger.error('Error processing voice input:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to process voice input'
    };
    res.status(500).json(response);
  }
});

// POST /api/voice/text-to-speech - Convert text to speech
router.post('/text-to-speech', async (req, res) => {
  try {
    const { text, sessionId } = req.body;
    
    if (!text) {
      const response: ApiResponse = {
        success: false,
        error: 'No text provided'
      };
      return res.status(400).json(response);
    }

    // Generate speech from text
    const audioBuffer = await getVoiceService().synthesizeSpeech(text);
    
    // Set appropriate headers for audio response
    res.set({
      'Content-Type': 'audio/mp3',
      'Content-Length': audioBuffer.length.toString(),
    });
    
    res.send(audioBuffer);
    
  } catch (error) {
    logger.error('Error generating speech:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to generate speech'
    };
    res.status(500).json(response);
  }
});

// GET /api/voice/session/:sessionId - Get voice session status
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const sessionStatus = await getVoiceService().getSessionStatus(sessionId);
    
    if (!sessionStatus) {
      const response: ApiResponse = {
        success: false,
        error: 'Session not found'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: sessionStatus
    };
    res.json(response);
    
  } catch (error) {
    logger.error('Error fetching session status:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch session status'
    };
    res.status(500).json(response);
  }
});

// DELETE /api/voice/session/:sessionId - End voice session
router.delete('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    await getVoiceService().endSession(sessionId);
    await getLiveKitService().endVoiceSession(sessionId);
    
    const response: ApiResponse = {
      success: true,
      message: 'Voice session ended successfully'
    };
    res.json(response);
    
  } catch (error) {
    logger.error('Error ending voice session:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to end voice session'
    };
    res.status(500).json(response);
  }
});

export default router;
