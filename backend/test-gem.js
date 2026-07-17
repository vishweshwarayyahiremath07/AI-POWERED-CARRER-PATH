// Small test script to call Google Generative Language API using local .env
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), './.env') });

const key = process.env.GOOGLE_API_KEY;
const model = process.env.GOOGLE_MODEL || 'gemini-1.5';

async function run() {
  if (!key) {
    console.error('No GOOGLE_API_KEY in environment');
    process.exit(1);
  }
  const url = `https://generativelanguage.googleapis.com/v1beta2/models/${encodeURIComponent(model)}:generate?key=${encodeURIComponent(key)}`;
  console.log('Calling URL:', url);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: { text: 'Hello from test' }, maxOutputTokens: 60 })
    });
    console.log('status', res.status);
    const text = await res.text();
    console.log('body:', text);
  } catch (e) {
    console.error('fetch error', e);
  }
}

run();
