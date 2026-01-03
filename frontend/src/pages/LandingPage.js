import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Trophy, Clock, Gavel, ArrowRight, Sparkles, Users, Shield } from 'lucide-react';

export const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo size="default" showText={true} />
          <div className="flex items-center gap-4">
            {user ? (
              <Button 
                onClick={() => navigate('/auctions')}
                className="bg-[#1e2a3a] hover:bg-[#2a3a4e] text-white rounded-full"
                data-testid="nav-auctions-btn"
              >
                Auktionen
              </Button>
            ) : (
              <>
                <Button 
                  variant="ghost"
                  onClick={() => navigate('/auth')}
                  className="text-[#1e2a3a]"
                >
                  Anmelden
                </Button>
                <Button 
                  onClick={() => navigate('/auth')}
                  className="bg-[#c9a962] hover:bg-[#b8954f] text-white rounded-full"
                  data-testid="nav-register-btn"
                >
                  Registrieren
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1e2a3a]/5 via-transparent to-[#c9a962]/5" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#c9a962]/10 text-[#8b7355] rounded-full text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Gewinne Artikel für nur 1€
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1e2a3a] leading-tight">
                Dein Glück ist nur
                <span className="text-[#c9a962]"> 1 Euro</span> entfernt
              </h1>
              
              <p className="text-lg text-slate-600 max-w-xl">
                Kaufe Lose für 1€ pro Stück und gewinne hochwertige Artikel. 
                Je mehr Lose, desto höher deine Gewinnchance!
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Button 
                    size="lg"
                    onClick={() => navigate('/auctions')}
                    className="bg-[#c9a962] hover:bg-[#b8954f] text-white rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:shadow-[#c9a962]/20 hover:scale-105 transition-all"
                    data-testid="browse-auctions-button"
                  >
                    Auktionen entdecken
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                ) : (
                  <>
                    <Button 
                      size="lg"
                      onClick={() => navigate('/auth')}
                      className="bg-[#c9a962] hover:bg-[#b8954f] text-white rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:shadow-[#c9a962]/20 hover:scale-105 transition-all"
                      data-testid="get-started-button"
                    >
                      Jetzt starten
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button 
                      size="lg"
                      variant="outline"
                      onClick={() => navigate('/auctions')}
                      className="rounded-full px-8 py-6 text-lg border-[#1e2a3a]/20 text-[#1e2a3a] hover:bg-[#1e2a3a]/5"
                      data-testid="view-auctions-button"
                    >
                      Auktionen ansehen
                    </Button>
                  </>
                )}
              </div>
            </div>
            
            {/* Right Content - Hero Visual */}
            <div className="relative animate-fade-in-up animate-delay-200">
              <div className="relative">
                {/* Large Logo Display */}
                <div className="bg-white rounded-3xl shadow-2xl p-12 border border-slate-100">
                  <div className="flex flex-col items-center">
                    <div className="w-40 h-40 bg-white rounded-3xl shadow-lg border border-slate-100 flex items-center justify-center relative mb-6">
                      <span className="text-8xl font-bold text-[#1e2a3a] leading-none">1</span>
                      <span className="text-4xl font-bold text-[#c9a962] absolute bottom-4 right-4 leading-none">€</span>
                    </div>
                    <h2 className="text-3xl font-bold text-[#1e2a3a]">
                      1Euro<span className="text-[#c9a962]">Wunder</span>
                    </h2>
                    <p className="text-slate-500 mt-2">Lotterie-Auktionen</p>
                  </div>
                </div>
                
                {/* Floating Card */}
                <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#1e2a3a] text-sm">+500 Gewinner</p>
                    <p className="text-xs text-slate-500">diesen Monat</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1e2a3a] mb-4">
              So funktioniert's
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              In nur 3 einfachen Schritten zum Gewinn
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Gavel,
                title: 'Auktion wählen',
                description: 'Durchstöbere aktive Auktionen und finde deinen Wunschartikel.',
                color: 'bg-[#1e2a3a]',
              },
              {
                icon: Users,
                title: 'Lose kaufen',
                description: 'Kaufe Lose für je 1€. Mehr Lose = höhere Gewinnchance!',
                color: 'bg-[#c9a962]',
              },
              {
                icon: Trophy,
                title: 'Gewinnen',
                description: 'Wenn dein Los gezogen wird, gehört der Artikel dir!',
                color: 'bg-emerald-500',
              },
            ].map((step, index) => (
              <div 
                key={index}
                className="relative bg-[#fafafa] rounded-2xl p-8 hover:shadow-lg hover:bg-white transition-all group animate-fade-in-up border border-slate-100"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-14 h-14 ${step.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <step.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1e2a3a] mb-3">{step.title}</h3>
                <p className="text-slate-600">{step.description}</p>
                <div className="absolute top-8 right-8 text-6xl font-bold text-slate-100 group-hover:text-[#c9a962]/20 transition-colors">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-[#1e2a3a]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '1€', label: 'Pro Los' },
              { value: '100%', label: 'Transparent' },
              { value: '24/7', label: 'Verfügbar' },
              { value: '10%', label: 'Provision' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-[#c9a962] mb-2 font-mono">{stat.value}</div>
                <div className="text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-[#1e2a3a] mb-6">
                Sicher & Transparent
              </h2>
              <div className="space-y-4">
                {[
                  { icon: Shield, text: 'Alle Losnummern öffentlich sichtbar' },
                  { icon: Users, text: 'E-Mail-Verifizierung für alle Nutzer' },
                  { icon: Trophy, text: 'Faire Gewinnziehung' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#c9a962]/10 rounded-xl flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-[#c9a962]" />
                    </div>
                    <span className="text-slate-700">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#fafafa] rounded-2xl p-8 border border-slate-100">
              <div className="text-center">
                <div className="text-6xl font-bold text-[#c9a962] mb-2">0,90€</div>
                <p className="text-slate-600">verdienst du pro verkauftem Los</p>
                <p className="text-sm text-slate-500 mt-4">Nur 10% Plattformgebühr</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-[#1e2a3a] to-[#2a3a4e]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Bereit für dein Glück?
          </h2>
          <p className="text-lg text-slate-400 mb-8">
            Registriere dich jetzt und erhalte 10€ Startguthaben zum Testen!
          </p>
          {!user && (
            <Button 
              size="lg"
              onClick={() => navigate('/auth')}
              className="bg-[#c9a962] hover:bg-[#b8954f] text-white rounded-full px-10 py-6 text-lg font-bold"
              data-testid="cta-register-button"
            >
              Kostenlos registrieren
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1e2a3a] border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center relative">
              <span className="text-2xl font-bold text-[#1e2a3a] leading-none">1</span>
              <span className="text-sm font-bold text-[#c9a962] absolute bottom-1 right-1 leading-none">€</span>
            </div>
            <span className="font-bold text-white">1Euro<span className="text-[#c9a962]">Wunder</span></span>
          </div>
          <p className="text-sm text-slate-500">
            © 2025 1EuroWunder. Alle Rechte vorbehalten.
          </p>
        </div>
      </footer>
    </div>
  );
};
