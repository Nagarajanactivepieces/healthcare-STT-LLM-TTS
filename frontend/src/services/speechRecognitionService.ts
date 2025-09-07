// Speech Recognition service using Web Speech API
class SpeechRecognitionService {
  private recognition: any = null;
  private isSupported: boolean;
  private isListening: boolean = false;
  private continuousMode: boolean = false;
  
  constructor() {
    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    this.isSupported = !!SpeechRecognition;
    
    if (this.isSupported) {
      this.recognition = new SpeechRecognition();
      this.setupRecognition();
    }
  }

  private setupRecognition(): void {
    if (!this.recognition) return;

    // Configure recognition settings for turn-based conversation
    this.recognition.continuous = false; // Stop after getting one result
    this.recognition.interimResults = true; // Show interim results for better UX
    this.recognition.language = 'en-US';
    this.recognition.maxAlternatives = 1;
  }

  public async startListening(options?: {
    onStart?: () => void;
    onResult?: (transcript: string) => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
    timeout?: number;
  }): Promise<string> {
    if (!this.isSupported) {
      const error = new Error('Speech recognition is not supported in this browser');
      options?.onError?.(error);
      throw error;
    }

    if (this.isListening) {
      this.stopListening();
    }

    return new Promise((resolve, reject) => {
      this.isListening = true;

      // Set up event handlers
      this.recognition.onstart = () => {
        console.log('Speech recognition started');
        options?.onStart?.();
      };

      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.trim();
        console.log('Speech recognized:', transcript);
        options?.onResult?.(transcript);
        resolve(transcript);
      };

      this.recognition.onend = () => {
        console.log('Speech recognition ended');
        this.isListening = false;
        options?.onEnd?.();
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        this.isListening = false;
        const error = new Error(`Speech recognition error: ${event.error}`);
        options?.onError?.(error);
        reject(error);
      };

      // Set up timeout if specified
      if (options?.timeout) {
        setTimeout(() => {
          if (this.isListening) {
            this.stopListening();
            const error = new Error('Speech recognition timeout');
            options?.onError?.(error);
            reject(error);
          }
        }, options.timeout);
      }

      // Request microphone permission and start recognition
      this.recognition.start();
    });
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  public get listening(): boolean {
    return this.isListening;
  }

  public get supported(): boolean {
    return this.isSupported;
  }

  public startTurnListening(onResult: (transcript: string) => void, options?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
    onInterim?: (transcript: string) => void;
    timeout?: number;
  }): void {
    if (!this.isSupported) {
      console.error('Speech recognition not supported');
      options?.onError?.(new Error('Speech recognition not supported'));
      return;
    }

    // Always stop any existing recognition first
    if (this.isListening || this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
      this.isListening = false;
    }

    // Wait a moment before starting new recognition
    setTimeout(() => {
      this.continuousMode = true;
      let finalTranscript = '';
      
      this.startRecognition(onResult, options, finalTranscript);
    }, 100);
  }

  private startRecognition(onResult: (transcript: string) => void, options: any, finalTranscript: string): void {

    // Set up event handlers for turn-based listening
    this.recognition.onstart = () => {
      console.log('Turn-based speech recognition started');
      this.isListening = true;
      options?.onStart?.();
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      // Show interim results for better UX
      if (interimTranscript && options?.onInterim) {
        options.onInterim(interimTranscript);
      }
      
      // Process final result
      if (finalTranscript.trim().length > 0) {
        console.log('Turn speech recognized:', finalTranscript.trim());
        onResult(finalTranscript.trim());
        this.continuousMode = false;
        this.isListening = false;
      }
    };

    this.recognition.onend = () => {
      console.log('Turn speech recognition ended');
      this.isListening = false;
      options?.onEnd?.();
    };

    this.recognition.onerror = (event: any) => {
      console.log('Speech recognition error:', event.error);
      this.isListening = false;
      
      // Handle different error types
      if (event.error === 'not-allowed') {
        this.continuousMode = false;
        options?.onError?.(new Error('Microphone permission denied'));
        return;
      }
      
      if (event.error === 'aborted') {
        // Ignore aborted errors (happens when we stop recognition manually)
        console.log('Speech recognition aborted (normal)');
        return;
      }
      
      if (event.error === 'no-speech') {
        // Don't treat no-speech as a fatal error, just restart
        console.log('No speech detected, will try again...');
        options?.onEnd?.();
        return;
      }
      
      if (event.error === 'audio-capture') {
        options?.onError?.(new Error('Microphone not available'));
        return;
      }
      
      if (event.error === 'network') {
        options?.onError?.(new Error('Network error - check internet connection'));
        return;
      }
      
      // For other errors, just log and continue
      console.log(`Speech recognition error (${event.error}) - continuing...`);
      options?.onEnd?.();
    };

    // Set timeout if specified
    if (options?.timeout) {
      setTimeout(() => {
        if (this.isListening) {
          this.stopTurnListening();
          options?.onError?.(new Error('Speech recognition timeout'));
        }
      }, options.timeout);
    }

    // Start recognition
    try {
      this.recognition.start();
    } catch (error) {
      console.log('Error starting recognition:', error);
      this.isListening = false;
      options?.onError?.(error);
    }
  }

  public stopTurnListening(): void {
    this.continuousMode = false;
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  public pauseListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  public resumeListening(): void {
    if (this.continuousMode && !this.isListening) {
      this.recognition.start();
    }
  }

  public async requestPermission(): Promise<boolean> {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Close the stream immediately, we just wanted to check permission
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      return false;
    }
  }
}

// Create singleton instance
export const speechRecognitionService = new SpeechRecognitionService();
export default speechRecognitionService;
