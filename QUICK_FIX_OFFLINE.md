# Quick Fix: Chatbot Showing Offline

If your chatbot shows as "Offline", follow these steps:

## Step 1: Start the Backend Server

The chatbot requires the backend server to be running. Open a terminal and run:

```bash
cd backend
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ Gemini AI initialized successfully - Chatbot is ready!
🚀 Guide Me Careers Backend Server
📡 Server running on: http://localhost:3001
```

## Step 2: Verify Frontend is Running

Make sure your frontend is also running:

```bash
# In the project root (not backend folder)
npm run dev
```

The frontend should be running on `http://localhost:8080`

## Step 3: Check Connection

1. **Open the chatbot** (click the chat icon)
2. **Look at the status** - it should show "Online • AI Powered"
3. **If it shows "Offline"**, click the **(Retry)** button next to the status

## Step 4: Check Browser Console

Open browser DevTools (F12) and check the Console tab for any errors:

- **Connection errors** will show the exact issue
- **CORS errors** mean the backend CORS settings need adjustment
- **Network errors** mean the backend isn't reachable

## Common Issues:

### Issue 1: Backend Not Running
**Solution:** Start the backend server with `npm run dev` in the `backend` folder

### Issue 2: Wrong Port
**Solution:** Make sure backend is on port 3001 and frontend is on port 8080

### Issue 3: CORS Error
**Solution:** Check that `FRONTEND_URL=http://localhost:8080` is in `backend/.env`

### Issue 4: Database Not Connected
**Solution:** 
- Start XAMPP MySQL service
- Run `npm run init-db` in the backend folder if database isn't initialized

## Quick Test:

1. Open browser to `http://localhost:3001/health`
2. You should see: `{"success":true,"message":"Guide Me Careers API is running",...}`
3. If this works, the backend is running correctly

## Still Offline?

1. **Check both terminals** - frontend AND backend must be running
2. **Restart both servers** - stop (Ctrl+C) and start again
3. **Clear browser cache** - sometimes cached connections cause issues
4. **Check firewall** - make sure localhost connections aren't blocked

---

**The chatbot will automatically reconnect when the backend server starts!** 🚀

