import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

export interface Config {
  server: {
    port: number;
    nodeEnv: string;
    frontendUrl: string;
  };
  google: {
    projectId: string;
    keyFilename: string;
    speechToText: {
      language: string;
      model: string;
      sampleRate: number;
    };
    textToSpeech: {
      language: string;
      voiceName: string;
      audioEncoding: string;
    };
  };
  openai: {
    apiKey: string;
    model: string;
    maxTokens: number;
  };
  livekit: {
    apiKey: string;
    apiSecret: string;
    wsUrl: string;
  };
  security: {
    jwtSecret: string;
    corsOrigins: string[];
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  uploads: {
    maxFileSize: number;
    uploadDir: string;
  };
  logging: {
    level: string;
  };
}

function validateEnvironment(): void {
  const required = [
    'GOOGLE_CLOUD_PROJECT_ID',
    'GOOGLE_APPLICATION_CREDENTIALS',
    'OPENAI_API_KEY',
    'LIVEKIT_API_KEY',
    'LIVEKIT_API_SECRET',
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    console.error('Please check your .env file and ensure all required variables are set.');
    process.exit(1);
  }
}

// Validate environment variables
validateEnvironment();

export const config: Config = {
  server: {
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
  google: {
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID!,
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS!,
    speechToText: {
      language: process.env.SPEECH_TO_TEXT_LANGUAGE || 'en-US',
      model: process.env.SPEECH_TO_TEXT_MODEL || 'latest_long',
      sampleRate: parseInt(process.env.SPEECH_SAMPLE_RATE || '16000', 10),
    },
    textToSpeech: {
      language: process.env.TEXT_TO_SPEECH_LANGUAGE || 'en-US',
      voiceName: process.env.TEXT_TO_SPEECH_VOICE_NAME || 'en-US-Journey-D',
      audioEncoding: process.env.TEXT_TO_SPEECH_AUDIO_ENCODING || 'MP3',
    },
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY!,
    model: process.env.OPENAI_MODEL || 'gpt-4',
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500', 10),
  },
  livekit: {
    apiKey: process.env.LIVEKIT_API_KEY!,
    apiSecret: process.env.LIVEKIT_API_SECRET!,
    wsUrl: process.env.LIVEKIT_WS_URL || 'ws://localhost:7880',
  },
  security: {
    jwtSecret: process.env.JWT_SECRET || 'default_jwt_secret_change_in_production',
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5173').split(','),
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  uploads: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

// Log configuration (excluding sensitive data)
console.log('Configuration loaded:', {
  server: config.server,
  google: {
    projectId: config.google.projectId,
    speechToText: config.google.speechToText,
    textToSpeech: config.google.textToSpeech,
  },
  openai: {
    model: config.openai.model,
    maxTokens: config.openai.maxTokens,
  },
  livekit: {
    wsUrl: config.livekit.wsUrl,
  },
  security: {
    corsOrigins: config.security.corsOrigins,
  },
});

export default config;
