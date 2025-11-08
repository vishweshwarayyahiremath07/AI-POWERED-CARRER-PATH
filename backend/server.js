import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import OpenAI from 'openai';
import { testConnection } from './config/database.js';
import authRoutes from './routes/auth.js';
import assessmentRoutes from './routes/assessments.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from backend/.env (explicit path for reliability)
dotenv.config({ path: join(__dirname, '.env') });
// Optionally load extra env (won't override existing vars)
try { dotenv.config({ path: join(__dirname, '.env.gemini') }); } catch {}

const app = express();
const PORT = process.env.PORT || 3001;
const openAIKey = process.env.OPENAI_API_KEY || '';
let openai = null;
if (openAIKey) {
  try {
    openai = new OpenAI({
      apiKey: openAIKey
    });
    console.log('✅ OpenAI initialized successfully - Chatbot is ready!');
    console.log(`   API Key: ${openAIKey.substring(0, 10)}...${openAIKey.substring(openAIKey.length - 4)}`);
    
    // Test the API key with a simple request
    (async () => {
      try {
        const testResult = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10
        });
        console.log('✅ OpenAI API test successful - API key is valid');
      } catch (testErr) {
        console.warn('⚠️ OpenAI API test failed:', testErr?.message || testErr);
        console.warn('   The API key might be invalid or there might be network issues.');
      }
    })();
  } catch (e) {
    console.warn('⚠️ OpenAI initialization failed:', e?.message || e);
    console.warn('   Chatbot will work with fallback responses only.');
  }
} else {
  console.warn('⚠️ OPENAI_API_KEY not found in environment variables.');
  console.warn('   Chatbot will work with fallback responses only.');
  console.warn('   To enable AI responses, add OPENAI_API_KEY to backend/.env');
}

// Middleware
// Robust CORS setup for common dev origins
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:8080',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://[::1]:8080'
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || /^(http:\/\/192\.168\.|http:\/\/10\.|http:\/\/172\.(1[6-9]|2\d|3[0-1])\.)\d+\.\d+:8080$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS not allowed for origin: ${origin}`), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Guide Me Careers API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/assessments', assessmentRoutes);

// Config endpoint to let frontend know whether AI is configured
app.get('/api/config', (req, res) => {
  try {
    res.json({
      success: true,
      aiConfigured: !!openai
    });
  } catch (err) {
    res.status(500).json({ success: false, aiConfigured: false });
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

// Start server
const startServer = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('❌ Failed to connect to database. Please check your XAMPP MySQL service.');
      process.exit(1);
    }

    // Create HTTP server and attach Socket.IO
    const httpServer = createServer(app);

    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: (origin, callback) => {
          if (!origin) return callback(null, true);
          if (allowedOrigins.includes(origin) || /^(http:\/\/192\.168\.|http:\/\/10\.|http:\/\/172\.(1[6-9]|2\d|3[0-1])\.)\d+\.\d+:8080$/.test(origin)) {
            return callback(null, true);
          }
          return callback(new Error(`CORS not allowed for origin: ${origin}`), false);
        },
        credentials: true,
        methods: ['GET', 'POST'],
        allowedHeaders: ['Content-Type', 'Authorization']
      }
    });

    // Basic live support namespace/room
    const SUPPORT_ROOM = 'support';
    // Store conversation history per socket for context
    const conversationHistory = new Map();
    const MAX_HISTORY = 10; // Keep last 10 messages for context

    io.on('connection', (socket) => {
      const userId = socket.handshake.auth?.userId || socket.id;
      const role = socket.handshake.auth?.role === 'agent' ? 'agent' : 'user';

      // Initialize conversation history for this socket
      conversationHistory.set(socket.id, []);

      socket.join(SUPPORT_ROOM);
      socket.emit('system', { type: 'welcome', text: 'Connected to live support', ts: Date.now() });
      socket.to(SUPPORT_ROOM).emit('presence', { type: 'join', userId, role, ts: Date.now() });

      socket.on('message', (payload) => {
        if (!payload || typeof payload.text !== 'string') return;
        const msg = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          userId,
          role,
          text: payload.text.slice(0, 2000),
          ts: Date.now()
        };
        io.to(SUPPORT_ROOM).emit('message', msg);

        // Store message in conversation history
        const history = conversationHistory.get(socket.id) || [];
        history.push({ role: 'user', text: msg.text });
        // Keep only last MAX_HISTORY messages
        if (history.length > MAX_HISTORY) {
          history.shift();
        }
        conversationHistory.set(socket.id, history);

        // If a user speaks and OpenAI is configured, generate an AI reply
        if (role === 'user' && openai) {
          (async () => {
            try {
              console.log(`📨 Processing user message: "${msg.text.substring(0, 50)}..."`);
              
              // Build conversation messages for OpenAI (with context)
              const conversationMessages = [];
              
              // Add system message
              conversationMessages.push({
                role: 'system',
                content: `You are an expert career guidance assistant for "Guide Me Careers", an AI-powered career path recommendation platform. Your role is to help users discover their ideal career paths.

Guidelines:
- Provide friendly, encouraging, and professional advice
- Focus on career guidance, skill development, and career planning
- Keep responses concise (2-3 sentences when possible, max 4-5 for complex questions)
- Be specific and actionable
- If asked about assessments, mention they can take the career assessment on the platform
- If asked about specific careers, provide relevant information about skills, education, and opportunities
- Always be supportive and positive
- Use conversation context to provide more personalized and relevant responses`
              });
              
              // Add conversation history (last 10 messages)
              const recentHistory = history.slice(-MAX_HISTORY);
              recentHistory.forEach((h) => {
                if (h.role === 'user') {
                  conversationMessages.push({ role: 'user', content: h.text });
                } else if (h.role === 'assistant') {
                  conversationMessages.push({ role: 'assistant', content: h.text });
                }
              });
              
              // Add current user message
              conversationMessages.push({ role: 'user', content: msg.text });
              
              console.log('🤖 Calling OpenAI API...');
              const completion = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: conversationMessages,
                max_tokens: 500,
                temperature: 0.7
              });
              
              console.log('✅ OpenAI API response received');
              
              const aiText = completion.choices[0]?.message?.content?.trim() || '';
              console.log(`📝 Extracted text length: ${aiText.length} characters`);
              
              if (aiText) {
                const aiMsg = {
                  id: `${Date.now()}-ai-${Math.random().toString(36).slice(2)}`,
                  userId: 'openai',
                  role: 'agent',
                  text: aiText.slice(0, 2000),
                  ts: Date.now()
                };
                io.to(SUPPORT_ROOM).emit('message', aiMsg);
                
                // Store AI response in conversation history
                const updatedHistory = conversationHistory.get(socket.id) || [];
                updatedHistory.push({ role: 'assistant', text: aiText });
                if (updatedHistory.length > MAX_HISTORY) {
                  updatedHistory.shift();
                }
                conversationHistory.set(socket.id, updatedHistory);
              } else {
                // Fallback response
                const fallbackMsg = {
                  id: `${Date.now()}-fallback-${Math.random().toString(36).slice(2)}`,
                  userId: 'system',
                  role: 'agent',
                  text: 'I apologize, but I couldn\'t generate a response. Could you please rephrase your question? I\'m here to help with career guidance, assessments, and career path recommendations.',
                  ts: Date.now()
                };
                io.to(SUPPORT_ROOM).emit('message', fallbackMsg);
              }
            } catch (err) {
              // Enhanced error logging
              console.error('❌ OpenAI API Error Details:');
              console.error('   Message:', err?.message || 'Unknown error');
              console.error('   Error Type:', err?.constructor?.name || typeof err);
              console.error('   Stack:', err?.stack?.split('\n').slice(0, 3).join('\n') || 'No stack trace');
              
              // Check for specific error types
              let errorMessage = 'I\'m experiencing some technical difficulties. Please try asking your question again, or feel free to explore our career assessment feature while I get back online.';
              
              if (err?.message?.includes('API key') || err?.message?.includes('authentication')) {
                errorMessage = 'API key issue detected. Please check the backend configuration.';
                console.error('   ⚠️ API Key Error - Check OPENAI_API_KEY in .env file');
              } else if (err?.message?.includes('quota') || err?.message?.includes('limit') || err?.message?.includes('billing')) {
                errorMessage = 'API quota exceeded. Please try again later or check your API usage limits.';
                console.error('   ⚠️ Quota/Limit Error - API usage limit reached');
              } else if (err?.message?.includes('content_filter')) {
                errorMessage = 'Your question was blocked by safety filters. Please try rephrasing your question.';
                console.error('   ⚠️ Safety Filter - Content was blocked');
              } else if (err?.message) {
                // Show more helpful error for development
                if (process.env.NODE_ENV === 'development') {
                  console.error('   Full Error:', JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
                }
              }
              
              const errorMsg = {
                id: `${Date.now()}-error-${Math.random().toString(36).slice(2)}`,
                userId: 'system',
                role: 'agent',
                text: errorMessage,
                ts: Date.now()
              };
              io.to(SUPPORT_ROOM).emit('message', errorMsg);
            }
          })();
        } else if (role === 'user' && !openai) {
          // When AI isn't configured, emit a concise system notice (non-alarming)
          const notice = 'AI assistance is not yet configured. To enable conversational AI, set OPENAI_API_KEY in the backend. Meanwhile, you can explore our career assessments and browse careers.';
          const fallbackMsg = {
            id: `${Date.now()}-fallback-${Math.random().toString(36).slice(2)}`,
            userId: 'system',
            role: 'system',
            text: notice,
            ts: Date.now()
          };
          io.to(SUPPORT_ROOM).emit('message', fallbackMsg);
        }
      });

      socket.on('typing', (isTyping) => {
        socket.to(SUPPORT_ROOM).emit('typing', { userId, role, isTyping: !!isTyping });
      });

      socket.on('disconnect', () => {
        socket.to(SUPPORT_ROOM).emit('presence', { type: 'leave', userId, role, ts: Date.now() });
        // Clean up conversation history when socket disconnects
        conversationHistory.delete(socket.id);
      });
    });

    // Start the server
    httpServer.listen(PORT, () => {
      console.log(`
🚀 Guide Me Careers Backend Server
📡 Server running on: http://localhost:${PORT}
🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:8080'}
📊 Database: Connected
🔧 Environment: ${process.env.NODE_ENV || 'development'}

📋 Available Endpoints:
   GET  /health                    - Health check
   POST /api/auth/register         - User registration
   POST /api/auth/verify-otp       - Email verification
   POST /api/auth/resend-otp       - Resend OTP
   POST /api/auth/login            - User login
   GET  /api/auth/profile          - Get user profile
   POST /api/auth/logout           - User logout
   GET  /api/assessments/questions - Get assessment questions
   POST /api/assessments/start     - Start new assessment
   POST /api/assessments/:id/response - Submit response
   POST /api/assessments/:id/complete - Complete assessment
   GET  /api/assessments/:id/results - Get assessment results
   GET  /api/assessments/history   - Get user's assessment history

💡 To initialize the database, run: npm run init-db
      `);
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
