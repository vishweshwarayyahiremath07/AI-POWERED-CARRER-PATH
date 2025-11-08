Present market salary feature

This project includes a backend endpoint to fetch present market salary ranges for job titles using Adzuna and live exchange rates.

Setup
1. Obtain Adzuna credentials for India (optional):
   - Visit https://developer.adzuna.com/
   - Register and create an application to get APP_ID and APP_KEY.

2. Configure backend environment:
   - Create `backend/.env` (copy `backend/.env.example`).
   - Add your Adzuna keys:
     ADZUNA_APP_ID=your_id
     ADZUNA_APP_KEY=your_key

3. Start backend and frontend:
```powershell
cd 'C:\xampp\htdocs\AI-powered carrer path\backend'
node server.js

cd 'C:\xampp\htdocs\AI-powered carrer path'
npm run dev
```

Endpoints
- GET /api/job-salary?title=Software%20Engineer&location=India
  - Returns: { success, salaryRangeINR, minUSD, maxUSD, exchangeRate, source }

Notes
- If Adzuna keys are not configured, the endpoint returns a message indicating live lookups are disabled.
- Exchange rates are fetched from exchangerate.host and cached for 1 hour on the server.
- Cache TTL for job salary results: 1 hour.
