// Quick script to verify the OpenAI API key is working
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import OpenAI from 'openai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file
dotenv.config({ path: join(__dirname, '.env') });

const apiKey = process.env.OPENAI_API_KEY;

console.log('🔍 Verifying OpenAI API Key...\n');

if (!apiKey) {
  console.error('❌ ERROR: OPENAI_API_KEY not found in .env file');
  console.error('   Make sure backend/.env exists and contains: OPENAI_API_KEY=your-key');
  process.exit(1);
}

console.log(`✅ API Key found in .env file`);
console.log(`   Key: ${apiKey.substring(0, 20)}...${apiKey.substring(apiKey.length - 10)}`);
console.log(`   Length: ${apiKey.length} characters\n`);

const openai = new OpenAI({
  apiKey: apiKey
});

console.log('📡 Testing API key with OpenAI...\n');

(async () => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: 'Say "Hello, the API key is working!"' }],
      max_tokens: 20
    });
    
    console.log('✅ SUCCESS! API key is valid and working!');
    console.log(`   Response: ${response.choices[0].message.content}`);
    console.log('\n💡 Your API key is correct. Make sure to restart your backend server:');
    console.log('   cd backend');
    console.log('   npm run dev');
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR: API key test failed\n');
    console.error(`   Status: ${error.status || 'Unknown'}`);
    console.error(`   Message: ${error.message || error}`);
    
    if (error.status === 401) {
      console.error('\n🔑 This means your API key is INVALID, EXPIRED, or REVOKED.');
      console.error('   Please:');
      console.error('   1. Go to https://platform.openai.com/api-keys');
      console.error('   2. Check if your key is active');
      console.error('   3. Generate a NEW key if needed');
      console.error('   4. Copy the ENTIRE key (should start with sk-)');
      console.error('   5. Update OPENAI_API_KEY in backend/.env');
    } else if (error.status === 429) {
      console.error('\n⚠️  Rate limit exceeded. Wait a moment and try again.');
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      console.error('\n🌐 Network error. Check your internet connection.');
    }
    
    process.exit(1);
  }
})();

