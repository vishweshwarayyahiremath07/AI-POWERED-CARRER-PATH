import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from '@/components/auth/LoginForm';
import SignupForm from '@/components/auth/SignupForm';
import OTPVerification from '@/components/auth/OTPVerification';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

type AuthStep = 'login' | 'signup' | 'otp-verification';

interface UserData {
  username: string;
  email: string;
  phoneNumber?: string;
}

const AuthPage = () => {
  const [currentStep, setCurrentStep] = useState<AuthStep>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  // Mock API functions - In real app, these would connect to your backend
  const mockLogin = async (credentials: { email: string; password: string }) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock validation
    if (credentials.email === 'demo@example.com' && credentials.password === 'password') {
      // Create user object and login
      const user = {
        id: '1',
        username: 'Demo User',
        email: credentials.email,
        role: 'student' as const,
        isVerified: true,
      };
      
      login(user);
      
      toast({
        title: "Welcome back!",
        description: "Successfully logged in to CareerCompass",
      });
      navigate('/assessment');
    } else {
      throw new Error('Invalid email or password');
    }
    
    setIsLoading(false);
  };

  const mockSignup = async (userData: {
    username: string;
    email: string;
    password: string;
    phoneNumber?: string;
  }) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Store user data for OTP verification
    setUserData({
      username: userData.username,
      email: userData.email,
      phoneNumber: userData.phoneNumber,
    });
    
    toast({
      title: "Account Created!",
      description: `Verification code sent to ${userData.phoneNumber ? 'your phone and email' : 'your email'}`,
    });
    
    setCurrentStep('otp-verification');
    setIsLoading(false);
  };

  const mockVerifyOTP = async (otp: string) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock OTP validation (accept 123456 for demo)
    if (otp === '123456') {
      // Create user object from stored userData and login
      if (userData) {
        const user = {
          id: '2',
          username: userData.username,
          email: userData.email,
          role: 'student' as const,
          isVerified: true,
        };
        
        login(user);
      }
      
      toast({
        title: "Email Verified!",
        description: "Your account has been successfully verified. Welcome to CareerCompass!",
      });
      navigate('/assessment');
    } else {
      throw new Error('Invalid verification code. Please try again.');
    }
    
    setIsLoading(false);
  };

  const mockResendOTP = async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In a real app, this would trigger sending a new OTP
    return Promise.resolve();
  };

  const handleForgotPassword = () => {
    toast({
      title: "Reset Link Sent",
      description: "If an account exists with that email, we've sent password reset instructions.",
    });
  };

  const handleBackToSignup = () => {
    setCurrentStep('signup');
    setUserData(null);
  };

  return (
    <div className="min-h-screen hero-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {currentStep === 'login' && (
          <LoginForm
            onLogin={mockLogin}
            onSwitchToSignup={() => setCurrentStep('signup')}
            onForgotPassword={handleForgotPassword}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'signup' && (
          <SignupForm
            onSignup={mockSignup}
            onSwitchToLogin={() => setCurrentStep('login')}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'otp-verification' && userData && (
          <OTPVerification
            email={userData.email}
            phoneNumber={userData.phoneNumber}
            onVerify={mockVerifyOTP}
            onResendOTP={mockResendOTP}
            onBack={handleBackToSignup}
            isLoading={isLoading}
          />
        )}

        {/* Demo Credentials Helper */}
        {currentStep === 'login' && (
          <div className="mt-6 p-4 glass-panel rounded-lg text-center">
            <p className="text-sm text-muted-foreground mb-2">Demo Credentials:</p>
            <p className="text-sm font-mono">
              Email: demo@example.com<br />
              Password: password
            </p>
          </div>
        )}

        {currentStep === 'otp-verification' && (
          <div className="mt-6 p-4 glass-panel rounded-lg text-center">
            <p className="text-sm text-muted-foreground mb-2">Demo OTP Code:</p>
            <p className="text-sm font-mono text-primary">123456</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthPage;