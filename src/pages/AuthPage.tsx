import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from '@/components/auth/LoginForm';
import SignupForm from '@/components/auth/SignupForm';
import OTPVerification from '@/components/auth/OTPVerification';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import apiService from '@/services/api';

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

  // Real API functions
  const handleLogin = async (credentials: { email: string; password: string }) => {
    setIsLoading(true);
    
    try {
      const response = await apiService.login(credentials.email, credentials.password);
      
      if (response.success) {
        login(response.data.user, response.data.token);
        
        toast({
          title: "Welcome back!",
          description: "Successfully logged in to Guide Me Careers",
        });
        navigate('/assessment');
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (userData: {
    username: string;
    email: string;
    password: string;
    phoneNumber?: string;
  }) => {
    setIsLoading(true);
    
    try {
      const response = await apiService.register(userData);
      
      if (response.success) {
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
      }
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (otp: string) => {
    setIsLoading(true);
    
    try {
      if (!userData) {
        throw new Error('User data not found. Please try registering again.');
      }

      const response = await apiService.verifyOTP(userData.email, otp);
      
      if (response.success) {
        login(response.data.user, response.data.token);
        
        toast({
          title: "Email Verified!",
          description: "Your account has been successfully verified. Welcome to Guide Me Careers!",
        });
        navigate('/assessment');
      }
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid verification code. Please try again.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      if (!userData) {
        throw new Error('User data not found. Please try registering again.');
      }

      await apiService.resendOTP(userData.email);
      
      toast({
        title: "Code Sent!",
        description: "A new verification code has been sent to your email.",
      });
    } catch (error) {
      toast({
        title: "Resend Failed",
        description: error.message || "Failed to resend verification code",
        variant: "destructive",
      });
      throw error;
    }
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
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, hsla(252, 60%, 95%, 0.5) 0%, hsla(0, 0%, 100%, 1) 50%, hsla(0, 100%, 93%, 0.4) 100%)'
      }}
    >
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="deco-blob w-[400px] h-[400px] bg-[#6C5CE7]/8 -top-40 -right-40 animate-breathe" />
        <div className="deco-blob w-[300px] h-[300px] bg-[#FF6B6B]/6 -bottom-32 -left-32 animate-breathe animation-delay-2000" />
        <div className="deco-blob w-[250px] h-[250px] bg-[#00B894]/5 top-1/3 left-1/4 animate-breathe animation-delay-4000" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {currentStep === 'login' && (
          <LoginForm
            onLogin={handleLogin}
            onSwitchToSignup={() => setCurrentStep('signup')}
            onForgotPassword={handleForgotPassword}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'signup' && (
          <SignupForm
            onSignup={handleSignup}
            onSwitchToLogin={() => setCurrentStep('login')}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'otp-verification' && userData && (
          <OTPVerification
            email={userData.email}
            phoneNumber={userData.phoneNumber}
            onVerify={handleVerifyOTP}
            onResendOTP={handleResendOTP}
            onBack={handleBackToSignup}
            isLoading={isLoading}
          />
        )}

        {/* Development Helper */}
        {currentStep === 'login' && (
          <div className="mt-6 p-4 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-xl text-center">
            <p className="text-sm text-gray-400 mb-1">Backend Integration:</p>
            <p className="text-sm text-gray-500">
              Make sure the backend server is running on port 3001
            </p>
          </div>
        )}

        {currentStep === 'otp-verification' && (
          <div className="mt-6 p-4 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-xl text-center">
            <p className="text-sm text-gray-400 mb-1">Development Mode:</p>
            <p className="text-sm text-gray-500">
              Check the backend console for the OTP code
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthPage;