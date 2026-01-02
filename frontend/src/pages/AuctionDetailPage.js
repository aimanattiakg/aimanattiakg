import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCountdown } from '../hooks/useCountdown';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { Ticket, Clock, Trophy, User, ArrowLeft, Minus, Plus, Sparkles, TrendingUp, Package, Truck, FileText, MapPin, CreditCard, RotateCcw } from 'lucide-react';

export const AuctionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser, commissionInfo } = useAuth();
  
  const [auction, setAuction] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);
  const [drawing, setDrawing] = useState(false);

  const timeLeft = useCountdown(auction?.end_date || new Date());

  useEffect(() => {
    fetchAuctionData();
  }, [id]);

  const fetchAuctionData = async () => {
    try {
      const [auctionRes, ticketsRes] = await Promise.all([
        api.getAuction(id),
        api.getAuctionTickets(id),
      ]);
      setAuction(auctionRes.data);
      setTickets(ticketsRes.data);
    } catch (error) {
      console.error('Failed to fetch auction:', error);
      toast.error('Auktion nicht gefunden');
      navigate('/auctions');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!user) {
      toast.error('Bitte melde dich an');
      navigate('/auth');
      return;
    }

    if (user.balance < quantity) {
      toast.error('Nicht genug Guthaben');
      return;
    }

    setPurchasing(true);
    try {
      await api.purchaseTickets(id, quantity);
      toast.success(`${quantity} Los${quantity > 1 ? 'e' : ''} gekauft!`);
      await Promise.all([fetchAuctionData(), refreshUser()]);
      setQuantity(1);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Kauf fehlgeschlagen');
    } finally {
      setPurchasing(false);
    }
  };

  const handleDrawWinner = async () => {
    setDrawing(true);
    try {
      await api.drawWinner(id);
      toast.success('Gewinner wurde gezogen!');
      await fetchAuctionData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Fehler beim Ziehen');
    } finally {
      setDrawing(false);
    }
  };

  const myTickets = tickets.filter(t => t.user_id === user?.id);
  const isCreator = user?.id === auction?.creator_id;
  const canPurchase = auction?.status === 'active' && !timeLeft.isExpired;
  const canDraw = isCreator && (auction?.status === 'ended' || timeLeft.isExpired) && auction?.status !== 'winner_selected' && tickets.length > 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-32 bg-slate-200 rounded" />
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="aspect-square bg-slate-200 rounded-2xl" />
              <div className="space-y-4">
                <div className="h-10 bg-slate-200 rounded w-3/4" />
                <div className="h-24 bg-slate-200 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!auction) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate('/auctions')}
          className="mb-6 text-slate-600 hover:text-slate-900"
          data-testid="back-to-auctions"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück zu Auktionen
        </Button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left - Image */}
          <div className="relative">
            <div className="sticky top-8">
              <div className="relative rounded-3xl overflow-hidden shadow-xl">
                <img 
                  src={auction.image_url || 'https://images.unsplash.com/photo-1760108232787-40ec40f9a706?crop=entropy&cs=srgb&fm=jpg&q=85'}
                  alt={auction.title}
                  className="w-full aspect-square object-cover"
                />
                {auction.status === 'winner_selected' && (
                  <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                    <div className="bg-white rounded-2xl p-6 text-center shadow-xl">
                      <Trophy className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                      <p className="font-bold text-slate-900">Gewinner</p>
                      <p className="text-2xl font-mono text-emerald-600">{auction.winner_name}</p>
                      <p className="text-sm text-slate-500 mt-1">Losnummer: {auction.winner_ticket}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right - Details */}
          <div className="space-y-6">
            {/* Status Badge */}
            <div className="flex items-center gap-3">
              {auction.status === 'winner_selected' ? (
                <Badge className="bg-emerald-500 text-white px-4 py-1">Gewinner gezogen</Badge>
              ) : auction.status === 'ended' || timeLeft.isExpired ? (
                <Badge variant="secondary" className="bg-slate-200 text-slate-700 px-4 py-1">Beendet</Badge>
              ) : (
                <Badge className="bg-blue-600 text-white px-4 py-1">Aktiv</Badge>
              )}
            </div>

            {/* Title & Description */}
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-3" data-testid="auction-title">{auction.title}</h1>
              <p className="text-slate-600 text-lg">{auction.description}</p>
            </div>

            {/* Countdown */}
            {auction.status === 'active' && !timeLeft.isExpired && (
              <Card className="bg-blue-50 border-blue-100">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-blue-700 mb-3">
                    <Clock className="w-5 h-5" />
                    <span className="font-medium">Endet in</span>
                  </div>
                  <div className="flex gap-4" data-testid="countdown">
                    {[
                      { value: timeLeft.days, label: 'Tage' },
                      { value: timeLeft.hours, label: 'Std' },
                      { value: timeLeft.minutes, label: 'Min' },
                      { value: timeLeft.seconds, label: 'Sek' },
                    ].map((item, i) => (
                      <div key={i} className="text-center">
                        <div className="text-3xl font-mono font-bold text-blue-600 countdown-pulse">
                          {String(item.value).padStart(2, '0')}
                        </div>
                        <div className="text-xs text-blue-500">{item.label}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Ticket className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                  <div className="text-2xl font-mono font-bold text-slate-900">{auction.total_tickets}</div>
                  <div className="text-sm text-slate-500">Lose verkauft</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <User className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                  <div className="text-lg font-semibold text-slate-900">{auction.creator_name}</div>
                  <div className="text-sm text-slate-500">Verkäufer</div>
                </CardContent>
              </Card>
            </div>

            {/* Creator Earnings Info */}
            {isCreator && (
              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-6 h-6 text-amber-600" />
                    <div>
                      <p className="font-semibold text-slate-900">Deine Einnahmen</p>
                      <p className="text-2xl font-mono font-bold text-amber-600">
                        {(auction.earnings || 0).toFixed(2)}€
                      </p>
                    </div>
                  </div>
                  {commissionInfo && (
                    <p className="text-xs text-slate-500 mt-2">
                      {commissionInfo.creator_earnings_per_ticket.toFixed(2)}€ pro Los ({commissionInfo.commission_percentage} Plattformgebühr)
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Purchase Section */}
            {canPurchase && (
              <Card className="border-2 border-orange-200 bg-orange-50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-semibold text-slate-900">Lose kaufen</span>
                    <span className="text-2xl font-mono font-bold text-orange-500">1€ / Los</span>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      data-testid="decrease-quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center font-mono text-lg"
                      data-testid="quantity-input"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(quantity + 1)}
                      data-testid="increase-quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <div className="flex-1 text-right">
                      <span className="text-sm text-slate-500">Gesamt:</span>
                      <span className="ml-2 text-xl font-mono font-bold text-slate-900">{quantity}€</span>
                    </div>
                  </div>

                  <Button
                    className="w-full h-14 bg-orange-500 hover:bg-orange-600 rounded-full text-lg font-bold"
                    onClick={handlePurchase}
                    disabled={purchasing || !user}
                    data-testid="purchase-button"
                  >
                    {purchasing ? 'Wird gekauft...' : user ? 'Jetzt Lose kaufen' : 'Bitte anmelden'}
                    <Sparkles className="w-5 h-5 ml-2" />
                  </Button>

                  {user && (
                    <p className="text-center text-sm text-slate-500 mt-3">
                      Dein Guthaben: <span className="font-mono font-semibold">{user.balance.toFixed(2)}€</span>
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Draw Winner Button */}
            {canDraw && (
              <Button
                className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 rounded-full text-lg font-bold"
                onClick={handleDrawWinner}
                disabled={drawing}
                data-testid="draw-winner-button"
              >
                {drawing ? 'Wird gezogen...' : 'Gewinner ziehen'}
                <Trophy className="w-5 h-5 ml-2" />
              </Button>
            )}

            {/* My Tickets */}
            {myTickets.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-blue-600" />
                    Meine Lose ({myTickets.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {myTickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className={`ticket-stub px-4 py-2 rounded-lg border-2 border-dashed ${
                          ticket.is_winner 
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-700' 
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                        data-testid={`my-ticket-${ticket.number}`}
                      >
                        <span className="font-mono font-bold">{ticket.number}</span>
                        {ticket.is_winner && <Trophy className="w-4 h-4 inline ml-2" />}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* All Participants */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Alle Teilnehmer ({tickets.length} Lose)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tickets.length === 0 ? (
              <p className="text-slate-500 text-center py-8">Noch keine Teilnehmer</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className={`p-3 rounded-xl text-center ${
                      ticket.is_winner 
                        ? 'bg-emerald-100 border-2 border-emerald-400' 
                        : 'bg-slate-50 border border-slate-200'
                    }`}
                    data-testid={`participant-ticket-${ticket.number}`}
                  >
                    <div className="font-mono font-bold text-lg">{ticket.number}</div>
                    <div className="text-xs text-slate-500 truncate">{ticket.user_name}</div>
                    {ticket.is_winner && (
                      <Badge className="mt-1 bg-emerald-500">Gewinner!</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Details, Shipping, Fees - 3 Column Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          {/* Product Details */}
          {auction.product_details && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Package className="w-5 h-5 text-blue-500" />
                  Produktdetails
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {auction.product_details.condition && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Zustand:</span>
                    <Badge variant="secondary">
                      {auction.product_details.condition === 'neu' ? 'Neu' :
                       auction.product_details.condition === 'wie_neu' ? 'Wie neu' :
                       auction.product_details.condition === 'gut' ? 'Gut' : 'Akzeptabel'}
                    </Badge>
                  </div>
                )}
                {auction.product_details.brand && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Marke:</span>
                    <span className="font-medium">{auction.product_details.brand}</span>
                  </div>
                )}
                {auction.product_details.size && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Größe:</span>
                    <span className="font-medium">{auction.product_details.size}</span>
                  </div>
                )}
                {auction.product_details.weight && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Gewicht:</span>
                    <span className="font-medium">{auction.product_details.weight}</span>
                  </div>
                )}
                {auction.product_details.color && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Farbe:</span>
                    <span className="font-medium">{auction.product_details.color}</span>
                  </div>
                )}
                {auction.product_details.additional_info && (
                  <div className="pt-2 border-t">
                    <p className="text-slate-600">{auction.product_details.additional_info}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Shipping Info */}
          {auction.shipping_info && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Truck className="w-5 h-5 text-orange-500" />
                  Abholung & Versand
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {auction.shipping_info.pickup_available && (
                  <div className="p-3 bg-emerald-50 rounded-lg">
                    <div className="flex items-center gap-2 text-emerald-700 font-medium">
                      <MapPin className="w-4 h-4" />
                      Selbstabholung möglich
                    </div>
                    {auction.shipping_info.pickup_address && (
                      <p className="text-slate-600 mt-1 ml-6">{auction.shipping_info.pickup_address}</p>
                    )}
                  </div>
                )}
                {auction.shipping_info.shipping_available && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700 font-medium">
                      <Truck className="w-4 h-4" />
                      Versand möglich
                    </div>
                    <div className="mt-1 ml-6 space-y-1">
                      {auction.shipping_info.shipping_cost !== null && (
                        <p className="text-slate-600">Kosten: <span className="font-semibold">{auction.shipping_info.shipping_cost.toFixed(2)}€</span></p>
                      )}
                      {auction.shipping_info.shipping_methods && (
                        <p className="text-slate-600">Via: {auction.shipping_info.shipping_methods}</p>
                      )}
                    </div>
                  </div>
                )}
                {!auction.shipping_info.pickup_available && !auction.shipping_info.shipping_available && (
                  <p className="text-slate-500">Keine Angaben</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Fees & Conditions */}
          {auction.fees_conditions && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="w-5 h-5 text-emerald-500" />
                  Gebühren & Bedingungen
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {auction.fees_conditions.includes_vat && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">MwSt.:</span>
                    <Badge variant="secondary">{auction.fees_conditions.vat_rate || 20}% inkl.</Badge>
                  </div>
                )}
                {auction.fees_conditions.payment_methods?.length > 0 && (
                  <div>
                    <span className="text-slate-500 flex items-center gap-1 mb-2">
                      <CreditCard className="w-4 h-4" /> Zahlungsarten:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {auction.fees_conditions.payment_methods.map(m => (
                        <Badge key={m} variant="outline" className="text-xs">
                          {m === 'bar' ? 'Barzahlung' : m === 'ueberweisung' ? 'Überweisung' : 'PayPal'}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {auction.fees_conditions.return_policy && (
                  <div className="pt-2 border-t">
                    <span className="text-slate-500 flex items-center gap-1 mb-1">
                      <RotateCcw className="w-4 h-4" /> Rückgabe:
                    </span>
                    <p className="text-slate-600">{auction.fees_conditions.return_policy}</p>
                  </div>
                )}
                {auction.fees_conditions.additional_conditions && (
                  <div className="pt-2 border-t">
                    <p className="text-slate-600">{auction.fees_conditions.additional_conditions}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};
