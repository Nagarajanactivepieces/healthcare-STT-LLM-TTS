import OpenAI from 'openai';
import { config } from '../config';
import { PatientRegistrationData } from '@patient-registration/shared';

export interface ConversationContext {
  currentField: keyof PatientRegistrationData | null;
  collectedData: Partial<PatientRegistrationData>;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
}

export interface FieldExtractionResult {
  extractedValue: string | null;
  isValid: boolean;
  validationError?: string;
  confidence: number;
}

export interface ConversationResponse {
  response: string;
  nextField: keyof PatientRegistrationData | null;
  isComplete: boolean;
  extractedValue?: string;
}

export class OpenAIService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }

  async processConversationTurn(
    userInput: string,
    context: ConversationContext
  ): Promise<ConversationResponse> {
    try {
      // First, extract the value for the current field
      const extraction = await this.extractFieldValue(userInput, context.currentField, context);
      
      // Determine the next field in the sequence
      const nextField = this.getNextField(context.currentField);
      
      // Generate a conversational response
      const response = await this.generateResponse(userInput, extraction, context, nextField);
      
      return {
        response,
        nextField,
        isComplete: nextField === null,
        extractedValue: extraction.extractedValue || undefined,
      };
    } catch (error) {
      console.error('OpenAI conversation processing error:', error);
      throw new Error(`Conversation processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async extractFieldValue(
    userInput: string,
    currentField: keyof PatientRegistrationData | null,
    context: ConversationContext
  ): Promise<FieldExtractionResult> {
    if (!currentField) {
      // This is likely the first name
      return {
        extractedValue: this.extractSimpleValue(userInput, 'firstName'),
        isValid: true,
        confidence: 0.9,
      };
    }

    const systemPrompt = this.getFieldExtractionPrompt(currentField);
    const conversationHistory = context.conversationHistory
      .slice(-6) // Keep last 3 exchanges
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');

    try {
      const completion = await this.client.chat.completions.create({
        model: config.openai.model,
        max_tokens: 150,
        temperature: 0.1,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Context:\n${conversationHistory}\n\nCurrent field: ${currentField}\nUser input: "${userInput}"\n\nExtract the ${currentField} value from the user input.`,
          },
        ],
      });

      const response = completion.choices[0]?.message?.content?.trim() || '';
      
      // Parse the structured response
      return this.parseExtractionResponse(response, currentField);
    } catch (error) {
      console.error('Field extraction error:', error);
      // Fallback to simple extraction
      return {
        extractedValue: this.extractSimpleValue(userInput, currentField),
        isValid: true,
        confidence: 0.5,
      };
    }
  }

  private async generateResponse(
    userInput: string,
    extraction: FieldExtractionResult,
    context: ConversationContext,
    nextField: keyof PatientRegistrationData | null
  ): Promise<string> {
    const systemPrompt = `You are a friendly, professional healthcare voice assistant helping patients complete their registration. You should:

1. Be warm and reassuring
2. Acknowledge what the user said
3. Ask for the next piece of information naturally
4. Handle errors gracefully
5. Use healthcare-appropriate language

Current registration progress:
${Object.entries(context.collectedData)
  .filter(([_, value]) => value)
  .map(([key, value]) => `- ${key}: ${value}`)
  .join('\n')}`;

    const conversationHistory = context.conversationHistory
      .slice(-4)
      .map(msg => ({ role: msg.role as 'user' | 'assistant', content: msg.content }));

    try {
      const completion = await this.client.chat.completions.create({
        model: config.openai.model,
        max_tokens: config.openai.maxTokens || 200,
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversationHistory,
          {
            role: 'user',
            content: `User said: "${userInput}"
            
            ${extraction.extractedValue ? `I extracted: ${extraction.extractedValue}` : 'Could not extract a clear value'}
            ${nextField ? `Next field needed: ${nextField}` : 'Registration complete'}
            
            Generate an appropriate response.`,
          },
        ],
      });

      const response = completion.choices[0]?.message?.content?.trim() || '';
      
      // Add context-specific prompts if needed
      if (nextField) {
        return this.enhanceResponseWithFieldPrompt(response, nextField);
      }
      
      return response;
    } catch (error) {
      console.error('Response generation error:', error);
      // Fallback response
      return this.generateFallbackResponse(extraction, nextField);
    }
  }

  private getFieldExtractionPrompt(field: keyof PatientRegistrationData): string {
    const prompts: Record<keyof PatientRegistrationData, string> = {
      firstName: 'Extract the first name from the user input. Return only the name, no other text.',
      lastName: 'Extract the last name from the user input. Return only the name, no other text.',
      dateOfBirth: 'Extract the date of birth and format it as MM/DD/YYYY. Handle various date formats.',
      ssn: 'Extract the Social Security Number. Format as XXX-XX-XXXX. Remove any spaces or non-numeric characters except hyphens.',
      email: 'Extract the email address. Validate that it contains @ and a domain.',
      maritalStatus: 'Extract marital status. Map to one of: Single, Married, Divorced, Widowed, Separated.',
      phone: 'Extract phone number. Format as (XXX) XXX-XXXX. Handle various input formats.',
      addressType: 'Extract address type. Map to one of: Home, Work, Temporary.',
      street: 'Extract the street address including number and name.',
      city: 'Extract the city name.',
      state: 'Extract the state. Convert to 2-letter abbreviation if full name is given.',
      country: 'Extract the country name. Default to "United States" if not specified.',
      zip: 'Extract ZIP code. Format as 5 digits or 5+4 format (XXXXX-XXXX).',
    };

    return `You are a healthcare data extraction assistant. ${prompts[field]}

    Rules:
    - Return only the extracted value
    - If you cannot extract a clear value, return "UNCLEAR"
    - Handle common speech-to-text errors
    - Be flexible with input formats
    - For unclear input, return "UNCLEAR"`;
  }

  private parseExtractionResponse(response: string, field: keyof PatientRegistrationData): FieldExtractionResult {
    const value = response.trim();
    
    if (value === 'UNCLEAR' || !value) {
      return {
        extractedValue: null,
        isValid: false,
        confidence: 0.1,
      };
    }

    // Basic validation based on field type
    const isValid = this.validateFieldValue(value, field);
    
    return {
      extractedValue: value,
      isValid,
      confidence: isValid ? 0.9 : 0.6,
    };
  }

  private validateFieldValue(value: string, field: keyof PatientRegistrationData): boolean {
    switch (field) {
      case 'firstName':
      case 'lastName':
        return /^[a-zA-Z\s\-']{1,50}$/.test(value);
      case 'email':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      case 'phone':
        return /^\(\d{3}\)\s\d{3}-\d{4}$/.test(value) || /^\d{10}$/.test(value.replace(/\D/g, ''));
      case 'ssn':
        return /^\d{3}-\d{2}-\d{4}$/.test(value);
      case 'zip':
        return /^\d{5}(-\d{4})?$/.test(value);
      case 'dateOfBirth':
        return /^\d{2}\/\d{2}\/\d{4}$/.test(value);
      default:
        return value.length > 0 && value.length <= 100;
    }
  }

  private extractSimpleValue(userInput: string, field: keyof PatientRegistrationData): string {
    // Simple fallback extraction for when OpenAI is unavailable
    const cleaned = userInput.trim();
    
    switch (field) {
      case 'phone':
        const phoneMatch = cleaned.match(/\d{10}/);
        if (phoneMatch) {
          const phone = phoneMatch[0];
          return `(${phone.substring(0, 3)}) ${phone.substring(3, 6)}-${phone.substring(6)}`;
        }
        return cleaned;
      case 'email':
        const emailMatch = cleaned.match(/\S+@\S+\.\S+/);
        return emailMatch ? emailMatch[0] : cleaned;
      case 'ssn':
        const ssnMatch = cleaned.match(/\d{9}/);
        if (ssnMatch) {
          const ssn = ssnMatch[0];
          return `${ssn.substring(0, 3)}-${ssn.substring(3, 5)}-${ssn.substring(5)}`;
        }
        return cleaned;
      default:
        return cleaned;
    }
  }

  private getNextField(currentField: keyof PatientRegistrationData | null): keyof PatientRegistrationData | null {
    const fieldOrder: (keyof PatientRegistrationData)[] = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'ssn',
      'email',
      'maritalStatus',
      'phone',
      'addressType',
      'street',
      'city',
      'state',
      'country',
      'zip',
    ];

    if (!currentField) {
      return 'firstName';
    }

    const currentIndex = fieldOrder.indexOf(currentField);
    return currentIndex >= 0 && currentIndex < fieldOrder.length - 1
      ? fieldOrder[currentIndex + 1]
      : null;
  }

  private enhanceResponseWithFieldPrompt(response: string, nextField: keyof PatientRegistrationData): string {
    const fieldPrompts: Record<keyof PatientRegistrationData, string> = {
      firstName: 'What is your first name?',
      lastName: 'What is your last name?',
      dateOfBirth: 'What is your date of birth? Please say it like "January 15th, 1990".',
      ssn: 'Please provide your Social Security Number.',
      email: 'What is your email address?',
      maritalStatus: 'What is your marital status?',
      phone: 'What is your phone number?',
      addressType: 'Is this your home, work, or temporary address?',
      street: 'What is your street address?',
      city: 'What city do you live in?',
      state: 'What state do you live in?',
      country: 'What country do you live in?',
      zip: 'What is your ZIP code?',
    };

    if (!response.includes('?')) {
      return `${response} ${fieldPrompts[nextField]}`;
    }
    
    return response;
  }

  private generateFallbackResponse(
    extraction: FieldExtractionResult,
    nextField: keyof PatientRegistrationData | null
  ): string {
    if (!extraction.extractedValue) {
      return "I didn't quite catch that. Could you please repeat it?";
    }

    if (nextField) {
      return `Thank you! I've recorded ${extraction.extractedValue}. Now, what is your ${nextField}?`;
    }

    return 'Perfect! I have collected all your information. Please review the form and submit when ready.';
  }
}
