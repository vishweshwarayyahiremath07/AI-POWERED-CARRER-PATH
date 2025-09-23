# Guide Me Careers - Backend API

This is the backend API for the Guide Me Careers application, built with Node.js, Express, and MySQL.

## Prerequisites

1. **XAMPP** - Download and install from [https://www.apachefriends.org/](https://www.apachefriends.org/)
2. **Node.js** (version 18 or higher) - Download from [https://nodejs.org/](https://nodejs.org/)

## Setup Instructions

### 1. Start XAMPP Services

1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL** services
3. Click "Admin" next to MySQL to open phpMyAdmin
4. Create a new database called `guide_me_careers` (or use the default name)

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Environment Configuration

1. Copy the environment example file:
```bash
cp env.example .env
```

2. Edit `.env` file with your configuration:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          # Leave empty for default XAMPP setup
DB_NAME=guide_me_careers

# Server Configuration
PORT=3001
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Email Configuration (Optional - for production)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:8080
```

### 4. Initialize Database

```bash
npm run init-db
```

This will create all necessary tables and insert sample assessment questions.

### 5. Start the Backend Server

```bash
# Development mode (with auto-restart)
npm run dev

# Or production mode
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/resend-otp` - Resend verification OTP
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - User logout

### Assessments
- `GET /api/assessments/questions` - Get assessment questions
- `POST /api/assessments/start` - Start new assessment
- `POST /api/assessments/:id/response` - Submit assessment response
- `POST /api/assessments/:id/complete` - Complete assessment
- `GET /api/assessments/:id/results` - Get assessment results
- `GET /api/assessments/history` - Get user's assessment history

## Database Schema

### Users Table
- `id` - Primary key
- `username` - User's display name
- `email` - User's email (unique)
- `password_hash` - Hashed password
- `phone_number` - Optional phone number
- `role` - User role (student/admin)
- `is_verified` - Email verification status
- `verification_code` - OTP for email verification
- `verification_expires_at` - OTP expiration time

### Assessments Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `title` - Assessment title
- `status` - in_progress/completed/abandoned
- `total_questions` - Total number of questions
- `answered_questions` - Number of answered questions

### Assessment Questions Table
- `id` - Primary key
- `question_text` - The question content
- `question_type` - multiple_choice/rating/text
- `category` - Question category
- `options` - JSON array of options
- `is_active` - Whether question is active

### Assessment Responses Table
- `id` - Primary key
- `assessment_id` - Foreign key to assessments
- `question_id` - Foreign key to questions
- `user_id` - Foreign key to users
- `response_value` - User's response
- `response_data` - Additional response data (JSON)

### Career Recommendations Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `assessment_id` - Foreign key to assessments
- `career_title` - Recommended career title
- `career_description` - Career description
- `match_percentage` - Match percentage (0-100)
- `reasoning` - Why this career was recommended
- `skills_required` - Required skills (JSON array)
- `education_requirements` - Education requirements
- `salary_range` - Expected salary range
- `job_market_outlook` - Job market outlook

## Development Notes

- In development mode, OTP codes are logged to console instead of sent via email
- The career recommendation algorithm is simplified for demonstration
- All API responses follow a consistent format with `success`, `message`, and `data` fields
- JWT tokens are used for authentication
- Passwords are hashed using bcryptjs
- CORS is configured to allow requests from the frontend

## Troubleshooting

### Database Connection Issues
- Ensure XAMPP MySQL service is running
- Check database credentials in `.env` file
- Verify database exists in phpMyAdmin

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process using the port: `lsof -ti:3001 | xargs kill -9`

### Email Issues
- Email functionality is optional in development
- OTP codes are logged to console in development mode
- Configure email settings in `.env` for production
