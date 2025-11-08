# Chatbot Troubleshooting Guide

If you're seeing the error: *"I'm experiencing some technical difficulties..."*, follow these steps:

## Step 1: Check Backend Server Logs

1. **Make sure your backend server is running:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Look for these messages when the server starts:**
   - ✅ `Gemini AI initialized successfully - Chatbot is ready!`
   - ✅ `Gemini API test successful - API key is valid`

3. **If you see warnings instead:**
   - Check the error message carefully
   - The logs will now show detailed error information

## Step 2: Verify API Key Configuration

1. **Check that `.env` file exists in the `backend` folder:**
   ```bash
   cd backend
   ls .env  # or `dir .env` on Windows
   ```

2. **Verify the API key is correct:**
   ```bash
   # Windows PowerShell
   Get-Content .env | Select-String "GEMINI_API_KEY"
   
   # Should show:
   # GEMINI_API_KEY=AIzaSyCr5KoutI9bmHUbqIUNQlTqB1ZMnl1kJaw
   ```

3. **Check for common issues:**
   - ❌ No extra spaces around the `=` sign
   - ❌ No quotes around the API key value
   - ❌ No line breaks in the API key
   - ✅ Should be exactly: `GEMINI_API_KEY=AIzaSyCr5KoutI9bmHUbqIUNQlTqB1ZMnl1kJaw`

## Step 3: Restart the Server

**IMPORTANT:** After creating or modifying the `.env` file, you MUST restart the backend server:

1. **Stop the current server** (Ctrl+C in the terminal)
2. **Start it again:**
   ```bash
   cd backend
   npm run dev
   ```

## Step 4: Check Error Messages

When you ask a question in the chatbot, check the backend console for detailed error messages:

### Common Errors:

1. **API Key Invalid:**
   ```
   ⚠️ API Key Error - Check GEMINI_API_KEY in .env file
   ```
   - Solution: Verify your API key is correct and active

2. **Quota Exceeded:**
   ```
   ⚠️ Quota/Limit Error - API usage limit reached
   ```
   - Solution: Check your Google Cloud Console for API usage limits

3. **Safety Filter:**
   ```
   ⚠️ Safety Filter - Content was blocked
   ```
   - Solution: Try rephrasing your question

4. **Network Issues:**
   - Solution: Check your internet connection
   - Verify you can access Google's APIs

## Step 5: Test the API Key Directly

You can test if your API key works by running this in Node.js:

```javascript
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyCr5KoutI9bmHUbqIUNQlTqB1ZMnl1kJaw');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

try {
  const result = await model.generateContent('Hello');
  const response = result.response;
  console.log('Success:', response.text());
} catch (error) {
  console.error('Error:', error.message);
}
```

## Step 6: Check Console Logs

When you send a message, you should see in the backend console:

```
📨 Processing user message: "your question..."
🤖 Calling Gemini API...
✅ Gemini API response received
📝 Extracted text length: XXX characters
```

If you see an error instead, it will show:
```
❌ Gemini API Error Details:
   Message: [error details]
   Error Type: [error type]
```

## Quick Fixes:

1. **Server not restarted after .env change:**
   - Stop and restart: `npm run dev`

2. **API key not loading:**
   - Check file is named exactly `.env` (not `.env.txt`)
   - Check it's in the `backend` folder
   - Restart the server

3. **Still getting errors:**
   - Check the detailed error logs in the console
   - Verify the API key is valid at [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Make sure the API key has proper permissions

## Still Having Issues?

1. **Share the backend console error message** - it now includes detailed information
2. **Check the server startup logs** - look for initialization messages
3. **Verify network connectivity** - ensure you can reach Google's APIs
4. **Test with a simple question** - try "Hello" first

---

**Note:** The enhanced error logging will help identify the exact issue. Make sure to check the backend console when testing the chatbot!

