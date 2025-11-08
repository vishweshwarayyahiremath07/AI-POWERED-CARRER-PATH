import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';
import authRoutes from './routes/auth.js';
import assessmentRoutes from './routes/assessments.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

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

// Salary conversion endpoint: converts a provided salary range to INR using live exchange rates
app.get('/api/salary', async (req, res) => {
  try {
    const { baseSalary = '', from = 'USD', to = 'INR' } = req.query;
    const salaryStr = String(baseSalary || '').trim();

    if (!salaryStr) {
      return res.json({ success: false, message: 'baseSalary query param required' });
    }

    // Parse numeric parts from range
    const parts = salaryStr.split(/[-–—]|to/i).map(p => p.trim()).filter(Boolean);
    const nums = parts.map(p => Number(p.replace(/[^0-9.]/g, ''))).filter(n => Number.isFinite(n));
    if (nums.length === 0) {
      return res.json({ success: false, message: 'No numeric salary found' });
    }

    // Fetch exchange rate from exchangerate.host
    const apiUrl = `https://api.exchangerate.host/latest?base=${encodeURIComponent(String(from))}&symbols=${encodeURIComponent(String(to))}`;
    let rate = null;
    try {
      const r = await fetch(apiUrl);
      const j = await r.json();
      rate = j?.rates?.[String(to)];
    } catch (e) {
      console.warn('Exchange rate fetch failed, falling back to default');
    }

    // Use fallback rate if fetch failed
    if (!rate || typeof rate !== 'number') rate = 82.5;

    const converted = nums.map(n => Math.round(n * rate));

    const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amt);

    const resultRange = converted.length === 1 ? formatINR(converted[0]) : `${formatINR(converted[0])} - ${formatINR(converted[1])}`;

    return res.json({ success: true, salaryRangeINR: resultRange, exchangeRate: rate, from, to });
  } catch (err) {
    console.error('Salary endpoint error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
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

    // Start the server
    app.listen(PORT, () => {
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
