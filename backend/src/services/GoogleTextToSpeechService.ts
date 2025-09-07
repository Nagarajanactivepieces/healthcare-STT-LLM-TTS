import { TextToSpeechClient, protos } from '@google-cloud/text-to-speech';
import { config } from '../config';

export class GoogleTextToSpeechService {
  private client: TextToSpeechClient;

  constructor() {
    this.client = new TextToSpeechClient({
      projectId: config.google.projectId,
      keyFilename: config.google.keyFilename,
    });
  }

  async synthesizeSpeech(text: string, options?: {
    languageCode?: string;
    voiceName?: string;
    ssmlGender?: 'MALE' | 'FEMALE' | 'NEUTRAL';
    audioEncoding?: 'MP3' | 'LINEAR16' | 'OGG_OPUS';
    speakingRate?: number;
    pitch?: number;
  }): Promise<Buffer> {
    try {
      // Clean and prepare text
      const cleanText = this.cleanTextForSpeech(text);
      
      if (!cleanText.trim()) {
        throw new Error('No text provided for speech synthesis');
      }

      const request: protos.google.cloud.texttospeech.v1.ISynthesizeSpeechRequest = {
        input: { text: cleanText },
        voice: {
          languageCode: options?.languageCode || 'en-US',
          name: options?.voiceName || 'en-US-Journey-D', // High-quality neural voice
          ssmlGender: this.mapGender(options?.ssmlGender || 'FEMALE'),
        },
        audioConfig: {
          audioEncoding: this.mapAudioEncoding(options?.audioEncoding || 'MP3'),
          speakingRate: options?.speakingRate || 1.0,
          pitch: options?.pitch || 0.0,
          volumeGainDb: 0.0,
          sampleRateHertz: options?.audioEncoding === 'LINEAR16' ? 22050 : undefined,
        },
      };

      console.log('Synthesizing speech for text:', cleanText.substring(0, 100) + '...');
      
      const [response] = await this.client.synthesizeSpeech(request);

      if (!response.audioContent) {
        throw new Error('No audio content received from TTS service');
      }

      console.log('Speech synthesis successful');
      return Buffer.from(response.audioContent as Uint8Array);
    } catch (error) {
      console.error('Text-to-speech error:', error);
      throw new Error(`Text-to-speech failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async synthesizeSSML(ssml: string, options?: {
    languageCode?: string;
    voiceName?: string;
    ssmlGender?: 'MALE' | 'FEMALE' | 'NEUTRAL';
    audioEncoding?: 'MP3' | 'LINEAR16' | 'OGG_OPUS';
    speakingRate?: number;
    pitch?: number;
  }): Promise<Buffer> {
    try {
      const request: protos.google.cloud.texttospeech.v1.ISynthesizeSpeechRequest = {
        input: { ssml },
        voice: {
          languageCode: options?.languageCode || 'en-US',
          name: options?.voiceName || 'en-US-Journey-D',
          ssmlGender: this.mapGender(options?.ssmlGender || 'FEMALE'),
        },
        audioConfig: {
          audioEncoding: this.mapAudioEncoding(options?.audioEncoding || 'MP3'),
          speakingRate: options?.speakingRate || 1.0,
          pitch: options?.pitch || 0.0,
          volumeGainDb: 0.0,
          sampleRateHertz: options?.audioEncoding === 'LINEAR16' ? 22050 : undefined,
        },
      };

      const [response] = await this.client.synthesizeSpeech(request);

      if (!response.audioContent) {
        throw new Error('No audio content received from TTS service');
      }

      return Buffer.from(response.audioContent as Uint8Array);
    } catch (error) {
      console.error('SSML text-to-speech error:', error);
      throw error;
    }
  }

  async getAvailableVoices(languageCode = 'en-US'): Promise<protos.google.cloud.texttospeech.v1.IVoice[]> {
    try {
      const [response] = await this.client.listVoices({
        languageCode,
      });

      return response.voices || [];
    } catch (error) {
      console.error('Error fetching available voices:', error);
      return [];
    }
  }

  // Helper method to create SSML with proper emphasis for healthcare context
  createHealthcareSSML(text: string, options?: {
    emphasis?: 'strong' | 'moderate' | 'reduced';
    rate?: 'x-slow' | 'slow' | 'medium' | 'fast' | 'x-fast';
    pause?: 'short' | 'medium' | 'long';
  }): string {
    const cleanText = this.cleanTextForSpeech(text);
    const emphasis = options?.emphasis || 'moderate';
    const rate = options?.rate || 'medium';
    
    let ssml = '<speak>';
    
    if (rate !== 'medium') {
      ssml += `<prosody rate="${rate}">`;
    }
    
    if (emphasis !== 'moderate') {
      ssml += `<emphasis level="${emphasis}">`;
    }
    
    ssml += cleanText;
    
    if (emphasis !== 'moderate') {
      ssml += '</emphasis>';
    }
    
    if (rate !== 'medium') {
      ssml += '</prosody>';
    }
    
    if (options?.pause) {
      const pauseDuration = options.pause === 'short' ? '300ms' : 
                           options.pause === 'medium' ? '500ms' : '800ms';
      ssml += `<break time="${pauseDuration}"/>`;
    }
    
    ssml += '</speak>';
    
    return ssml;
  }

  private cleanTextForSpeech(text: string): string {
    return text
      .replace(/[^\w\s\.,!?;:\-'"()]/g, '') // Remove special characters except basic punctuation
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  private mapGender(gender: 'MALE' | 'FEMALE' | 'NEUTRAL'): protos.google.cloud.texttospeech.v1.SsmlVoiceGender {
    switch (gender) {
      case 'MALE':
        return protos.google.cloud.texttospeech.v1.SsmlVoiceGender.MALE;
      case 'FEMALE':
        return protos.google.cloud.texttospeech.v1.SsmlVoiceGender.FEMALE;
      case 'NEUTRAL':
        return protos.google.cloud.texttospeech.v1.SsmlVoiceGender.NEUTRAL;
      default:
        return protos.google.cloud.texttospeech.v1.SsmlVoiceGender.FEMALE;
    }
  }

  private mapAudioEncoding(encoding: 'MP3' | 'LINEAR16' | 'OGG_OPUS'): protos.google.cloud.texttospeech.v1.AudioEncoding {
    switch (encoding) {
      case 'MP3':
        return protos.google.cloud.texttospeech.v1.AudioEncoding.MP3;
      case 'LINEAR16':
        return protos.google.cloud.texttospeech.v1.AudioEncoding.LINEAR16;
      case 'OGG_OPUS':
        return protos.google.cloud.texttospeech.v1.AudioEncoding.OGG_OPUS;
      default:
        return protos.google.cloud.texttospeech.v1.AudioEncoding.MP3;
    }
  }
}
