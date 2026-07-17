import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import http from 'http';
import { testConnection } from './config/database.js';
import authRoutes from './routes/auth.js';
import assessmentRoutes from './routes/assessments.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
// Parse JSON bodies
app.use(express.json({ limit: '1mb' }));
// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));
// Enable CORS with configured options (registered after options are declared below)

// Robust CORS setup for common dev origins
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:8080',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://[::1]:8080',
  'http://localhost:5173', // Vite default port
  'http://127.0.0.1:5173',
  'http://localhost:3000', // Common React dev port
  'http://127.0.0.1:3000'
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) {
      console.log('[CORS] Request with no origin - allowing');
      return callback(null, true);
    }
    
    // Check if origin is in allowed list
    if (allowedOrigins.includes(origin)) {
      console.log(`[CORS] Allowing origin: ${origin}`);
      return callback(null, true);
    }
    
    // Allow local network IPs on common dev ports
    const localNetworkRegex = /^http:\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)\d+\.\d+:(8080|5173|3000)$/;
    if (localNetworkRegex.test(origin)) {
      console.log(`[CORS] Allowing local network origin: ${origin}`);
      return callback(null, true);
    }
    
    // In development, log but allow (for easier debugging)
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[CORS] Unallowed origin in development: ${origin} - allowing anyway`);
      return callback(null, true);
    }
    
    console.error(`[CORS] Blocked origin: ${origin}`);
    return callback(new Error(`CORS not allowed for origin: ${origin}`), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

// Register CORS now that corsOptions is defined
app.use(cors(corsOptions));

// Health check endpoint
app.get('/health', async (req, res) => {
  const apiKeyConfigured = !!(process.env.GOOGLE_API_KEY || process.env.BACKEND_GOOGLE_API_KEY);
  const dbConnected = await testConnection();
  
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: dbConnected ? 'connected' : 'disconnected',
      geminiApi: apiKeyConfigured ? 'configured' : 'not configured'
    },
    chatbot: apiKeyConfigured ? 'ready' : 'not ready',
    model: process.env.GOOGLE_MODEL || 'gemini-2.0-flash',
    note: dbConnected 
      ? 'All services available' 
      : 'Chatbot works without database. Auth and assessments require database.'
  });
});

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/assessments', assessmentRoutes);

// Salary cache for job salary endpoint
const jobSalaryCache = new Map();

// Exchange rate cache
const exchangeRateCache = { rate: 83.0, expires: 0 }; // Default INR rate, cache for 24 hours

async function getExchangeRate(from, to) {
  // Check cache first
  if (exchangeRateCache.expires > Date.now() && exchangeRateCache.from === from && exchangeRateCache.to === to) {
    return exchangeRateCache.rate;
  }
  
  // For now, return a default rate (you can integrate a real exchange rate API later)
  // USD to INR default rate
  const defaultRates = {
    'USD:INR': 83.0,
    'EUR:INR': 90.0,
    'GBP:INR': 105.0
  };
  
  const key = `${from}:${to}`;
  const rate = defaultRates[key] || 83.0;
  
  // Cache for 24 hours
  exchangeRateCache.rate = rate;
  exchangeRateCache.from = from;
  exchangeRateCache.to = to;
  exchangeRateCache.expires = Date.now() + (24 * 60 * 60 * 1000);
  
  return rate;
}

// Service account token caching
const saTokenCache = { token: null, expires: 0 };

function loadServiceAccount() {
  const saPath = process.env.GOOGLE_SERVICE_ACCOUNT_PATH;
  const saJson = process.env.GOOGLE_SA_JSON;
  if (saJson) {
    try { return JSON.parse(saJson); } catch (e) { return null; }
  }
  if (saPath) {
    try {
      const full = path.isAbsolute(saPath) ? saPath : path.join(process.cwd(), saPath);
      const txt = fs.readFileSync(full, 'utf8');
      return JSON.parse(txt);
    } catch (e) {
      console.warn('Failed to load service account JSON from', saPath, e?.message || e);
      return null;
    }
  }
  return null;
}

async function getAccessTokenFromServiceAccount() {
  const now = Math.floor(Date.now() / 1000);
  if (saTokenCache.token && saTokenCache.expires > Date.now()) return saTokenCache.token;
  const sa = loadServiceAccount();
  if (!sa || !sa.client_email || !sa.private_key) throw new Error('Service account JSON not available');

  // Build JWT
  const header = { alg: 'RS256', typ: 'JWT' };
  const scope = 'https://www.googleapis.com/auth/cloud-platform';
  const payload = {
    iss: sa.client_email,
    scope,
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };

  const base64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unsigned = `${base64url(header)}.${base64url(payload)}`;

  const sign = crypto.createSign('RSA-SHA256');
  sign.update(unsigned);
  const signature = sign.sign(sa.private_key, 'base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const jwt = `${unsigned}.${signature}`;

  // Exchange JWT for access token
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt })
  });
  if (!resp.ok) {
    const t = await resp.text().catch(() => '');
    throw new Error(`Token exchange failed: ${resp.status} ${t}`);
  }
  const j = await resp.json();
  if (!j.access_token) throw new Error('No access_token in token response');
  saTokenCache.token = j.access_token;
  saTokenCache.expires = Date.now() + ((j.expires_in || 3600) - 30) * 1000;
  return saTokenCache.token;
}

// GET /api/job-salary?title=Software+Engineer&location=India
app.get('/api/job-salary', async (req, res) => {
  try {
    const title = String(req.query.title || '').trim();
    const location = String(req.query.location || 'India').trim();
    if (!title) return res.status(400).json({ success: false, message: 'title required' });

    const key = `${title.toLowerCase()}::${location.toLowerCase()}`;
    const cached = jobSalaryCache.get(key);
    if (cached && cached.expires > Date.now()) {
      return res.json({ success: true, ...cached.data, cached: true });
    }

    // Use Adzuna if configured
    const appId = process.env.ADZUNA_APP_ID;
    const appKey = process.env.ADZUNA_APP_KEY;

    if (appId && appKey) {
      // Adzuna expects a country code; use 'in' for India by default
      const country = /india|in/i.test(location) ? 'in' : 'in';
      const apiUrl = `https://api.adzuna.com/v1/api/jobs/${country}/search/1?app_id=${encodeURIComponent(appId)}&app_key=${encodeURIComponent(appKey)}&what=${encodeURIComponent(title)}&where=${encodeURIComponent(location)}&results_per_page=5`;
      try {
        const r = await fetch(apiUrl);
        const j = await r.json();
        const results = Array.isArray(j.results) ? j.results : [];
        const salaries = results.map(r => ({ min: Number(r.salary_min) || null, max: Number(r.salary_max) || null })).filter(s => s.min || s.max);
        if (salaries.length > 0) {
          // compute median min and median max
          const mins = salaries.map(s => s.min || 0).sort((a,b)=>a-b);
          const maxs = salaries.map(s => s.max || 0).sort((a,b)=>a-b);
          const median = (arr) => arr[Math.floor(arr.length/2)];
          const medianMin = median(mins);
          const medianMax = median(maxs);

          // Convert to INR using cached exchange rate
          const rate = await getExchangeRate('USD', 'INR');

          const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(amt * rate));

          const salaryRangeINR = `${formatINR(medianMin)} - ${formatINR(medianMax)}`;
          const data = { source: 'adzuna', salaryRangeINR, minUSD: medianMin, maxUSD: medianMax, exchangeRate: rate };
          jobSalaryCache.set(key, { expires: Date.now() + (60 * 60 * 1000), data }); // 1 hour cache
          return res.json({ success: true, ...data });
        }
      } catch (e) {
        console.warn('Adzuna lookup failed', e?.message || e);
      }
    }

    // Fallback: no provider or failed lookup
    return res.json({ success: false, message: 'Salary data not available from provider. Configure ADZUNA_APP_ID/KEY to enable live lookups.' });
  } catch (err) {
    console.error('Job salary endpoint error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/chat -> proxy to Google Gemini API
app.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    console.log('[API] /api/chat received message:', message?.slice(0, 200));
    if (!message) {
      return res.status(400).json({ success: false, message: 'message required' });
    }

    const apiKey = process.env.GOOGLE_API_KEY || process.env.BACKEND_GOOGLE_API_KEY;
    // Use gemini-2.0-flash model (available in API v1, fast and recommended)
    // Alternatives: gemini-2.5-flash, gemini-2.5-pro, gemini-2.0-flash-lite
    const model = process.env.GOOGLE_MODEL || 'gemini-2.0-flash';

    if (!apiKey) {
      console.error('[API] Google API key not configured');
      return res.status(500).json({ 
        success: false, 
        message: 'Google API key not configured on server. Please set GOOGLE_API_KEY in .env file.' 
      });
    }

    // Build Gemini API v1 URL
    const url = `https://generativelanguage.googleapis.com/v1/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    // Create a career-focused prompt
    const careerPrompt = `You are a helpful career guidance assistant. Your role is to help users with career-related questions, including:
- Career path guidance and recommendations
- Skills required for specific careers
- Salary information and job market insights
- Educational requirements for careers
- Career transitions and advancement
- Job search tips and interview preparation

Be friendly, informative, and concise. If asked about non-career topics, politely redirect to career-related advice.

User question: ${message}`;

    // Gemini API v1 request format
    const requestBody = {
      contents: [{
        parts: [{
          text: careerPrompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: Number(process.env.GOOGLE_MAX_TOKENS) || 1024,
      }
    };

    console.log('[API] Calling Gemini API with model:', model);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    let responseData = null;
    try {
      responseData = await response.json();
    } catch (parseErr) {
      const text = await response.text().catch(() => '');
      console.error('[API] Failed to parse Gemini API response:', response.status, text);
      return res.status(502).json({ 
        success: false, 
        message: `Invalid response from API (${response.status})`,
        error: text.substring(0, 200)
      });
    }

    if (!response.ok) {
      console.error('[API] Gemini API error:', response.status, responseData);
      const errorMsg = responseData?.error?.message || responseData?.message || 'Unknown API error';
      return res.status(502).json({ 
        success: false, 
        message: `Gemini API error: ${errorMsg}`,
        details: responseData?.error
      });
    }

    // Parse Gemini API v1 response format
    let reply = null;
    if (responseData?.candidates && Array.isArray(responseData.candidates) && responseData.candidates.length > 0) {
      const candidate = responseData.candidates[0];
      if (candidate?.content?.parts && Array.isArray(candidate.content.parts)) {
        // Extract text from parts array
        reply = candidate.content.parts
          .map(part => part.text || '')
          .join('')
          .trim();
      }
    }

    // Fallback: check for blocked content or safety issues
    if (!reply && responseData?.candidates?.[0]?.finishReason) {
      const finishReason = responseData.candidates[0].finishReason;
      if (finishReason === 'SAFETY' || finishReason === 'RECITATION') {
        reply = 'I apologize, but I cannot provide a response to that question due to content safety policies. Please try rephrasing your question.';
      } else {
        reply = 'Sorry, I was unable to generate a response. Please try again.';
      }
    }

    // Final fallback
    if (!reply) {
      console.warn('[API] Unexpected response format:', JSON.stringify(responseData).substring(0, 500));
      reply = 'I apologize, but I encountered an issue processing your request. Please try again.';
    }

    console.log('[API] Generated reply length:', reply.length);
    return res.json({ success: true, reply });
  } catch (err) {
    console.error('[API] Chat proxy error:', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error while processing chat request',
      error: err.message 
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Helper function to find an available port
const findAvailablePort = (startPort, maxAttempts = 10) => {
  return new Promise((resolve, reject) => {
    let port = startPort;
    let attempts = 0;
    let testServer = null;
    
    const tryPort = () => {
      if (attempts >= maxAttempts) {
        if (testServer) testServer.close();
        return reject(new Error(`Could not find an available port after ${maxAttempts} attempts`));
      }
      
      testServer = http.createServer();
      
      testServer.once('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          attempts++;
          port++;
          testServer.close();
          tryPort();
        } else {
          testServer.close();
          reject(err);
        }
      });
      
      testServer.listen(port, () => {
        testServer.once('close', () => resolve(port));
        testServer.close();
      });
    };
    
    tryPort();
  });
};

// Start server
const startServer = async () => {
  try {
    // Test database connection (optional - chatbot works without it)
    const dbConnected = await testConnection();
    const dbStatus = dbConnected ? '✅ Connected' : '⚠️  Not connected (chatbot will still work)';

    // Find an available port
    const basePort = Number(PORT) || 3001;
    let currentPort;
    
    try {
      currentPort = await findAvailablePort(basePort);
      if (currentPort !== basePort) {
        console.log(`⚠️  Port ${basePort} is in use. Using port ${currentPort} instead.`);
      }
    } catch (error) {
      console.error('❌ Could not find an available port:', error.message);
      console.error('💡 Please free up ports 3001-3010 or kill existing node processes');
      process.exit(1);
    }

    // Start the server
    const server = app.listen(currentPort, () => {
      const apiKeyStatus = (process.env.GOOGLE_API_KEY || process.env.BACKEND_GOOGLE_API_KEY) 
        ? '✅ Configured' 
        : '❌ Not configured';
      
      const modelName = process.env.GOOGLE_MODEL || 'gemini-2.0-flash';
      console.log(`
🚀 Guide Me Careers Backend Server
📡 Server running on: http://localhost:${currentPort}
🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:8080'}
📊 Database: ${dbStatus}
🤖 Gemini API: ${apiKeyStatus} (Model: ${modelName})
🔧 Environment: ${process.env.NODE_ENV || 'development'}

📋 Available Endpoints:
   GET  /health                    - Health check
   POST /api/chat                  - Chatbot endpoint (works without database)
   POST /api/auth/register         - User registration (requires database)
   POST /api/auth/verify-otp       - Email verification (requires database)
   POST /api/auth/resend-otp       - Resend OTP (requires database)
   POST /api/auth/login            - User login (requires database)
   GET  /api/auth/profile          - Get user profile (requires database)
   POST /api/auth/logout           - User logout (requires database)
   GET  /api/assessments/questions - Get assessment questions (requires database)
   POST /api/assessments/start     - Start new assessment (requires database)
   POST /api/assessments/:id/response - Submit response (requires database)
   POST /api/assessments/:id/complete - Complete assessment (requires database)
   GET  /api/assessments/:id/results - Get assessment results (requires database)
   GET  /api/assessments/history   - Get user's assessment history (requires database)

💡 To initialize the database, run: npm run init-db
💡 To start XAMPP MySQL, open XAMPP Control Panel and start MySQL service
      `);
      
      if (!dbConnected) {
        console.log(`
⚠️  WARNING: Database is not connected.
   - Chatbot will work without database
   - Auth and assessment features require database
   - To enable full features, start MySQL in XAMPP Control Panel
        `);
      }
      
      if (!process.env.GOOGLE_API_KEY && !process.env.BACKEND_GOOGLE_API_KEY) {
        console.log(`
❌ WARNING: Google API key is not configured.
   - Chatbot will not work without API key
   - Run: cd backend && npm run setup-env
        `);
      }
    });

    server.on('error', (err) => {
      console.error('❌ Server error:', err);
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${currentPort} is already in use.`);
        console.error('💡 Please kill the process using this port or use a different port.');
        console.error('   To find and kill the process:');
        console.error(`   netstat -ano | findstr ":${currentPort}"`);
        console.error(`   taskkill /F /PID <process_id>`);
      }
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();
