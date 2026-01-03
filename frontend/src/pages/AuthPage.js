import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { Logo } from '../components/Logo';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AuthPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ email: '', password: '', name: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await login(loginData.email, loginData.password);
      if (result.verification_required) {
        toast.info('Bitte bestätige deine E-Mail-Adresse');
        navigate('/verify-email');
      } else {
        toast.success('Willkommen zurück!');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Anmeldung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await register(registerData.email, registerData.password, registerData.name);
      toast.success('Konto erstellt! Bitte bestätige deine E-Mail.');
      navigate('/verify-email');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registrierung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      <div className="p-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="text-slate-600 hover:text-[#1e2a3a]"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück
        </Button>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-xl border-0 bg-white" data-testid="auth-card">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <Logo size="large" showText={false} />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-[#1e2a3a]">
                1Euro<span className="text-[#c9a962]">Wunder</span>
              </CardTitle>
              <CardDescription>Gewinne tolle Artikel für nur 1€!</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-[#1e2a3a]/5">
                <TabsTrigger 
                  value="login" 
                  data-testid="login-tab"
                  className="data-[state=active]:bg-[#1e2a3a] data-[state=active]:text-white"
                >
                  Anmelden
                </TabsTrigger>
                <TabsTrigger 
                  value="register" 
                  data-testid="register-tab"
                  className="data-[state=active]:bg-[#1e2a3a] data-[state=active]:text-white"
                >
                  Registrieren
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">E-Mail</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="deine@email.de"
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      required
                      data-testid="login-email-input"
                      className="h-12 bg-[#fafafa] focus:bg-white border-slate-200 focus:border-[#c9a962]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Passwort</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      required
                      data-testid="login-password-input"
                      className="h-12 bg-[#fafafa] focus:bg-white border-slate-200 focus:border-[#c9a962]"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-[#1e2a3a] hover:bg-[#2a3a4e] rounded-full font-semibold"
                    disabled={loading}
                    data-testid="login-submit-button"
                  >
                    {loading ? 'Wird geladen...' : 'Anmelden'}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Name</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Dein Name"
                      value={registerData.name}
                      onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                      required
                      data-testid="register-name-input"
                      className="h-12 bg-[#fafafa] focus:bg-white border-slate-200 focus:border-[#c9a962]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">E-Mail</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="deine@email.de"
                      value={registerData.email}
                      onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                      required
                      data-testid="register-email-input"
                      className="h-12 bg-[#fafafa] focus:bg-white border-slate-200 focus:border-[#c9a962]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Passwort</Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="••••••••"
                      value={registerData.password}
                      onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                      required
                      data-testid="register-password-input"
                      className="h-12 bg-[#fafafa] focus:bg-white border-slate-200 focus:border-[#c9a962]"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-[#c9a962] hover:bg-[#b8954f] rounded-full font-semibold"
                    disabled={loading}
                    data-testid="register-submit-button"
                  >
                    {loading ? 'Wird geladen...' : 'Konto erstellen'}
                  </Button>
                  <p className="text-center text-sm text-slate-500">
                    Du erhältst 10€ Startguthaben zum Testen!
                  </p>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
