import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../components/ui/input-otp';
import { toast } from 'sonner';
import { Mail, CheckCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [demoCode, setDemoCode] = useState(null);

  useEffect(() => {
    // Check if already verified
    if (user?.email_verified) {
      navigate('/dashboard');
    }
    
    // Get demo code from session storage if available
    const storedCode = sessionStorage.getItem('verification_code');
    if (storedCode) {
      setDemoCode(storedCode);
    }
  }, [user, navigate]);

  const handleVerify = async () => {
    if (code.length !== 6) {
      toast.error('Bitte gib den 6-stelligen Code ein');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/verify-email`, {
        email: user?.email,
        code: code,
      });
      
      if (response.data.verified) {
        setVerified(true);
        toast.success('E-Mail erfolgreich bestätigt!');
        sessionStorage.removeItem('verification_code');
        await refreshUser();
        
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Bestätigung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const response = await axios.post(`${API}/auth/resend-verification`, {
        email: user?.email,
      });
      
      if (response.data.verification_code) {
        // Demo mode - show the code
        setDemoCode(response.data.verification_code);
        sessionStorage.setItem('verification_code', response.data.verification_code);
      }
      
      toast.success('Neuer Code gesendet!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Fehler beim Senden');
    } finally {
      setResending(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-slate-600">Bitte melde dich zuerst an.</p>
            <Button onClick={() => navigate('/auth')} className="mt-4">
              Zur Anmeldung
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (verified) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-0 shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">E-Mail bestätigt!</h2>
            <p className="text-slate-600 mb-6">Du wirst gleich weitergeleitet...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="p-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück
        </Button>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-0 shadow-xl" data-testid="verify-email-card">
          <CardHeader className="text-center space-y-2">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">E-Mail bestätigen</CardTitle>
            <CardDescription>
              Wir haben einen 6-stelligen Code an <strong>{user.email}</strong> gesendet.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Demo Mode Notice */}
            {demoCode && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                <p className="text-sm text-amber-700 mb-2">Demo-Modus: Dein Code ist</p>
                <p className="text-3xl font-mono font-bold text-amber-900 tracking-widest">
                  {demoCode}
                </p>
              </div>
            )}
            
            {/* OTP Input */}
            <div className="flex justify-center">
              <InputOTP 
                maxLength={6} 
                value={code} 
                onChange={setCode}
                data-testid="verification-code-input"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            
            {/* Verify Button */}
            <Button
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-full font-semibold"
              onClick={handleVerify}
              disabled={loading || code.length !== 6}
              data-testid="verify-button"
            >
              {loading ? 'Wird überprüft...' : 'Bestätigen'}
            </Button>
            
            {/* Resend */}
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-2">Keinen Code erhalten?</p>
              <Button
                variant="ghost"
                onClick={handleResend}
                disabled={resending}
                className="text-blue-600 hover:text-blue-700"
                data-testid="resend-button"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${resending ? 'animate-spin' : ''}`} />
                {resending ? 'Wird gesendet...' : 'Code erneut senden'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
