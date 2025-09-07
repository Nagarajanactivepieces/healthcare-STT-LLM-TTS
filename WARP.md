# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Architecture

This is a **monorepo** for an AI-powered patient registration system that uses real-time voice streaming. The architecture is split into three main packages:

### Core Architecture
- **Frontend** (`/frontend`): React 18 + TypeScript SPA with Vite, TailwindCSS, and LiveKit client
- **Backend** (`/backend`): Express.js API server with LiveKit server SDK, Google Cloud STT/TTS, and LLM integration 
- **Shared** (`/shared`): Common TypeScript types, validation functions, and constants shared across packages

### Key Technical Components
- **Real-time Voice**: LiveKit for WebSocket-based voice streaming between frontend and backend
- **AI Integration**: OpenAI/Anthropic for conversation flow, Google Cloud for speech processing
- **Split-screen UI**: Voice chat panel (left) syncs with auto-filling registration form (right)
- **Type Safety**: Full TypeScript coverage with shared types via `@patient-registration/shared`

## Development Commands

### Primary Development Workflow
```bash
# Start all services in development mode (recommended)
npm run dev

# Start individual services
npm run dev:frontend    # React dev server on :3000
npm run dev:backend     # Express server on :3001
```

**Note**: If you encounter import/export issues during build, run `npm run clean && npm install` to reset the workspace.

### Building
```bash
# Build all packages (builds shared first, then backend, then frontend)
npm run build

# Build individual packages
npm run build:shared    # Must build first - other packages depend on this
npm run build:backend
npm run build:frontend
```

### Testing
```bash
# Run all tests
npm run test

# Run tests for specific packages
npm run test:frontend   # Vitest
npm run test:backend    # Vitest
```

### Linting
```bash
npm run lint            # Lint all packages
npm run lint:frontend   # ESLint for frontend
npm run lint:backend    # ESLint for backend
```

### Utilities
```bash
npm run clean          # Remove all build artifacts and node_modules
```

## Environment Setup

The project requires **three separate .env files**:

1. **Root `.env`** (not currently used but reserved)
2. **`backend/.env`** - Server configuration:
   ```bash
   NODE_ENV=development
   PORT=3001
   FRONTEND_URL=http://localhost:3000
   LIVEKIT_API_KEY=your_key
   LIVEKIT_API_SECRET=your_secret
   LIVEKIT_WS_URL=ws://localhost:7880
   GOOGLE_CLOUD_PROJECT_ID=your_project
   GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json
   OPENAI_API_KEY=your_key
   ```
3. **`frontend/.env`** - Client configuration:
   ```bash
   VITE_API_BASE_URL=http://localhost:3001/api
   VITE_LIVEKIT_WS_URL=ws://localhost:7880
   VITE_APP_NAME=MedVoice Registration
   VITE_ENABLE_ANIMATIONS=true
   ```

## Critical Dependencies

### External Services Required
- **LiveKit Server**: Real-time voice streaming (local or cloud)
- **Google Cloud Platform**: Speech-to-Text and Text-to-Speech APIs
- **OpenAI/Anthropic**: LLM for conversation intelligence

### Package Dependencies
- **Shared package dependency**: Frontend and backend both depend on `@patient-registration/shared`
- **Build order matters**: Always build `shared` first, then `backend`, then `frontend`
- **Workspace setup**: Uses npm workspaces - install packages from root with `npm install`

## Code Organization Patterns

### Shared Types and Validation
- All patient data types defined in `/shared/src/types.ts`
- Validation functions in `/shared/src/validation.ts` (name length, age limits, email format, phone format, SSN, ZIP)
- Constants in `/shared/src/constants.ts` (patient fields, dropdown options, API endpoints)

### Frontend Structure
- **Components**: `/frontend/src/components/` - React components including `VoiceChatPanel`, `PatientRegistrationForm`, `Header`
- **Services**: `/frontend/src/services/` - API and LiveKit client services  
- **Hooks**: `/frontend/src/hooks/` - Custom React hooks
- **Real-time sync**: Voice session state automatically updates form fields

### Backend Structure  
- **Routes**: `/backend/src/routes/` - Express routes (`patients.ts`, `voice.ts`)
- **Services**: `/backend/src/services/` - Business logic (`LiveKitService`, `PatientService`, `VoiceService`, `ValidationService`)
- **Middleware**: Security, error handling, rate limiting
- **Config**: Environment and service configurations

### Patient Registration Flow
Sequential collection of: Personal info → Contact info → Address info
- Real-time validation using shared validation functions
- LiveKit streams audio between voice chat and form
- Form auto-updates as voice agent collects data

## Testing Approach

- **Framework**: Vitest for all packages
- **Frontend**: Component and integration tests
- **Backend**: API endpoint and service tests
- **Shared**: Validation function unit tests

## Healthcare-Specific Validation Rules

- Names: ≤20 characters, no numbers
- Age: ≤100 years old (calculated from date of birth)  
- SSN: Standard US format with unique validation
- Phone: US phone number format
- ZIP: 5 or 9-digit US ZIP codes
- States: US state abbreviations only

## Performance Considerations

- **Real-time Requirements**: Voice streaming requires low-latency WebSocket connections
- **Audio Processing**: Large audio files (10MB limit on API endpoints)
- **Rate Limiting**: 100 requests per 15-minute window per IP
- **Build Optimization**: Vite for fast frontend builds, TypeScript compilation for backend

## Security Features

- Helmet.js security headers
- CORS configuration with explicit origins
- Rate limiting middleware
- Input validation and sanitization
- Audio file validation
- Session management for voice sessions

## Known Issues & Workarounds

### Build Issues
- **Shared module imports**: If you get "not exported" errors during Vite build, ensure the shared package is built first with `npm run build:shared`
- **Workspace dependencies**: Run `npm run clean && npm install` if you encounter module resolution issues

### Development Status
- **Voice functionality**: Core voice streaming logic is implemented as TODOs - LiveKit integration needs completion
- **Tests**: Test files are not yet implemented (causes test script to fail with "No test files found")
- **ESLint config**: Frontend ESLint configuration is missing (causes lint script to fail)
