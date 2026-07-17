import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  console.error('❌ GOOGLE_API_KEY not found in environment');
  process.exit(1);
}

// List of model names to test (focus on available models)
const modelsToTest = [
  'gemini-2.0-flash',      // Recommended
  'gemini-2.5-flash',      // Newer
  'gemini-2.5-pro',        // More capable
  'gemini-2.0-flash-lite', // Lightweight
];

async function testModel(model) {
  const url = `https://generativelanguage.googleapis.com/v1/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: 'Hello'
          }]
        }]
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ ${model} - WORKS!`);
      return true;
    } else {
      console.log(`❌ ${model} - ${data.error?.message || 'Failed'}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${model} - Error: ${error.message}`);
    return false;
  }
}

async function listModels() {
  console.log('🔍 Listing available models...\n');
  const url = `https://generativelanguage.googleapis.com/v1/models?key=${encodeURIComponent(apiKey)}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (response.ok && data.models) {
      console.log('📋 Available models:\n');
      data.models.forEach(model => {
        console.log(`  - ${model.name}`);
        if (model.supportedGenerationMethods) {
          console.log(`    Methods: ${model.supportedGenerationMethods.join(', ')}`);
        }
      });
    } else {
      console.log('❌ Failed to list models:', data);
    }
  } catch (error) {
    console.log('❌ Error listing models:', error.message);
  }
}

async function main() {
  console.log('🧪 Testing Gemini API models...\n');
  console.log('='.repeat(50));
  
  // First, list available models
  await listModels();
  
  console.log('\n' + '='.repeat(50));
  console.log('\n🧪 Testing specific model names...\n');
  
  // Test each model
  for (const model of modelsToTest) {
    await testModel(model);
    await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between requests
  }
  
  console.log('\n✅ Testing complete!');
}

main().catch(console.error);

