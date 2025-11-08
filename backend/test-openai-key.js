// Quick test script to verify OpenAI API key
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import OpenAI from 'openai';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '.env') });

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error('❌ OPENAI_API_KEY not found in .env file');
  process.exit(1);
}

console.log('🔍 Testing OpenAI API Key...');
console.log(`   Key starts with: ${apiKey.substring(0, 15)}...`);
console.log(`   Key ends with: ...${apiKey.substring(apiKey.length - 10)}`);
console.log(`   Key length: ${apiKey.length} characters`);
console.log('');

const openai = new OpenAI({
  apiKey: apiKey
});

(async () => {
  try {
    console.log('📡 Sending test request to OpenAI...');
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: 'Say "Hello"' }],
      max_tokens: 10
    });
    
    console.log('✅ SUCCESS! API key is valid and working!');
    console.log(`   Response: ${response.choices[0].message.content}`);
  } catch (error) {
    console.error('❌ ERROR: API key test failed');
    console.error(`   Status: ${error.status || 'Unknown'}`);
    console.error(`   Message: ${error.message || error}`);
    
    if (error.status === 401) {
      console.error('');
      console.error('🔑 This means your API key is invalid, expired, or revoked.');
      console.error('   Please:');
      console.error('   1. Go to https://platform.openai.com/api-keys');
      console.error('   2. Check if your key is active');
      console.error('   3. Generate a new key if needed');
      console.error('   4. Make sure you copy the ENTIRE key (it should start with sk-)');
      console.error('   5. Update the OPENAI_API_KEY in backend/.env');
    } else if (error.status === 429) {
      console.error('');
      console.error('⚠️  Rate limit exceeded. Wait a moment and try again.');
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      console.error('');
      console.error('🌐 Network error. Check your internet connection.');
    }
    
    process.exit(1);
  }
})();

