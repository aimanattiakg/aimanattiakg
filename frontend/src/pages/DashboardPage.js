import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { Ticket, Trophy, Wallet, Plus, ArrowRight, Gavel, CreditCard, TrendingUp, Banknote, AlertTriangle, Mail } from 'lucide-react';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, refreshUser, commissionInfo } = useAuth();
  
  const [myAuctions, setMyAuctions] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topupAmount, setTopupAmount] = useState('10');
  const [topupLoading, setTopupLoading] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [auctionsRes, ticketsRes] = await Promise.all([
        api.getMyAuctions(),
        api.getMyTickets(),
      ]);
      setMyAuctions(auctionsRes.data);
      setMyTickets(ticketsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopup = async () => {
    const amount = parseFloat(topupAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Ungültiger Betrag');
      return;
    }

    setTopupLoading(true);
    try {
      await api.topupBalance(amount);
      await refreshUser();
      toast.success(`${amount}€ aufgeladen!`);
      setTopupAmount('10');
    } catch (error) {
      toast.error('Aufladen fehlgeschlagen');
    } finally {
      setTopupLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Ungültiger Betrag');
      return;
    }
    if (amount > (user?.earnings || 0)) {
      toast.error('Nicht genug Einnahmen');
      return;
    }

    setWithdrawLoading(true);
    try {
      await api.withdrawEarnings(amount);
      await refreshUser();
      toast.success(`${amount}€ zu Guthaben übertragen!`);
      setWithdrawAmount('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Auszahlung fehlgeschlagen');
    } finally {
      setWithdrawLoading(false);
    }
  };

  const totalAuctionEarnings = myAuctions.reduce((sum, a) => sum + (a.earnings || 0), 0);

  const wonTickets = myTickets.filter(t => t.is_winner);
  const activeAuctions = myAuctions.filter(a => a.status === 'active');

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Hallo, {user.name}!</h1>
          <p className="text-slate-600 mt-1">Willkommen in deinem Dashboard</p>
        </div>

        {/* Email Verification Warning */}
        {!user.email_verified && (
          <Card className="mb-8 border-amber-200 bg-amber-50">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <Mail className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-semibold text-amber-900">E-Mail nicht bestätigt</p>
                  <p className="text-sm text-amber-700">Bestätige deine E-Mail, um alle Funktionen nutzen zu können.</p>
                </div>
              </div>
              <Button 
                onClick={() => navigate('/verify-email')}
                className="bg-amber-500 hover:bg-amber-600"
                data-testid="verify-email-button"
              >
                Jetzt bestätigen
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="p-6">
              <Wallet className="w-8 h-8 mb-3 opacity-80" />
              <div className="text-3xl font-mono font-bold">{user.balance.toFixed(2)}€</div>
              <div className="text-blue-100">Guthaben</div>
            </CardContent>
          </Card>
          
          <Card className={(user.earnings || 0) > 0 ? "bg-gradient-to-br from-amber-500 to-orange-500 text-white border-0" : ""}>
            <CardContent className="p-6">
              <TrendingUp className={`w-8 h-8 mb-3 ${(user.earnings || 0) > 0 ? 'text-white opacity-80' : 'text-amber-500'}`} />
              <div className={`text-3xl font-mono font-bold ${(user.earnings || 0) > 0 ? '' : 'text-slate-900'}`}>
                {(user.earnings || 0).toFixed(2)}€
              </div>
              <div className={(user.earnings || 0) > 0 ? 'text-amber-100' : 'text-slate-500'}>Einnahmen</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <Ticket className="w-8 h-8 mb-3 text-orange-500" />
              <div className="text-3xl font-mono font-bold text-slate-900">{myTickets.length}</div>
              <div className="text-slate-500">Meine Lose</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <Gavel className="w-8 h-8 mb-3 text-blue-500" />
              <div className="text-3xl font-mono font-bold text-slate-900">{myAuctions.length}</div>
              <div className="text-slate-500">Meine Auktionen</div>
            </CardContent>
          </Card>
          
          <Card className={wonTickets.length > 0 ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0" : ""}>
            <CardContent className="p-6">
              <Trophy className={`w-8 h-8 mb-3 ${wonTickets.length > 0 ? 'text-white opacity-80' : 'text-emerald-500'}`} />
              <div className={`text-3xl font-mono font-bold ${wonTickets.length > 0 ? '' : 'text-slate-900'}`}>{wonTickets.length}</div>
              <div className={wonTickets.length > 0 ? 'text-emerald-100' : 'text-slate-500'}>Gewonnen</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Topup Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Guthaben aufladen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                {[5, 10, 20, 50].map((amount) => (
                  <Button
                    key={amount}
                    variant={topupAmount === String(amount) ? 'default' : 'outline'}
                    onClick={() => setTopupAmount(String(amount))}
                    className={`flex-1 ${topupAmount === String(amount) ? 'bg-blue-600' : ''}`}
                    data-testid={`topup-${amount}`}
                  >
                    {amount}€
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="1"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  className="font-mono"
                  data-testid="topup-input"
                />
                <Button
                  onClick={handleTopup}
                  disabled={topupLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="topup-submit"
                >
                  {topupLoading ? '...' : 'Aufladen'}
                </Button>
              </div>
              <p className="text-xs text-slate-500 text-center">
                Demo-Modus: Keine echte Zahlung
              </p>
            </CardContent>
          </Card>

          {/* Earnings Withdraw Card */}
          <Card className={(user.earnings || 0) > 0 ? "border-amber-200 bg-amber-50" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-amber-600" />
                Einnahmen auszahlen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-4 bg-white rounded-lg border border-amber-200">
                <p className="text-sm text-slate-500">Verfügbare Einnahmen</p>
                <p className="text-3xl font-mono font-bold text-amber-600">
                  {(user.earnings || 0).toFixed(2)}€
                </p>
              </div>
              {commissionInfo && (
                <p className="text-xs text-slate-500 text-center">
                  Du erhältst {commissionInfo.creator_earnings_per_ticket.toFixed(2)}€ pro verkauftem Los
                  <br/>
                  ({commissionInfo.commission_percentage} Plattformgebühr)
                </p>
              )}
              {(user.earnings || 0) > 0 && (
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={user.earnings}
                    placeholder="Betrag"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="font-mono"
                    data-testid="withdraw-input"
                  />
                  <Button
                    onClick={handleWithdraw}
                    disabled={withdrawLoading || !withdrawAmount}
                    className="bg-amber-500 hover:bg-amber-600"
                    data-testid="withdraw-submit"
                  >
                    {withdrawLoading ? '...' : 'Auszahlen'}
                  </Button>
                </div>
              )}
              {(user.earnings || 0) === 0 && (
                <p className="text-sm text-slate-500 text-center py-2">
                  Erstelle Auktionen und verdiene bei jedem Loskauf!
                </p>
              )}
            </CardContent>
          </Card>

          {/* My Auctions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Gavel className="w-5 h-5" />
                Meine Auktionen
              </CardTitle>
              <Link to="/create">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 rounded-full" data-testid="create-new-auction">
                  <Plus className="w-4 h-4 mr-1" />
                  Neu
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : myAuctions.length === 0 ? (
                <div className="text-center py-8">
                  <Gavel className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 mb-4">Noch keine Auktionen erstellt</p>
                  <Link to="/create">
                    <Button className="bg-orange-500 hover:bg-orange-600 rounded-full" data-testid="create-first-auction-dashboard">
                      Erste Auktion erstellen
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myAuctions.slice(0, 5).map((auction) => (
                    <Link 
                      key={auction.id} 
                      to={`/auction/${auction.id}`}
                      className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                      data-testid={`my-auction-${auction.id}`}
                    >
                      <img 
                        src={auction.image_url} 
                        alt={auction.title}
                        className="w-14 h-14 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-900 truncate">{auction.title}</h4>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Ticket className="w-4 h-4" />
                          <span>{auction.total_tickets} Lose</span>
                        </div>
                      </div>
                      <Badge 
                        className={
                          auction.status === 'active' ? 'bg-blue-100 text-blue-700' :
                          auction.status === 'winner_selected' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-slate-100 text-slate-700'
                        }
                      >
                        {auction.status === 'active' ? 'Aktiv' : 
                         auction.status === 'winner_selected' ? 'Beendet' : 'Warten'}
                      </Badge>
                      <ArrowRight className="w-5 h-5 text-slate-400" />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* My Tickets */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              Meine Lose ({myTickets.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : myTickets.length === 0 ? (
              <div className="text-center py-8">
                <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 mb-4">Noch keine Lose gekauft</p>
                <Link to="/auctions">
                  <Button className="bg-orange-500 hover:bg-orange-600 rounded-full" data-testid="browse-auctions-dashboard">
                    Auktionen entdecken
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {myTickets.map((ticket) => (
                  <Link
                    key={ticket.id}
                    to={`/auction/${ticket.auction_id}`}
                    className={`p-4 rounded-xl border-2 border-dashed transition-colors ${
                      ticket.is_winner 
                        ? 'bg-emerald-50 border-emerald-400 hover:bg-emerald-100' 
                        : 'bg-slate-50 border-slate-300 hover:bg-slate-100'
                    }`}
                    data-testid={`dashboard-ticket-${ticket.number}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-2xl font-bold">{ticket.number}</span>
                      {ticket.is_winner && <Trophy className="w-5 h-5 text-emerald-500" />}
                    </div>
                    <p className="text-sm text-slate-600 truncate">{ticket.auction_title}</p>
                    {ticket.is_winner && (
                      <Badge className="mt-2 bg-emerald-500">Gewonnen!</Badge>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
