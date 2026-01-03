import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Gift, Shield, Users, ArrowRight, CheckCircle, CreditCard, Info } from 'lucide-react';

export const LandingPage = () => {
  const { user, platformInfo } = useAuth();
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
                onClick={() => navigate('/campaigns')}
                className="bg-[#1e2a3a] hover:bg-[#2a3a4e] text-white rounded-full"
              >
                Kampagnen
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
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#c9a962]/10 text-[#8b7355] rounded-full text-sm font-medium">
                <Shield className="w-4 h-4" />
                Digitale Plattform – Kein Glücksspiel
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1e2a3a] leading-tight">
                Digitale Services mit
                <span className="text-[#c9a962]"> Bonus-Chance</span>
              </h1>
              
              <p className="text-lg text-slate-600 max-w-xl">
                Erhalte garantierte digitale Credits für jede Teilnahme. 
                Als zusätzlichen Bonus hast du die Chance auf tolle Produkte.
              </p>

              {/* Guaranteed Benefits */}
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h3 className="font-semibold text-[#1e2a3a] mb-4 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Bei jeder Teilnahme erhältst du:
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-mono font-bold text-[#1e2a3a]">1,00 €</p>
                      <p className="text-xs text-slate-500">Digital Credits</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#c9a962]/20 rounded-xl flex items-center justify-center">
                      <Gift className="w-5 h-5 text-[#c9a962]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1e2a3a]">Bonus</p>
                      <p className="text-xs text-slate-500">Gewinn-Chance</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg"
                  onClick={() => navigate(user ? '/campaigns' : '/auth')}
                  className="bg-[#c9a962] hover:bg-[#b8954f] text-white rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:scale-105 transition-all"
                  data-testid="get-started-button"
                >
                  {user ? 'Kampagnen entdecken' : 'Jetzt starten'}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/how-it-works')}
                  className="rounded-full px-8 py-6 text-lg border-[#1e2a3a]/20 text-[#1e2a3a]"
                >
                  So funktioniert's
                </Button>
              </div>
            </div>
            
            {/* Right Content */}
            <div className="relative animate-fade-in-up animate-delay-200">
              <div className="bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
                <div className="flex flex-col items-center">
                  <img 
                    src="https://customer-assets.emergentagent.com/job_auction-hub-45/artifacts/7crfo6ub_minimal-flat-app-icon-for-a-mobile-aucti_ayS6qKPCRfSorF25AKLl8g_3FFoC4dHSKyy15Y3XtynKA.jpeg"
                    alt="OneBid Logo"
                    className="w-32 h-32 rounded-3xl object-contain mb-6"
                  />
                  <h2 className="text-2xl font-bold text-[#1e2a3a]">
                    One<span className="text-[#c9a962]">Bid</span>
                  </h2>
                  <p className="text-slate-500 mt-2">Digitale Kampagnen-Plattform</p>
                  
                  {/* Legal Notice */}
                  <div className="mt-6 p-4 bg-emerald-50 rounded-xl border border-emerald-100 w-full">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-semibold text-emerald-800">100% Legal in Österreich</p>
                        <p className="text-emerald-700 mt-1">Kein Glücksspiel – garantierter digitaler Service bei jeder Teilnahme</p>
                      </div>
                    </div>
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
              So funktioniert OneBid
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Transparenter digitaler Service mit Bonus-Chance
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: '1. Kampagne wählen',
                description: 'Durchstöbere aktive Produktkampagnen und wähle ein Produkt, das dich interessiert.',
              },
              {
                icon: CreditCard,
                title: '2. Teilnehmen (1,01 €)',
                description: 'Du erhältst garantiert 1,00 € in Digital Credits. Die zusätzliche Bonus-Chance ist inklusive.',
              },
              {
                icon: Gift,
                title: '3. Bonus-Auswahl',
                description: 'Bei Erreichen des Mindestpreises wird ein Bonus-Gewinner zufällig ausgewählt.',
              },
            ].map((step, index) => (
              <div 
                key={index}
                className="relative bg-[#fafafa] rounded-2xl p-8 hover:shadow-lg transition-all border border-slate-100"
              >
                <div className="w-14 h-14 bg-[#1e2a3a] rounded-2xl flex items-center justify-center mb-6">
                  <step.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1e2a3a] mb-3">{step.title}</h3>
                <p className="text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparency Section */}
      <section className="py-20 bg-[#1e2a3a]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Volle Transparenz</h2>
            <p className="text-slate-400">Was du vor jeder Teilnahme wissen solltest</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Teilnahmegebühr', value: '1,01 €' },
              { label: 'Garantierte Credits', value: '1,00 €' },
              { label: 'Plattformgebühr', value: '0,01 €' },
              { label: 'Bonus-Chance', value: 'Inklusive' },
            ].map((item, i) => (
              <div key={i} className="text-center bg-white/5 rounded-2xl p-6">
                <div className="text-3xl font-mono font-bold text-[#c9a962]">{item.value}</div>
                <div className="text-slate-400 mt-2">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Important Info */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8">
            <div className="flex items-start gap-4">
              <Info className="w-8 h-8 text-amber-600 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold text-amber-900 mb-4">Wichtige Hinweise</h3>
                <ul className="space-y-3 text-amber-800">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Garantierter Wert:</strong> Bei jeder Teilnahme erhältst du 1,00 € in Digital Credits.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Mindestpreis:</strong> Kampagnen haben einen Mindestpreis. Wird dieser nicht erreicht, erfolgt eine Rückerstattung.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Bonus-Chance:</strong> Die Auswahl des Bonus-Gewinners ist ein zusätzlicher Vorteil, nicht der Hauptzweck.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Kein Glücksspiel:</strong> Du zahlst für einen digitalen Service, nicht für eine Gewinnchance.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-[#1e2a3a] to-[#2a3a4e]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Bereit für OneBid?
          </h2>
          <p className="text-slate-400 mb-8">
            Registriere dich jetzt und erhalte 10€ Startguthaben.
          </p>
          {!user && (
            <Button 
              size="lg"
              onClick={() => navigate('/auth')}
              className="bg-[#c9a962] hover:bg-[#b8954f] text-white rounded-full px-10 py-6 text-lg font-bold"
            >
              Kostenlos registrieren
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1e2a3a] border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <img 
                src="https://customer-assets.emergentagent.com/job_auction-hub-45/artifacts/7crfo6ub_minimal-flat-app-icon-for-a-mobile-aucti_ayS6qKPCRfSorF25AKLl8g_3FFoC4dHSKyy15Y3XtynKA.jpeg"
                alt="OneBid Logo"
                className="w-10 h-10 rounded-xl"
              />
              <span className="font-bold text-white">One<span className="text-[#c9a962]">Bid</span></span>
            </div>
            <p className="text-sm text-slate-500">
              © 2025 OneBid. Digitale Kampagnen-Plattform. Kein Glücksspiel.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-700 text-center">
            <p className="text-xs text-slate-500">
              OneBid ist eine digitale Serviceplattform nach österreichischem Recht. 
              Die Bonus-Gewinnerauswahl ist ein zusätzlicher Vorteil und nicht der Hauptzweck der Dienstleistung.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
