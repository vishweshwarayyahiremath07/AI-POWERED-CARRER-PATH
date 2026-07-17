import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

// Read the example file
let envContent = '';
if (fs.existsSync(envExamplePath)) {
  envContent = fs.readFileSync(envExamplePath, 'utf8');
} else {
  // Create default content if example doesn't exist
  envContent = `# Database Configuration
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

# Google Gemini API Configuration
GOOGLE_API_KEY=
# Valid models: gemini-2.0-flash (fast, recommended), gemini-2.5-flash, gemini-2.5-pro (more capable)
GOOGLE_MODEL=gemini-2.0-flash
GOOGLE_MAX_TOKENS=1024
`;
}

// The API key to configure
const apiKey = 'AIzaSyDm0OcR4cGLOhn0suTinA_O9v0dVRsa53g';

// Check if .env already exists
if (fs.existsSync(envPath)) {
  console.log('⚠️  .env file already exists. Updating with provided API key...');
  const currentContent = fs.readFileSync(envPath, 'utf8');
  
  // Update the API key in existing file
  let updatedContent = currentContent;
  
  if (currentContent.includes('GOOGLE_API_KEY=')) {
    // Replace existing GOOGLE_API_KEY line
    updatedContent = currentContent.replace(
      /GOOGLE_API_KEY=.*/g,
      `GOOGLE_API_KEY=${apiKey}`
    );
    // Also ensure GOOGLE_MODEL and GOOGLE_MAX_TOKENS are set
    if (!updatedContent.includes('GOOGLE_MODEL=')) {
      updatedContent += '\nGOOGLE_MODEL=gemini-2.0-flash\n';
    } else {
      updatedContent = updatedContent.replace(/GOOGLE_MODEL=.*/g, 'GOOGLE_MODEL=gemini-2.0-flash');
    }
    if (!updatedContent.includes('GOOGLE_MAX_TOKENS=')) {
      updatedContent += 'GOOGLE_MAX_TOKENS=1024\n';
    } else {
      updatedContent = updatedContent.replace(/GOOGLE_MAX_TOKENS=.*/g, 'GOOGLE_MAX_TOKENS=1024');
    }
  } else {
    // Append if not present
    updatedContent += `\n# Google Gemini API Configuration\nGOOGLE_API_KEY=${apiKey}\nGOOGLE_MODEL=gemini-2.0-flash\nGOOGLE_MAX_TOKENS=1024\n`;
  }
  
  fs.writeFileSync(envPath, updatedContent, 'utf8');
  console.log('✅ Updated .env file with Google API key');
} else {
  // Create new .env file with API key
  envContent = envContent.replace(
    /GOOGLE_API_KEY=.*/g,
    `GOOGLE_API_KEY=${apiKey}`
  );
  
  // Ensure API key is set even if not in template
  if (!envContent.includes('GOOGLE_API_KEY=')) {
    envContent += `\n# Google Gemini API Configuration\nGOOGLE_API_KEY=${apiKey}\nGOOGLE_MODEL=gemini-2.0-flash\nGOOGLE_MAX_TOKENS=1024\n`;
  } else {
    // Ensure model and tokens are also set
    if (!envContent.includes('GOOGLE_MODEL=')) {
      envContent += 'GOOGLE_MODEL=gemini-2.0-flash\n';
    }
    if (!envContent.includes('GOOGLE_MAX_TOKENS=')) {
      envContent += 'GOOGLE_MAX_TOKENS=1024\n';
    }
  }
  
  fs.writeFileSync(envPath, envContent, 'utf8');
  console.log('✅ Created .env file with Google API key');
}

console.log('📝 Google API Key has been configured: AIzaSyDm0OcR4cGLOhn0suTinA_O9v0dVRsa53g');
console.log('🚀 You can now start the backend server with: npm start');

