# Guide Me Careers - AI-Powered Career Path Recommendations

A comprehensive career guidance platform that helps users discover their ideal career path through AI-powered assessments and personalized recommendations.

## Features

- **AI-Powered Assessment**: Take a comprehensive career assessment to evaluate your interests, skills, and goals
- **Personalized Recommendations**: Receive tailored career suggestions based on your assessment results
- **Modern UI**: Built with modern React components and Tailwind CSS for an excellent user experience
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## Getting Started

### Prerequisites

- **Node.js** (version 18 or higher) - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
- **XAMPP** - Download from [https://www.apachefriends.org/](https://www.apachefriends.org/)
- npm or yarn package manager

### Quick Setup (Recommended)

1. **Clone the repository:**
```sh
git clone https://github.com/vishweshwarayyahiremath07/guide-me-careers.git
cd guide-me-careers
```

2. **Start XAMPP:**
   - Open XAMPP Control Panel
   - Start **Apache** and **MySQL** services
   - Open phpMyAdmin (click "Admin" next to MySQL)

3. **Setup Backend:**
```sh
# Windows
setup-backend.bat

# Linux/Mac
./setup-backend.sh
```

4. **Setup Frontend (in a new terminal):**
```sh
npm install
npm run dev
```

### Manual Setup

#### Backend Setup

1. **Navigate to backend directory:**
```sh
cd backend
```

2. **Install dependencies:**
```sh
npm install
```

3. **Configure environment:**
```sh
cp env.example .env
# Edit .env file with your database settings
```

4. **Initialize database:**
```sh
npm run init-db
```

5. **Start backend server:**
```sh
npm run dev
```

#### Frontend Setup

1. **Install dependencies:**
```sh
npm install
```

2. **Start development server:**
```sh
npm run dev
```

### Access Points

- **Frontend:** `http://localhost:8080`
- **Backend API:** `http://localhost:3001`
- **phpMyAdmin:** `http://localhost/phpmyadmin`

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the project for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint to check for code issues

## Technologies Used

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation
- **State Management**: React Context API
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js with Express
- **Database**: MySQL (via XAMPP)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Email**: Nodemailer (optional)
- **Validation**: express-validator
- **CORS**: Enabled for frontend communication

#### ML/Recommender
- **Algorithm**: Lightweight k-NN over assessment embeddings (pure JavaScript)
- **Location**: `backend/ml/recommender.js`
- **Integration**: `backend/routes/assessments.js` enhances recommendations using ML and falls back to rule-based logic if needed

No native dependencies are required; the ML module is implemented in pure JS for compatibility with Windows environments where native bindings may fail.

## Project Structure

```
guide-me-careers/
├── src/                    # Frontend React application
│   ├── components/         # Reusable UI components
│   │   ├── auth/          # Authentication components
│   │   └── ui/            # shadcn/ui components
│   ├── contexts/          # React contexts for state management
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions
│   ├── pages/             # Page components
│   ├── services/          # API service layer
│   └── assets/            # Static assets
├── backend/               # Backend Node.js API
│   ├── config/           # Database configuration
│   ├── middleware/       # Express middleware
│   ├── routes/           # API route handlers
│   ├── scripts/          # Database initialization scripts
│   ├── utils/            # Utility functions
│   └── server.js         # Main server file
├── setup-backend.bat     # Windows setup script
├── setup-backend.sh      # Linux/Mac setup script
└── README.md             # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
