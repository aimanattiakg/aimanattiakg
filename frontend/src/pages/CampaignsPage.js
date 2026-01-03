import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useCountdown } from '../hooks/useCountdown';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Progress } from '../components/ui/progress';
import { Users, Clock, Search, Plus, Gift, CheckCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';

const CampaignCard = ({ campaign }) => {
  const timeLeft = useCountdown(campaign.end_date);
  const navigate = useNavigate();
  const progress = Math.min((campaign.current_total / campaign.minimum_price) * 100, 100);
  const minimumReached = campaign.current_total >= campaign.minimum_price;

  const getStatusBadge = () => {
    if (campaign.status === 'completed') {
      return <Badge className="bg-emerald-500 text-white">Abgeschlossen</Badge>;
    }
    if (campaign.status === 'cancelled') {
      return <Badge variant="secondary" className="bg-red-100 text-red-700">Abgebrochen</Badge>;
    }
    if (campaign.status === 'minimum_reached' || minimumReached) {
      return <Badge className="bg-[#c9a962] text-white">Mindestpreis erreicht</Badge>;
    }
    if (campaign.status === 'ended' || timeLeft.isExpired) {
      return <Badge variant="secondary" className="bg-slate-200 text-slate-700">Beendet</Badge>;
    }
    return <Badge className="bg-[#1e2a3a] text-white">Aktiv</Badge>;
  };

  return (
    <Card 
      className="group overflow-hidden bg-white rounded-2xl border border-slate-200 hover:border-[#c9a962]/50 hover:shadow-lg transition-all cursor-pointer"
      onClick={() => navigate(`/campaign/${campaign.id}`)}
      data-testid={`campaign-card-${campaign.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={campaign.image_url || 'https://images.unsplash.com/photo-1760108232787-40ec40f9a706?crop=entropy&cs=srgb&fm=jpg&q=85'}
          alt={campaign.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 left-4">
          {getStatusBadge()}
        </div>
        {campaign.status === 'completed' && (
          <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
            <Gift className="w-16 h-16 text-emerald-500" />
          </div>
        )}
      </div>
      <CardContent className="p-5">
        <h3 className="font-bold text-lg text-[#1e2a3a] mb-2 line-clamp-1">{campaign.title}</h3>
        
        {/* Progress to Minimum Price */}
        <div className="mb-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-500">Mindestpreis</span>
            <span className="font-mono font-semibold text-[#1e2a3a]">{campaign.minimum_price.toFixed(2)} €</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs mt-1">
            <span className="text-slate-500">{campaign.current_total.toFixed(2)} € erreicht</span>
            <span className={minimumReached ? 'text-emerald-600 font-medium' : 'text-slate-500'}>
              {minimumReached ? '✓ Erreicht' : `${progress.toFixed(0)}%`}
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{campaign.total_participations}</span>
            </div>
            {!timeLeft.isExpired && campaign.status === 'active' && (
              <div className="flex items-center gap-1 text-[#1e2a3a]">
                <Clock className="w-4 h-4" />
                <span className="font-mono text-xs">
                  {timeLeft.days > 0 ? `${timeLeft.days}T ` : ''}
                  {String(timeLeft.hours).padStart(2, '0')}:
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="font-mono font-bold text-[#c9a962]">1,01 €</span>
            <span className="text-xs text-slate-500 block">pro Teilnahme</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const CampaignsPage = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await api.getCampaigns();
      setCampaigns(response.data);
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.title.toLowerCase().includes(search.toLowerCase()) ||
                         campaign.description.toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'active') return matchesSearch && campaign.status === 'active';
    if (filter === 'completed') return matchesSearch && campaign.status === 'completed';
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#1e2a3a]">Produktkampagnen</h1>
            <p className="text-slate-600 mt-1">Entdecke aktuelle Kampagnen mit Bonus-Chance</p>
          </div>
          <Link to="/create">
            <Button className="bg-[#1e2a3a] hover:bg-[#2a3a4e] rounded-full" data-testid="create-campaign-button">
              <Plus className="w-4 h-4 mr-2" />
              Kampagne erstellen
            </Button>
          </Link>
        </div>

        {/* Info Banner */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-8 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <p className="text-sm text-emerald-800">
            <strong>Garantiert:</strong> Bei jeder Teilnahme (1,01 €) erhältst du 1,00 € in Digital Credits. 
            Die Bonus-Gewinnerauswahl ist ein zusätzlicher Vorteil.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Kampagnen durchsuchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 bg-white rounded-xl border-slate-200"
              data-testid="search-input"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'active', 'completed'].map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                onClick={() => setFilter(f)}
                className={`rounded-full ${filter === f ? 'bg-[#1e2a3a]' : ''}`}
                data-testid={`filter-${f}`}
              >
                {f === 'all' ? 'Alle' : f === 'active' ? 'Aktiv' : 'Abgeschlossen'}
              </Button>
            ))}
          </div>
        </div>

        {/* Campaigns Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="text-center py-20">
            <Gift className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#1e2a3a] mb-2">Keine Kampagnen gefunden</h3>
            <p className="text-slate-500 mb-6">Erstelle die erste Kampagne!</p>
            <Link to="/create">
              <Button className="bg-[#c9a962] hover:bg-[#b8954f] rounded-full" data-testid="create-first-campaign">
                <Plus className="w-4 h-4 mr-2" />
                Erste Kampagne erstellen
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="campaigns-grid">
            {filteredCampaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
