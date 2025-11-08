# OpenAI API Setup Guide

The chatbot has been switched to use OpenAI API instead of Gemini. Follow these steps to configure it:

## Step 1: Get Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to [API Keys](https://platform.openai.com/api-keys)
4. Click "Create new secret key"
5. Copy your API key (it starts with `sk-`)

## Step 2: Add API Key to .env File

1. Open `backend/.env` file
2. Find or add this line:
   ```env
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```
3. Replace `sk-your-actual-api-key-here` with your actual OpenAI API key

## Step 3: Restart Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
✅ OpenAI initialized successfully - Chatbot is ready!
✅ OpenAI API test successful - API key is valid
```

## Step 4: Test the Chatbot

1. Open your frontend application
2. Click the chat icon
3. Ask a question like: "What careers are best for technology?"

## Model Information

- **Model Used**: `gpt-3.5-turbo` (cost-effective and fast)
- **Max Tokens**: 500 per response
- **Temperature**: 0.7 (balanced creativity)

## Cost Information

OpenAI charges based on usage:
- **GPT-3.5-turbo**: Very affordable (~$0.0015 per 1K tokens)
- You can set usage limits in your OpenAI account
- Free tier available for new accounts

## Troubleshooting

### Error: "API key not found"
- Make sure `OPENAI_API_KEY` is in `backend/.env`
- Restart the server after adding the key

### Error: "Incorrect API key"
- Verify your API key is correct (starts with `sk-`)
- Check for extra spaces or quotes in the .env file

### Error: "Insufficient quota"
- Check your OpenAI account billing/credits
- You may need to add payment method

### Still having issues?
- Check the backend console for detailed error messages
- Verify your API key at https://platform.openai.com/api-keys

---

**Note**: The chatbot will work with fallback responses if the API key is not configured, but AI-powered responses require a valid OpenAI API key.

