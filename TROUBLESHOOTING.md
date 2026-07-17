# Troubleshooting Guide

## "Failed to fetch" Error

If you're getting "Failed to fetch" errors in registration, login, or chatbot, follow these steps:

### 1. Check Backend Server is Running

```bash
# Check if backend is running
curl http://localhost:3001/health

# Or in PowerShell:
Invoke-WebRequest -Uri http://localhost:3001/health
```

**Expected response:**
```json
{
  "status": "ok",
  "services": {
    "database": "connected",
    "geminiApi": "configured"
  },
  "chatbot": "ready"
}
```

**If backend is not running:**
```bash
cd backend
npm start
```

### 2. Check Frontend is Running

```bash
# Start frontend (if not running)
npm run dev
```

**Check what port the frontend is running on:**
- Look at the terminal output when you start `npm run dev`
- Usually runs on `http://localhost:8080` or `http://localhost:5173`

### 3. Verify Backend URL Configuration

**Check `.env` file in root directory:**
```env
VITE_BACKEND_URL=http://localhost:3001
```

**If `.env` doesn't exist:**
1. Create `.env` file in the root directory
2. Add: `VITE_BACKEND_URL=http://localhost:3001`
3. Restart the frontend server (`npm run dev`)

### 4. Check CORS Configuration

The backend allows these origins by default:
- `http://localhost:8080`
- `http://localhost:5173`
- `http://localhost:3000`
- `http://127.0.0.1:8080`

**If your frontend runs on a different port:**
1. Update `backend/server.js` to add your port to `allowedOrigins`
2. Or set `FRONTEND_URL` in `backend/.env`:
   ```env
   FRONTEND_URL=http://localhost:YOUR_PORT
   ```

### 5. Check Browser Console

Open browser Developer Tools (F12) and check:
1. **Console tab** - Look for error messages
2. **Network tab** - Check if API requests are being made
3. **Network tab** - Check if requests are failing with CORS errors

### 6. Common Issues and Solutions

#### Issue: Backend not accessible
**Solution:** Make sure backend is running on port 3001
```bash
cd backend
npm start
```

#### Issue: Wrong backend URL
**Solution:** Check `.env` file has correct `VITE_BACKEND_URL`
```env
VITE_BACKEND_URL=http://localhost:3001
```

#### Issue: CORS error in browser console
**Solution:** 
1. Check backend CORS configuration in `backend/server.js`
2. Make sure your frontend URL is in the allowed origins list
3. Restart backend server after making changes

#### Issue: Database connection required for registration
**Solution:** 
- Registration/login requires database
- Start MySQL in XAMPP Control Panel
- Or use chatbot (works without database)

#### Issue: Port already in use
**Solution:**
```bash
# Windows PowerShell
.\backend\kill-port.ps1 3001 3002

# Windows CMD
backend\kill-port.bat 3001 3002
```

### 7. Test Backend Connection

**Test from browser console:**
```javascript
fetch('http://localhost:3001/health')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);
```

**Test from PowerShell:**
```powershell
Invoke-WebRequest -Uri http://localhost:3001/health | Select-Object -ExpandProperty Content
```

### 8. Verify API Service

Check browser console for:
```
[ApiService] Using backend URL: http://localhost:3001/api
```

If you see a different URL, check your `.env` file.

### 9. Database Issues

**For Registration/Login:**
- These features require database
- Start MySQL in XAMPP Control Panel
- Initialize database: `cd backend && npm run init-db`

**For Chatbot:**
- Chatbot works without database
- Only needs Google API key

### 10. Gemini API Model Error

**Error:** `models/gemini-pro is not found for API version v1` or `models/gemini-1.5-flash is not found`

**Solution:**
1. Update the model in `backend/.env` file:
   ```env
   GOOGLE_MODEL=gemini-2.0-flash
   ```
   
2. Valid model names (as of 2024):
   - `gemini-2.0-flash` (fast, recommended for most use cases)
   - `gemini-2.5-flash` (newer, faster)
   - `gemini-2.5-pro` (more capable, slower)
   - `gemini-2.0-flash-lite` (lightweight version)

3. Restart the backend server after updating:
   ```bash
   cd backend
   npm start
   ```

4. Or use the update script:
   ```bash
   cd backend
   powershell -ExecutionPolicy Bypass -File .\update-model.ps1 gemini-2.0-flash
   ```
   
5. To see available models, run:
   ```bash
   cd backend
   node test-models.js
   ```

### 11. Still Having Issues?

1. **Check all services are running:**
   - Backend: `http://localhost:3001/health`
   - Frontend: Check terminal for dev server URL

2. **Check browser console for detailed errors**

3. **Verify environment variables:**
   - Frontend: `.env` file with `VITE_BACKEND_URL`
   - Backend: `backend/.env` file with `GOOGLE_API_KEY`

4. **Restart everything:**
   - Stop backend (Ctrl+C)
   - Stop frontend (Ctrl+C)
   - Start backend: `cd backend && npm start`
   - Start frontend: `npm run dev`

## Quick Checklist

- [ ] Backend server is running on port 3001
- [ ] Frontend server is running (check terminal for URL)
- [ ] `.env` file exists with `VITE_BACKEND_URL=http://localhost:3001`
- [ ] Backend `.env` has `GOOGLE_API_KEY` configured
- [ ] No CORS errors in browser console
- [ ] Database is running (for registration/login)
- [ ] All ports are accessible (no firewall blocking)

## Getting Help

If you're still experiencing issues:
1. Check browser console for error messages
2. Check backend terminal for error logs
3. Verify all services are running
4. Check network connectivity
5. Verify environment variables are set correctly

