# Chatbot Setup Guide

The Guide Me Careers platform includes an AI-powered chatbot that provides career guidance and answers questions about career paths, skills, and assessments.

## Features

- 🤖 **AI-Powered Responses**: Uses Google Gemini AI for intelligent career guidance
- 💬 **Real-time Chat**: Socket.IO-based real-time messaging
- 🎯 **Career-Focused**: Specialized prompts for career guidance
- 🔄 **Fallback Support**: Works even without AI configuration
- 📱 **Responsive Design**: Beautiful chat widget that works on all devices

## Setup Instructions

### 1. Backend Configuration

The chatbot requires a Google Gemini API key for AI-powered responses. Follow these steps:

#### Step 1: Get a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

#### Step 2: Configure Environment Variables

1. Navigate to the `backend` directory
2. Copy the example environment file:
   ```bash
   cp env.example .env
   ```

3. Open the `.env` file and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your-actual-gemini-api-key-here
   ```

   **Note**: You can also create a separate `.env.gemini` file if you prefer:
   ```bash
   # In backend/.env.gemini
   GEMINI_API_KEY=your-actual-gemini-api-key-here
   ```

#### Step 3: Install Dependencies (if not already done)

```bash
cd backend
npm install
```

#### Step 4: Start the Backend Server

```bash
npm run dev
```

The server will start on `http://localhost:3001` and the chatbot will be available once the Socket.IO server is running.

### 2. Frontend Configuration

The chatbot widget is already integrated into the application. No additional frontend configuration is needed!

The chat widget will automatically:
- Connect to the backend Socket.IO server
- Display connection status
- Handle reconnections
- Show helpful prompts when the chat is empty

### 3. Testing the Chatbot

1. **Start the backend server** (see Step 3 above)
2. **Start the frontend**:
   ```bash
   npm run dev
   ```
3. **Open your browser** to `http://localhost:8080`
4. **Look for the chat icon** in the bottom-right corner
5. **Click the chat icon** to open the chatbot
6. **Try asking questions** like:
   - "What careers are best for someone interested in technology?"
   - "How do I know which career path is right for me?"
   - "What skills do I need for a career in data science?"

## How It Works

### Architecture

- **Frontend**: React component (`src/components/ChatWidget.tsx`) using Socket.IO client
- **Backend**: Express server with Socket.IO (`backend/server.js`) using Google Gemini AI
- **Communication**: Real-time bidirectional communication via WebSockets

### Message Flow

1. User types a message in the chat widget
2. Frontend sends message via Socket.IO to backend
3. Backend receives message and broadcasts it to all connected clients
4. If Gemini AI is configured, backend generates AI response
5. AI response is sent back via Socket.IO
6. Frontend displays the response in the chat

### Fallback Behavior

If the Gemini API key is not configured:
- The chatbot will still connect and function
- Users will receive helpful fallback messages
- The platform's other features (assessments, career browsing) remain fully functional

## Troubleshooting

### Chatbot Not Connecting

1. **Check backend server is running**:
   ```bash
   # In backend directory
   npm run dev
   ```

2. **Verify CORS settings**: Make sure `FRONTEND_URL` in `.env` matches your frontend URL (default: `http://localhost:8080`)

3. **Check browser console** for connection errors

### AI Not Responding

1. **Verify Gemini API key** is set in `.env`:
   ```env
   GEMINI_API_KEY=your-key-here
   ```

2. **Check backend logs** for Gemini API errors

3. **Verify API key is valid** by testing it at [Google AI Studio](https://makersuite.google.com/app/apikey)

### Messages Not Appearing

1. **Check Socket.IO connection** in browser DevTools → Network tab
2. **Verify WebSocket connection** is established
3. **Check backend console** for any error messages

## Customization

### Changing the Chatbot Prompt

Edit `backend/server.js` and modify the prompt in the `socket.on('message')` handler (around line 153).

### Styling the Chat Widget

The chat widget uses Tailwind CSS. Modify `src/components/ChatWidget.tsx` to customize:
- Colors and themes
- Widget size and position
- Message bubble styles
- Animation effects

### Adding More Features

You can extend the chatbot by:
- Adding conversation history persistence
- Implementing user authentication for personalized responses
- Adding file upload support
- Integrating with your database for context-aware responses

## Security Notes

- **Never commit your `.env` file** to version control
- **Keep your Gemini API key secure**
- **Use environment variables** for all sensitive configuration
- **Consider rate limiting** for production deployments

## Support

For issues or questions:
1. Check the backend console logs
2. Check the browser console for frontend errors
3. Verify all environment variables are set correctly
4. Ensure both frontend and backend servers are running

---

**Happy Chatting!** 🚀

