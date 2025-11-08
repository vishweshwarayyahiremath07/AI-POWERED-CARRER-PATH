# Quick Setup: Add Your Gemini API Key

Your API key has been provided. To configure it, follow these steps:

## Option 1: Manual Setup (Recommended)

1. Navigate to the `backend` folder
2. Create a new file named `.env` (if it doesn't exist)
3. Copy the contents from `env.example` and add your API key:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=guide_me_careers

# Server Configuration
PORT=3001
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Email Configuration (for OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:8080

# Gemini API (for AI chat replies)
GEMINI_API_KEY=AIzaSyCr5KoutI9bmHUbqIUNQlTqB1ZMnl1kJaw
```

## Option 2: Quick PowerShell Command

Run this in PowerShell from the project root:

```powershell
cd backend
Copy-Item env.example .env
(Get-Content .env) -replace 'GEMINI_API_KEY=your-gemini-api-key', 'GEMINI_API_KEY=AIzaSyCr5KoutI9bmHUbqIUNQlTqB1ZMnl1kJaw' | Set-Content .env
```

## Verify Setup

1. Start your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Look for this message in the console:
   ```
   ✅ Gemini AI initialized successfully - Chatbot is ready!
   ```

3. If you see a warning instead, check that:
   - The `.env` file exists in the `backend` folder
   - The `GEMINI_API_KEY` line is correct (no extra spaces)
   - You've restarted the server after creating the file

## Test the Chatbot

1. Start both frontend and backend servers
2. Open your app in the browser
3. Click the chat icon in the bottom-right corner
4. Ask a question like: "What careers are best for technology?"

The chatbot should now respond with AI-powered answers! 🚀

---

**Security Note**: The `.env` file is already added to `.gitignore` to prevent committing your API key to version control.

