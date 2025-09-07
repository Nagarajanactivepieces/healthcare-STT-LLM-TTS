// Text-to-Speech service using Web Speech API
class TextToSpeechService {
  private synthesis: SpeechSynthesis;
  private voice: SpeechSynthesisVoice | null = null;
  private isSupported: boolean;

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.isSupported = 'speechSynthesis' in window;
    
    // Initialize voice when voices are loaded
    this.initializeVoice();
    
    // Some browsers need to wait for voices to load
    if (this.synthesis.onvoiceschanged !== undefined) {
      this.synthesis.onvoiceschanged = () => {
        this.initializeVoice();
      };
    }
  }

  private initializeVoice(): void {
    if (!this.isSupported) return;

    const voices = this.synthesis.getVoices();
    
    // Prefer English voices, especially female voices for healthcare context
    const preferredVoices = [
      'Google US English Female',
      'Microsoft Zira - English (United States)',
      'Alex', // macOS
      'Samantha', // macOS  
      'Karen', // macOS
    ];

    // Try to find a preferred voice
    for (const preferredName of preferredVoices) {
      const found = voices.find(voice => 
        voice.name.includes(preferredName) || 
        voice.name === preferredName
      );
      if (found) {
        this.voice = found;
        return;
      }
    }

    // Fallback to any English voice
    this.voice = voices.find(voice => voice.lang.startsWith('en')) || voices[0] || null;
  }

  public async speak(text: string, options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
  }): Promise<void> {
    if (!this.isSupported) {
      console.warn('Text-to-speech is not supported in this browser');
      options?.onError?.(new Error('Text-to-speech not supported'));
      return;
    }

    // Stop any currently speaking text
    this.stop();

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set voice if available
      if (this.voice) {
        utterance.voice = this.voice;
      }

      // Configure speech parameters
      utterance.rate = options?.rate ?? 0.9; // Slightly slower for healthcare
      utterance.pitch = options?.pitch ?? 1.0;
      utterance.volume = options?.volume ?? 0.8;
      utterance.lang = 'en-US';

      // Set up event handlers
      utterance.onstart = () => {
        options?.onStart?.();
      };

      utterance.onend = () => {
        options?.onEnd?.();
        resolve();
      };

      utterance.onerror = (error) => {
        options?.onError?.(error);
        reject(error);
      };

      // Speak the text
      this.synthesis.speak(utterance);
    });
  }

  public stop(): void {
    if (this.isSupported && this.synthesis.speaking) {
      this.synthesis.cancel();
    }
  }

  public pause(): void {
    if (this.isSupported && this.synthesis.speaking) {
      this.synthesis.pause();
    }
  }

  public resume(): void {
    if (this.isSupported && this.synthesis.paused) {
      this.synthesis.resume();
    }
  }

  public get isSpeaking(): boolean {
    return this.isSupported && this.synthesis.speaking;
  }

  public get isPaused(): boolean {
    return this.isSupported && this.synthesis.paused;
  }

  public get supported(): boolean {
    return this.isSupported;
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.isSupported ? this.synthesis.getVoices() : [];
  }
}

// Create a singleton instance
export const textToSpeechService = new TextToSpeechService();
export default textToSpeechService;
