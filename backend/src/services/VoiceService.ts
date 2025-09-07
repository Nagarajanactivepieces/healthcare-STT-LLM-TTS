import { VoiceSessionState, PatientRegistrationData } from '@patient-registration/shared';
import { v4 as uuidv4 } from 'uuid';
import { GoogleSpeechService } from './GoogleSpeechService';
import { GoogleTextToSpeechService } from './GoogleTextToSpeechService';
import { OpenAIService, ConversationContext, ConversationResponse } from './OpenAIService';

interface VoiceProcessingRequest {
  sessionId: string;
  currentField: keyof PatientRegistrationData | null;
  audioBuffer: Buffer;
}

interface VoiceProcessingResult {
  transcribedText: string;
  extractedValue: string | null;
  nextField: keyof PatientRegistrationData | null;
  agentResponse: string;
  audioBuffer?: Buffer;
  isComplete: boolean;
}

export class VoiceService {
  private sessions: Map<string, VoiceSessionState> = new Map();
  private googleSpeechService: GoogleSpeechService;
  private googleTTSService: GoogleTextToSpeechService;
  private openAIService: OpenAIService;

  constructor() {
    this.googleSpeechService = new GoogleSpeechService();
    this.googleTTSService = new GoogleTextToSpeechService();
    this.openAIService = new OpenAIService();
  }

  async processVoiceInput(request: VoiceProcessingRequest): Promise<VoiceProcessingResult> {
    try {
      console.log(`Processing voice input for session: ${request.sessionId}`);
      
      // Step 1: Transcribe audio using Google Cloud Speech-to-Text
      const transcribedText = await this.speechToText(request.audioBuffer);
      console.log('Transcription:', transcribedText);
      
      if (!transcribedText.trim()) {
        return {
          transcribedText: '',
          extractedValue: null,
          nextField: request.currentField,
          agentResponse: "I didn't hear anything. Could you please try again?",
          isComplete: false,
        };
      }

      // Step 2: Get current session state
      const session = this.sessions.get(request.sessionId);
      if (!session) {
        throw new Error(`Session ${request.sessionId} not found`);
      }

      // Step 3: Build conversation context for OpenAI
      const context: ConversationContext = {
        currentField: request.currentField,
        collectedData: session.collectedData,
        conversationHistory: session.messages.map(msg => ({
          role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.content,
        })),
      };

      // Step 4: Process conversation with OpenAI
      const aiResponse: ConversationResponse = await this.openAIService.processConversationTurn(
        transcribedText,
        context
      );

      // Step 5: Update session state
      await this.updateSessionState(
        request.sessionId,
        aiResponse.extractedValue || null,
        transcribedText,
        aiResponse.response,
        aiResponse.nextField
      );

      // Step 6: Generate audio response using Google Cloud TTS
      let audioBuffer: Buffer | undefined;
      try {
        audioBuffer = await this.synthesizeSpeech(aiResponse.response);
      } catch (error) {
        console.error('TTS error:', error);
        // Continue without audio - frontend will use fallback TTS
      }

      return {
        transcribedText,
        extractedValue: aiResponse.extractedValue || null,
        nextField: aiResponse.nextField,
        agentResponse: aiResponse.response,
        audioBuffer,
        isComplete: aiResponse.isComplete,
      };
    } catch (error) {
      console.error('Voice processing error:', error);
      throw new Error(`Voice processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async synthesizeSpeech(text: string): Promise<Buffer> {
    try {
      return await this.googleTTSService.synthesizeSpeech(text, {
        voiceName: 'en-US-Journey-D',
        audioEncoding: 'MP3',
        speakingRate: 1.0,
        pitch: 0.0,
      });
    } catch (error) {
      console.error('TTS synthesis error:', error);
      throw error;
    }
  }

  async getSessionStatus(sessionId: string): Promise<VoiceSessionState | null> {
    return this.sessions.get(sessionId) || null;
  }

  async endSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  async createSession(patientId: string): Promise<VoiceSessionState> {
    const sessionId = uuidv4();
    const session: VoiceSessionState = {
      sessionId,
      currentField: 'firstName',
      collectedData: {},
      messages: [],
      isActive: true
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  private async speechToText(audioBuffer: Buffer): Promise<string> {
    try {
      // Try multiple encoding approaches if the first fails
      return await this.googleSpeechService.transcribeWithMultipleEncodings(audioBuffer);
    } catch (error) {
      console.error('Speech-to-Text error:', error);
      // Return empty string instead of throwing to handle gracefully
      return '';
    }
  }

  private async updateSessionState(
    sessionId: string,
    extractedValue: string | null,
    userTranscript: string,
    agentResponse: string,
    nextField: keyof PatientRegistrationData | null
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Update collected data if we extracted a value
    if (extractedValue && session.currentField) {
      session.collectedData[session.currentField] = extractedValue;
    }

    // Add user message
    session.messages.push({
      id: uuidv4(),
      type: 'user',
      content: userTranscript,
      timestamp: new Date(),
    });

    // Add agent response message
    session.messages.push({
      id: uuidv4(),
      type: 'agent',
      content: agentResponse,
      timestamp: new Date(),
    });

    // Update current field for next turn
    session.currentField = nextField;
  }
}
