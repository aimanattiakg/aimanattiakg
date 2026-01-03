import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCountdown } from '../hooks/useCountdown';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { Users, Clock, Gift, User, ArrowLeft, Minus, Plus, CreditCard, Shield, CheckCircle, Info, Package, Truck, FileText, MapPin, RotateCcw, AlertTriangle } from 'lucide-react';

export const CampaignDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser, platformInfo } = useAuth();
  
  const [campaign, setCampaign] = useState(null);
  const [participations, setParticipations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);
  const [selecting, setSelecting] = useState(false);

  const timeLeft = useCountdown(campaign?.end_date || new Date());

  useEffect(() => {
    fetchCampaignData();
  }, [id]);

  const fetchCampaignData = async () => {
    try {
      const [campaignRes, participationsRes] = await Promise.all([
        api.getCampaign(id),
        api.getCampaignParticipations(id),
      ]);
      setCampaign(campaignRes.data);
      setParticipations(participationsRes.data);
    } catch (error) {
      console.error('Failed to fetch campaign:', error);
      toast.error('Kampagne nicht gefunden');
      navigate('/campaigns');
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

    const totalCost = quantity * 1.01;
    if (user.balance < totalCost) {
      toast.error(`Nicht genug Guthaben. Benötigt: ${totalCost.toFixed(2)} €`);
      return;
    }

    setPurchasing(true);
    try {
      await api.purchaseParticipation(id, quantity);
      toast.success(`${quantity} Teilnahme${quantity > 1 ? 'n' : ''} erfolgreich! Du hast ${quantity},00 € Digital Credits erhalten.`);
      await Promise.all([fetchCampaignData(), refreshUser()]);
      setQuantity(1);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Teilnahme fehlgeschlagen');
    } finally {
      setPurchasing(false);
    }
  };

  const handleSelectBonusWinner = async () => {
    setSelecting(true);
    try {
      await api.selectBonusWinner(id);
      toast.success('Bonus-Gewinner wurde ausgewählt!');
      await fetchCampaignData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Fehler bei der Auswahl');
    } finally {
      setSelecting(false);
    }
  };

  const myParticipations = participations.filter(p => p.user_id === user?.id);
  const isCreator = user?.id === campaign?.creator_id;
  const minimumReached = campaign?.current_total >= campaign?.minimum_price;
  const progress = campaign ? Math.min((campaign.current_total / campaign.minimum_price) * 100, 100) : 0;
  const canParticipate = campaign?.status === 'active' && !timeLeft.isExpired;
  const canSelectWinner = isCreator && minimumReached && campaign?.status !== 'completed' && participations.length > 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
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

  if (!campaign) return null;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/campaigns')}
          className="mb-6 text-slate-600 hover:text-[#1e2a3a]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück zu Kampagnen
        </Button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left - Image */}
          <div className="relative">
            <div className="sticky top-8">
              <div className="relative rounded-3xl overflow-hidden shadow-xl">
                <img 
                  src={campaign.image_url}
                  alt={campaign.title}
                  className="w-full aspect-square object-cover"
                />
                {campaign.status === 'completed' && (
                  <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                    <div className="bg-white rounded-2xl p-6 text-center shadow-xl">
                      <Gift className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                      <p className="font-bold text-[#1e2a3a]">Bonus-Gewinner</p>
                      <p className="text-2xl font-mono text-emerald-600">{campaign.bonus_winner_name}</p>
                      <p className="text-sm text-slate-500 mt-1">Teilnahme-ID: {campaign.bonus_winner_participation_id}</p>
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
              {campaign.status === 'completed' ? (
                <Badge className="bg-emerald-500 text-white px-4 py-1">Abgeschlossen</Badge>
              ) : campaign.status === 'cancelled' ? (
                <Badge variant="secondary" className="bg-red-100 text-red-700 px-4 py-1">Abgebrochen</Badge>
              ) : minimumReached ? (
                <Badge className="bg-[#c9a962] text-white px-4 py-1">Mindestpreis erreicht</Badge>
              ) : timeLeft.isExpired ? (
                <Badge variant="secondary" className="bg-slate-200 text-slate-700 px-4 py-1">Beendet</Badge>
              ) : (
                <Badge className="bg-[#1e2a3a] text-white px-4 py-1">Aktiv</Badge>
              )}
            </div>

            {/* Title & Description */}
            <div>
              <h1 className="text-3xl font-bold text-[#1e2a3a] mb-3">{campaign.title}</h1>
              <p className="text-slate-600 text-lg">{campaign.description}</p>
            </div>

            {/* Countdown */}
            {campaign.status === 'active' && !timeLeft.isExpired && (
              <Card className="bg-[#1e2a3a]/5 border-[#1e2a3a]/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-[#1e2a3a] mb-3">
                    <Clock className="w-5 h-5" />
                    <span className="font-medium">Endet in</span>
                  </div>
                  <div className="flex gap-4">
                    {[
                      { value: timeLeft.days, label: 'Tage' },
                      { value: timeLeft.hours, label: 'Std' },
                      { value: timeLeft.minutes, label: 'Min' },
                      { value: timeLeft.seconds, label: 'Sek' },
                    ].map((item, i) => (
                      <div key={i} className="text-center">
                        <div className="text-3xl font-mono font-bold text-[#1e2a3a]">
                          {String(item.value).padStart(2, '0')}
                        </div>
                        <div className="text-xs text-slate-500">{item.label}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Minimum Price Progress */}
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-medium text-[#1e2a3a]">Mindestpreis-Fortschritt</span>
                  <span className="font-mono font-bold text-[#1e2a3a]">{campaign.minimum_price.toFixed(2)} €</span>
                </div>
                <Progress value={progress} className="h-3 mb-2" />
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">{campaign.current_total.toFixed(2)} € erreicht</span>
                  <span className={minimumReached ? 'text-emerald-600 font-medium' : 'text-slate-500'}>
                    {minimumReached ? '✓ Mindestpreis erreicht' : `${progress.toFixed(0)}%`}
                  </span>
                </div>
                {!minimumReached && campaign.status !== 'completed' && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Wird der Mindestpreis nicht erreicht, erfolgt eine Rückerstattung.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Users className="w-6 h-6 text-[#c9a962] mx-auto mb-2" />
                  <div className="text-2xl font-mono font-bold text-[#1e2a3a]">{campaign.total_participations}</div>
                  <div className="text-sm text-slate-500">Teilnahmen</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <User className="w-6 h-6 text-[#1e2a3a] mx-auto mb-2" />
                  <div className="text-lg font-semibold text-[#1e2a3a]">{campaign.creator_name}</div>
                  <div className="text-sm text-slate-500">Anbieter</div>
                </CardContent>
              </Card>
            </div>

            {/* Participation Section */}
            {canParticipate && (
              <Card className="border-2 border-[#c9a962]/30 bg-[#c9a962]/5">
                <CardContent className="p-6">
                  {/* What you get */}
                  <div className="bg-white rounded-xl p-4 mb-4 border border-slate-100">
                    <h4 className="font-semibold text-[#1e2a3a] mb-3 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      Bei jeder Teilnahme erhältst du:
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-emerald-600" />
                        <div>
                          <p className="font-mono font-bold text-[#1e2a3a]">1,00 €</p>
                          <p className="text-xs text-slate-500">Digital Credits (garantiert)</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Gift className="w-5 h-5 text-[#c9a962]" />
                        <div>
                          <p className="font-semibold text-[#1e2a3a]">Bonus-Chance</p>
                          <p className="text-xs text-slate-500">auf das Produkt</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-semibold text-[#1e2a3a]">Teilnehmen</span>
                    <span className="text-2xl font-mono font-bold text-[#c9a962]">1,01 € / Teilnahme</span>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center font-mono text-lg"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <div className="flex-1 text-right">
                      <span className="text-sm text-slate-500">Gesamt:</span>
                      <span className="ml-2 text-xl font-mono font-bold text-[#1e2a3a]">{(quantity * 1.01).toFixed(2)} €</span>
                    </div>
                  </div>

                  <Button
                    className="w-full h-14 bg-[#c9a962] hover:bg-[#b8954f] rounded-full text-lg font-bold"
                    onClick={handlePurchase}
                    disabled={purchasing || !user}
                  >
                    {purchasing ? 'Wird verarbeitet...' : user ? 'Jetzt teilnehmen' : 'Bitte anmelden'}
                  </Button>

                  {user && (
                    <p className="text-center text-sm text-slate-500 mt-3">
                      Dein Guthaben: <span className="font-mono font-semibold">{user.balance.toFixed(2)} €</span>
                    </p>
                  )}

                  {/* Legal Notice */}
                  <div className="mt-4 p-3 bg-white rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500 flex items-start gap-2">
                      <Shield className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Dies ist ein digitaler Service. Du erhältst garantiert 1,00 € in Digital Credits. 
                        Die Bonus-Gewinnerauswahl ist ein zusätzlicher Vorteil, nicht der Hauptzweck.
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Select Bonus Winner Button */}
            {canSelectWinner && (
              <Button
                className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 rounded-full text-lg font-bold"
                onClick={handleSelectBonusWinner}
                disabled={selecting}
              >
                {selecting ? 'Wird ausgewählt...' : 'Bonus-Gewinner auswählen'}
                <Gift className="w-5 h-5 ml-2" />
              </Button>
            )}

            {/* Creator Earnings */}
            {isCreator && (
              <Card className="bg-[#c9a962]/10 border-[#c9a962]/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-6 h-6 text-[#c9a962]" />
                    <div>
                      <p className="font-semibold text-[#1e2a3a]">Deine Einnahmen</p>
                      <p className="text-2xl font-mono font-bold text-[#c9a962]">
                        {(campaign.creator_earnings || 0).toFixed(2)} €
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* My Participations */}
            {myParticipations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#1e2a3a]" />
                    Meine Teilnahmen ({myParticipations.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {myParticipations.map((p) => (
                      <div
                        key={p.id}
                        className={`px-4 py-2 rounded-lg border-2 border-dashed ${
                          p.is_bonus_winner 
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-700' 
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        <span className="font-mono font-bold">{p.participation_number}</span>
                        {p.is_bonus_winner && <Gift className="w-4 h-4 inline ml-2" />}
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-emerald-600 mt-3 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Du hast {myParticipations.length},00 € Digital Credits erhalten
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* All Participants */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Alle Teilnehmer ({participations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {participations.length === 0 ? (
              <p className="text-slate-500 text-center py-8">Noch keine Teilnehmer</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {participations.map((p) => (
                  <div
                    key={p.id}
                    className={`p-3 rounded-xl text-center ${
                      p.is_bonus_winner 
                        ? 'bg-emerald-100 border-2 border-emerald-400' 
                        : 'bg-slate-50 border border-slate-200'
                    }`}
                  >
                    <div className="font-mono font-bold text-lg">{p.participation_number}</div>
                    <div className="text-xs text-slate-500 truncate">{p.user_name}</div>
                    {p.is_bonus_winner && (
                      <Badge className="mt-1 bg-emerald-500">Bonus-Gewinner!</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Details */}
        {(campaign.product_details || campaign.shipping_info || campaign.fees_conditions) && (
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {campaign.product_details && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Package className="w-5 h-5 text-[#1e2a3a]" />
                    Produktdetails
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {campaign.product_details.condition && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Zustand:</span>
                      <Badge variant="secondary">
                        {campaign.product_details.condition === 'neu' ? 'Neu' :
                         campaign.product_details.condition === 'wie_neu' ? 'Wie neu' :
                         campaign.product_details.condition === 'gut' ? 'Gut' : 'Akzeptabel'}
                      </Badge>
                    </div>
                  )}
                  {campaign.product_details.brand && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Marke:</span>
                      <span className="font-medium">{campaign.product_details.brand}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {campaign.shipping_info && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Truck className="w-5 h-5 text-[#c9a962]" />
                    Abholung & Versand
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {campaign.shipping_info.pickup_available && (
                    <div className="p-3 bg-emerald-50 rounded-lg">
                      <div className="flex items-center gap-2 text-emerald-700 font-medium">
                        <MapPin className="w-4 h-4" />
                        Selbstabholung möglich
                      </div>
                    </div>
                  )}
                  {campaign.shipping_info.shipping_available && (
                    <div className="p-3 bg-[#1e2a3a]/5 rounded-lg">
                      <div className="flex items-center gap-2 text-[#1e2a3a] font-medium">
                        <Truck className="w-4 h-4" />
                        Versand möglich
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {campaign.fees_conditions && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="w-5 h-5 text-emerald-500" />
                    Bedingungen
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {campaign.fees_conditions.return_policy && (
                    <div>
                      <span className="text-slate-500 flex items-center gap-1 mb-1">
                        <RotateCcw className="w-4 h-4" /> Rückgabe:
                      </span>
                      <p className="text-slate-600">{campaign.fees_conditions.return_policy}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
