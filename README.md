# 🏥 MedVoice Registration - AI-Powered Patient Registration Voice Agent

A production-ready patient registration system that uses AI voice technology to streamline the patient intake process. Built with TypeScript, React, LiveKit for real-time voice streaming, Google Cloud STT/TTS, and LLM integration for intelligent conversation flow.

![Healthcare Theme](https://img.shields.io/badge/Theme-Healthcare-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)
![React](https://img.shields.io/badge/React-18+-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![LiveKit](https://img.shields.io/badge/LiveKit-Voice_Streaming-orange)

## ✨ Features

### 🎯 Core Functionality
- **AI Voice Assistant**: Natural conversation flow for patient registration
- **Real-time Voice Streaming**: LiveKit integration for seamless audio communication
- **Split-Screen Interface**: Voice chat on the left, live form updates on the right
- **Auto-filling Forms**: Real-time synchronization between voice input and form fields
- **Smart Validation**: Client-side and server-side validation with healthcare-specific rules
- **Beautiful UI**: Modern healthcare-themed design with smooth animations

### 🔧 Technical Features
- **Production-ready Architecture**: Monorepo with shared types and utilities
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared modules
- **Real-time Communication**: WebSocket-based voice streaming with LiveKit
- **Cloud Integration**: Google Cloud Speech-to-Text and Text-to-Speech
- **LLM Processing**: OpenAI/Anthropic integration for intelligent conversation
- **Responsive Design**: Desktop and mobile-friendly interface
- **Error Handling**: Comprehensive error handling and user feedback

## 🏗️ Architecture

```
patient-registration-voice-agent/
├── frontend/          # React + TypeScript frontend
├── backend/           # Node.js + Express API server
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- Vite for development and building
- TailwindCSS for styling
- shadcn/ui for components
- Framer Motion for animations
- LiveKit Client for voice streaming

**Backend:**
- Node.js with Express
- TypeScript for type safety
- LiveKit Server SDK
- Google Cloud Speech-to-Text
- Google Cloud Text-to-Speech
- OpenAI/Anthropic for LLM processing
- Winston for logging

**Shared:**
- TypeScript type definitions
- Validation functions
- Constants and utilities

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Google Cloud Platform account
- LiveKit server (local or cloud)
- OpenAI API key (or Anthropic)

### Installation

1. **Clone and setup the project:**
   ```bash
   git clone <repository-url>
   cd patient-registration-voice-agent
   npm install
   ```

2. **Environment Configuration:**
   ```bash
   # Copy environment templates
   cp .env.example .env
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   
   # Edit the .env files with your configuration
   ```

3. **Configure Required Services:**

   **Google Cloud Setup:**
   - Create a Google Cloud project
   - Enable Speech-to-Text and Text-to-Speech APIs
   - Create a service account and download credentials
   - Set `GOOGLE_APPLICATION_CREDENTIALS` path

   **LiveKit Setup:**
   - Install LiveKit server or use cloud service
   - Get API key and secret
   - Set `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`

   **OpenAI Setup:**
   - Get OpenAI API key
   - Set `OPENAI_API_KEY`

4. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - Shared types build in watch mode

## 📋 Patient Registration Flow

The system collects the following patient information in order:

1. **Personal Information**
   - First Name (≤20 chars, no numbers)
   - Last Name (≤20 chars, no numbers)
   - Date of Birth (age ≤100 years)
   - Social Security Number (unique validation)

2. **Contact Information**
   - Email Address (valid format)
   - Phone Number (valid format)
   - Marital Status

3. **Address Information**
   - Address Type (Home/Work/Temporary)
   - Street Address
   - City
   - State
   - Country
   - ZIP Code (valid format)

## 🎨 UI/UX Design

### Design Principles
- **Healthcare Theme**: Calming blue and green color palette
- **Split-Screen Layout**: Voice chat and form side-by-side
- **Real-time Sync**: Form updates as voice agent collects data
- **Visual Feedback**: Active field highlighting and progress indicators
- **Smooth Animations**: Framer Motion for delightful interactions

### Color Palette
- **Primary**: Healthcare blues (#0ea5e9 family)
- **Secondary**: Medical greens (#22c55e family)
- **Background**: Gradient from light blue to light green
- **UI Elements**: Soft shadows and rounded corners

## 🔄 Conversation Flow

1. **Session Start**: User clicks "Start Voice Registration"
2. **LiveKit Connection**: Real-time voice room created
3. **AI Greeting**: Agent introduces itself and explains process
4. **Field Collection**: Sequential collection of all required fields
5. **Validation**: Real-time validation with error handling
6. **Confirmation**: Agent confirms collected information
7. **Submission**: Complete registration submitted to API
8. **Success**: User receives confirmation

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start all services
npm run dev:frontend     # Frontend only
npm run dev:backend      # Backend only

# Building
npm run build           # Build all packages
npm run build:frontend  # Build frontend
npm run build:backend   # Build backend
npm run build:shared    # Build shared types

# Testing
npm run test           # Run all tests
npm run test:frontend  # Frontend tests
npm run test:backend   # Backend tests

# Linting
npm run lint          # Lint all code
npm run lint:frontend # Frontend linting
npm run lint:backend  # Backend linting

# Utilities
npm run clean         # Clean all build artifacts
```

### Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API and LiveKit services
│   │   ├── lib/           # Utility libraries
│   │   └── types/         # Frontend-specific types
│   ├── public/            # Static assets
│   └── dist/              # Build output
├── backend/
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── middleware/    # Express middleware
│   │   ├── utils/         # Utility functions
│   │   └── config/        # Configuration
│   └── dist/              # Build output
├── shared/
│   ├── src/
│   │   ├── types.ts       # Shared type definitions
│   │   ├── validation.ts  # Validation functions
│   │   └── constants.ts   # App constants
│   └── dist/              # Build output
└── docs/                  # Documentation
```

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```bash
# Server
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# LiveKit
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
LIVEKIT_WS_URL=ws://localhost:7880

# Google Cloud
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json

# OpenAI
OPENAI_API_KEY=your_openai_key
```

**Frontend (.env):**
```bash
# API
VITE_API_BASE_URL=http://localhost:3001/api
VITE_LIVEKIT_WS_URL=ws://localhost:7880

# App
VITE_APP_NAME=MedVoice Registration
VITE_ENABLE_ANIMATIONS=true
```

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## 🚀 Deployment

### Production Build

```bash
npm run build
```

### Docker Deployment

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d
```

### Environment Setup

1. Set production environment variables
2. Configure Google Cloud credentials
3. Set up LiveKit server
4. Configure reverse proxy (nginx)
5. Enable HTTPS with SSL certificates

## 📚 API Documentation

### Endpoints

**Patient Registration:**
- `POST /api/patients` - Register new patient
- `GET /api/patients` - Get all patients (admin)
- `GET /api/patients/:id` - Get specific patient
- `PUT /api/patients/:id` - Update patient

**Voice Processing:**
- `POST /api/voice/session` - Create voice session
- `POST /api/voice/process` - Process voice input
- `POST /api/voice/text-to-speech` - Generate speech
- `GET /api/voice/session/:id` - Get session status
- `DELETE /api/voice/session/:id` - End session

## 🔒 Security

- Input validation and sanitization
- Rate limiting on API endpoints
- CORS configuration
- Helmet.js security headers
- Environment variable protection
- Audio file validation
- Session management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [LiveKit](https://livekit.io/) for real-time voice streaming
- [Google Cloud](https://cloud.google.com/) for Speech-to-Text and Text-to-Speech
- [OpenAI](https://openai.com/) for LLM processing
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Tailwind CSS](https://tailwindcss.com/) for styling

## 📞 Support

For questions or support, please open an issue in the GitHub repository.

---

**Built with ❤️ for healthcare professionals and patients**
