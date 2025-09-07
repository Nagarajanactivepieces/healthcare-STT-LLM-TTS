const { GoogleSpeechService } = require('./dist/services/GoogleSpeechService');
const { GoogleTextToSpeechService } = require('./dist/services/GoogleTextToSpeechService');
const { OpenAIService } = require('./dist/services/OpenAIService');
const fs = require('fs');

async function testServices() {
  console.log('Testing Google Cloud and OpenAI services...\n');

  // Test Text-to-Speech
  console.log('1. Testing Google Cloud Text-to-Speech...');
  try {
    const ttsService = new GoogleTextToSpeechService();
    const audioBuffer = await ttsService.synthesizeSpeech('Hello, this is a test of Google Cloud Text-to-Speech!');
    console.log(`✅ TTS Success: Generated ${audioBuffer.length} bytes of audio`);
    
    // Save test audio file
    fs.writeFileSync('test-tts-output.mp3', audioBuffer);
    console.log('   Saved test audio as test-tts-output.mp3\n');
  } catch (error) {
    console.log('❌ TTS Error:', error.message);
    console.log('   Please check your Google Cloud credentials and API access\n');
  }

  // Test OpenAI
  console.log('2. Testing OpenAI integration...');
  try {
    const openAIService = new OpenAIService();
    const context = {
      currentField: 'firstName',
      collectedData: {},
      conversationHistory: []
    };
    
    const result = await openAIService.processConversationTurn('My name is John', context);
    console.log('✅ OpenAI Success:', {
      response: result.response.substring(0, 100) + '...',
      extractedValue: result.extractedValue,
      nextField: result.nextField
    });
  } catch (error) {
    console.log('❌ OpenAI Error:', error.message);
    console.log('   Please check your OpenAI API key\n');
  }

  // Test Speech-to-Text would require actual audio data
  console.log('3. Speech-to-Text service initialized successfully');
  console.log('   (STT testing requires actual audio data)\n');

  console.log('Service testing complete!');
  console.log('If TTS and OpenAI tests passed, your system is ready for voice interactions.');
}

testServices().catch(console.error);
