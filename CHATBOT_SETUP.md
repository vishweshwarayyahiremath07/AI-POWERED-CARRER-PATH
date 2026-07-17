# Chatbot Setup Guide

## ✅ Setup Complete!

Your chatbot has been fully configured with the Google Gemini API. Here's what was done:

### 1. API Key Configuration
- ✅ Google API Key added to `backend/.env` file
- ✅ API Key: `AIzaSyDm0OcR4cGLOhn0suTinA_O9v0dVRsa53g`
- ✅ Model: `gemini-2.0-flash` (fast, recommended)
- ✅ Alternatives: `gemini-2.5-flash`, `gemini-2.5-pro` (more capable)
- ✅ Max Tokens: `1024`

### 2. Backend Updates
- ✅ Updated chat endpoint to use Gemini API v1 format
- ✅ Added career-focused system prompt
- ✅ Improved error handling and logging
- ✅ Added health check endpoint at `/health`
- ✅ Fixed missing `jobSalaryCache` and `getExchangeRate` functions

### 3. Frontend Updates
- ✅ Improved ChatWidget error handling
- ✅ Added loading state ("Thinking..." indicator)
- ✅ Better button states (disabled when sending or empty)
- ✅ Improved message display with word wrapping

## 🚀 How to Start

### 1. Setup Frontend Environment
**Important:** Create a `.env` file in the root directory:
```bash
# Windows PowerShell
.\setup-frontend-env.ps1

# Windows CMD
setup-frontend-env.bat

# Or manually create .env file:
VITE_BACKEND_URL=http://localhost:3001
```

### 2. Backend Server
```bash
cd backend
npm install  # If not already done
npm start    # Starts server on http://localhost:3001
```

### 3. Frontend
```bash
npm install  # If not already done
npm run dev  # Starts frontend on http://localhost:8080
```

**Note:** After creating/updating `.env` file, restart the frontend server.

## 🧪 Testing the Chatbot

1. Start the backend server (port 3001)
2. Start the frontend (port 8080)
3. Click the chat button (💬) in the bottom-right corner
4. Ask career-related questions like:
   - "What skills do I need for software engineering?"
   - "What is the average salary for a data scientist?"
   - "How do I become a product manager?"

## 🔍 Health Check

You can verify the API key and database status by visiting:
```
http://localhost:3001/health
```

This will show:
```json
{
  "status": "ok",
  "timestamp": "2024-...",
  "services": {
    "database": "connected" or "disconnected",
    "geminiApi": "configured" or "not configured"
  },
  "chatbot": "ready" or "not ready",
  "model": "gemini-2.0-flash",
  "note": "Chatbot works without database. Auth and assessments require database."
}
```

**Note:** The chatbot will work as long as `"chatbot": "ready"` is true, even if the database is disconnected.

## 📝 Notes

- The chatbot is focused on career guidance and will redirect non-career questions
- The API key is stored in `backend/.env` (not committed to git)
- If you need to update the API key, run: `cd backend && npm run setup-env`

## 🐛 Troubleshooting

### Database Connection Error?
**Good News:** The chatbot works without the database! The server will start even if MySQL is not running.

- ⚠️ If you see "Database connection failed", the server will still start
- ✅ Chatbot endpoint (`/api/chat`) works without database
- ❌ Auth and assessment endpoints require database
- 💡 To enable full features: Start MySQL in XAMPP Control Panel

### Chatbot not responding?
1. Check if backend server is running: `http://localhost:3001/health`
2. Check browser console for errors
3. Verify API key in `backend/.env` file
4. Check backend server logs for API errors
5. Verify health endpoint shows `"chatbot": "ready"`

### CORS errors?
- Make sure frontend is running on `http://localhost:8080`
- Backend CORS is configured to allow this origin

### API errors?
- Verify the API key is valid and has Gemini API access
- Check Google Cloud Console for API quota/limits
- Review backend server logs for detailed error messages

### Server won't start? (Port conflicts)
- The server now automatically finds an available port (3001-3010)
- If you see port conflict errors:
  1. **Windows PowerShell:** Run `.\backend\kill-port.ps1 3001 3002` to kill processes
  2. **Windows CMD:** Run `backend\kill-port.bat 3001 3002` to kill processes
  3. **Manual:** Find the process: `netstat -ano | findstr ":3001"`, then kill it: `taskkill /F /PID <process_id>`
- The server will automatically use the next available port if 3001 is busy
- Verify Node.js is installed: `node --version`
- Check backend logs for specific error messages

## 📚 API Endpoints

- `POST /api/chat` - Send a message to the chatbot
- `GET /health` - Health check and API key status

## 🎨 Chatbot Features

- ✅ Career-focused responses
- ✅ Real-time messaging
- ✅ Loading indicators
- ✅ Error handling
- ✅ Responsive design
- ✅ Mobile-friendly

Enjoy your fully working chatbot! 🎉

