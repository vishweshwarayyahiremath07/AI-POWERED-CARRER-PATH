import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail, Smartphone, ArrowRight, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface OTPVerificationProps {
  email: string;
  phoneNumber?: string;
  onVerify: (otp: string) => Promise<void>;
  onResendOTP: () => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
}

const OTPVerification = ({
  email,
  phoneNumber,
  onVerify,
  onResendOTP,
  onBack,
  isLoading = false
}: OTPVerificationProps) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  // Resend cooldown effect
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleInputChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent multiple characters
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Clear error when user starts typing
    if (error) setError('');

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all fields are filled
    if (newOtp.every((digit) => digit !== '') && !isLoading) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    
    setOtp(newOtp);
    
    // Focus the next empty input or the last one if all are filled
    const nextIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextIndex]?.focus();

    // Auto-submit if all fields are filled
    if (newOtp.every((digit) => digit !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleVerify = async (otpCode: string) => {
    try {
      setError('');
      await onVerify(otpCode);
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please try again.');
      // Clear the OTP inputs on error
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    if (!canResend || resendCooldown > 0) return;

    try {
      await onResendOTP();
      setTimeLeft(300); // Reset to 5 minutes
      setCanResend(false);
      setResendCooldown(30); // 30 second cooldown
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      
      toast({
        title: "OTP Sent",
        description: `New verification code sent to ${phoneNumber ? 'your phone and email' : 'your email'}`,
      });
    } catch (err: any) {
      toast({
        title: "Resend Failed",
        description: err.message || "Failed to resend OTP. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="glass-card w-full max-w-md animate-scale-in">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 rounded-full bg-primary/10">
          {phoneNumber ? (
            <Smartphone className="h-8 w-8 text-primary" />
          ) : (
            <Mail className="h-8 w-8 text-primary" />
          )}
        </div>
        <CardTitle className="text-2xl font-poppins text-gradient-primary">
          Verify Your {phoneNumber ? 'Phone & Email' : 'Email'}
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Enter the 6-digit code we sent to
          <br />
          <span className="font-medium text-foreground">{email}</span>
          {phoneNumber && (
            <>
              <br />
              and <span className="font-medium text-foreground">{phoneNumber}</span>
            </>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* OTP Input Fields */}
        <div className="flex justify-center space-x-2">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className="otp-input"
              disabled={isLoading}
              autoComplete="one-time-code"
            />
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Timer and Resend */}
        <div className="text-center space-y-2">
          {timeLeft > 0 ? (
            <p className="text-sm text-muted-foreground">
              Code expires in {formatTime(timeLeft)}
            </p>
          ) : (
            <p className="text-sm text-destructive">
              Code has expired. Please request a new one.
            </p>
          )}

          <Button
            variant="link"
            onClick={handleResend}
            disabled={!canResend || resendCooldown > 0 || isLoading}
            className="text-accent hover:text-accent-glow p-0"
          >
            <div className="flex items-center space-x-2">
              <RotateCcw className="h-4 w-4" />
              <span>
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : 'Resend Code'
                }
              </span>
            </div>
          </Button>
        </div>

        {/* Manual Verify Button */}
        <Button
          onClick={() => handleVerify(otp.join(''))}
          disabled={otp.some((digit) => !digit) || isLoading}
          className="btn-primary w-full"
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
              <span>Verifying...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <span>Verify Code</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          )}
        </Button>
      </CardContent>

      <CardFooter className="text-center">
        <Button
          variant="link"
          onClick={onBack}
          disabled={isLoading}
          className="text-muted-foreground hover:text-foreground p-0"
        >
          ← Back to Sign Up
        </Button>
      </CardFooter>
    </Card>
  );
};

export default OTPVerification;