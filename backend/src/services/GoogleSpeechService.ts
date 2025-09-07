import { SpeechClient, protos } from '@google-cloud/speech';
import { config } from '../config';

export class GoogleSpeechService {
  private client: SpeechClient;

  constructor() {
    this.client = new SpeechClient({
      projectId: config.google.projectId,
      keyFilename: config.google.keyFilename,
    });
  }

  async transcribeAudio(audioBuffer: Buffer, options?: {
    sampleRateHertz?: number;
    languageCode?: string;
    enableAutomaticPunctuation?: boolean;
  }): Promise<string> {
    try {
      const request: protos.google.cloud.speech.v1.IRecognizeRequest = {
        config: {
          encoding: protos.google.cloud.speech.v1.RecognitionConfig.AudioEncoding.WEBM_OPUS,
          sampleRateHertz: options?.sampleRateHertz || 48000, // WebM Opus typical sample rate
          languageCode: options?.languageCode || 'en-US',
          enableAutomaticPunctuation: options?.enableAutomaticPunctuation ?? true,
          model: 'latest_long',
          useEnhanced: true,
        },
        audio: {
          content: audioBuffer.toString('base64'),
        },
      };

      const [response] = await this.client.recognize(request);
      
      if (!response.results || response.results.length === 0) {
        console.log('No speech recognition results');
        return '';
      }

      // Get the transcription from the first alternative of the first result
      const transcription = response.results
        .map(result => result.alternatives?.[0]?.transcript || '')
        .join(' ')
        .trim();

      console.log('Speech recognition result:', transcription);
      return transcription;
    } catch (error) {
      console.error('Speech recognition error:', error);
      throw new Error(`Speech recognition failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async transcribeAudioStream(audioBuffer: Buffer, options?: {
    sampleRateHertz?: number;
    languageCode?: string;
    enableAutomaticPunctuation?: boolean;
  }): Promise<string> {
    try {
      // For streaming recognition (future enhancement)
      // Currently using the regular recognize method
      return this.transcribeAudio(audioBuffer, options);
    } catch (error) {
      console.error('Stream speech recognition error:', error);
      throw error;
    }
  }

  async transcribeWithMultipleEncodings(audioBuffer: Buffer): Promise<string> {
    // Try multiple audio encodings in case the first one fails
    const encodings = [
      { encoding: protos.google.cloud.speech.v1.RecognitionConfig.AudioEncoding.WEBM_OPUS, sampleRate: 48000 },
      { encoding: protos.google.cloud.speech.v1.RecognitionConfig.AudioEncoding.OGG_OPUS, sampleRate: 48000 },
      { encoding: protos.google.cloud.speech.v1.RecognitionConfig.AudioEncoding.LINEAR16, sampleRate: 16000 },
      { encoding: protos.google.cloud.speech.v1.RecognitionConfig.AudioEncoding.FLAC, sampleRate: 16000 },
    ];

    for (const { encoding, sampleRate } of encodings) {
      try {
        const request: protos.google.cloud.speech.v1.IRecognizeRequest = {
          config: {
            encoding,
            sampleRateHertz: sampleRate,
            languageCode: 'en-US',
            enableAutomaticPunctuation: true,
            model: 'latest_long',
            useEnhanced: true,
          },
          audio: {
            content: audioBuffer.toString('base64'),
          },
        };

        const [response] = await this.client.recognize(request);
        
        if (response.results && response.results.length > 0) {
          const transcription = response.results
            .map(result => result.alternatives?.[0]?.transcript || '')
            .join(' ')
            .trim();

          if (transcription) {
            console.log(`Speech recognition successful with encoding: ${encoding}`);
            return transcription;
          }
        }
      } catch (error) {
        console.log(`Failed with encoding ${encoding}:`, error instanceof Error ? error.message : error);
        continue;
      }
    }

    throw new Error('Speech recognition failed with all attempted encodings');
  }
}
