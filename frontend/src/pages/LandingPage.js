import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { useNavigate, Link } from 'react-router-dom';
import { Ticket, Trophy, Clock, Gavel, ArrowRight, Sparkles } from 'lucide-react';

export const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 to-white" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Gewinne Artikel für nur 1€
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
                Dein Glück ist nur
                <span className="text-blue-600"> 1 Euro</span> entfernt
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
                    className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:shadow-orange-500/20 hover:scale-105 transition-all"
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
                      className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:shadow-orange-500/20 hover:scale-105 transition-all"
                      data-testid="get-started-button"
                    >
                      Jetzt starten
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button 
                      size="lg"
                      variant="outline"
                      onClick={() => navigate('/auctions')}
                      className="rounded-full px-8 py-6 text-lg border-slate-200"
                      data-testid="view-auctions-button"
                    >
                      Auktionen ansehen
                    </Button>
                  </>
                )}
              </div>
            </div>
            
            {/* Right Content - Hero Image */}
            <div className="relative animate-fade-in-up animate-delay-200">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1701943896527-334158c81021?crop=entropy&cs=srgb&fm=jpg&q=85&w=800"
                  alt="Glücklicher Gewinner"
                  className="w-full h-[400px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Max gewann ein iPhone 15 Pro</p>
                      <p className="text-sm text-slate-500">mit nur 3 Losen für 3€</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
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
                color: 'bg-blue-600',
              },
              {
                icon: Ticket,
                title: 'Lose kaufen',
                description: 'Kaufe Lose für je 1€. Mehr Lose = höhere Gewinnchance!',
                color: 'bg-orange-500',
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
                className="relative bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-lg hover:border-blue-100 transition-all group animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-14 h-14 ${step.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <step.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-600">{step.description}</p>
                <div className="absolute top-8 right-8 text-6xl font-bold text-slate-100">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '1€', label: 'Pro Los' },
              { value: '100%', label: 'Transparent' },
              { value: '24/7', label: 'Verfügbar' },
              { value: '∞', label: 'Möglichkeiten' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2 font-mono">{stat.value}</div>
                <div className="text-slate-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-slate-900">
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
              className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-10 py-6 text-lg font-bold"
              data-testid="cta-register-button"
            >
              Kostenlos registrieren
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Ticket className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">1EuroWunder</span>
          </div>
          <p className="text-sm text-slate-500">
            © 2025 1EuroWunder. Alle Rechte vorbehalten.
          </p>
        </div>
      </footer>
    </div>
  );
};
