import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useCountdown } from '../hooks/useCountdown';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Ticket, Clock, Users, Search, Plus, Trophy } from 'lucide-react';
import { Navbar } from '../components/Navbar';

const AuctionCard = ({ auction }) => {
  const timeLeft = useCountdown(auction.end_date);
  const navigate = useNavigate();

  const getStatusBadge = () => {
    if (auction.status === 'winner_selected') {
      return <Badge className="bg-emerald-500 text-white">Gewinner: {auction.winner_name}</Badge>;
    }
    if (auction.status === 'ended' || timeLeft.isExpired) {
      return <Badge variant="secondary" className="bg-slate-200 text-slate-700">Beendet</Badge>;
    }
    return <Badge className="bg-blue-600 text-white">Aktiv</Badge>;
  };

  return (
    <Card 
      className="group overflow-hidden bg-white rounded-2xl border border-slate-200 hover:border-blue-200 hover:shadow-lg transition-all cursor-pointer"
      onClick={() => navigate(`/auction/${auction.id}`)}
      data-testid={`auction-card-${auction.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={auction.image_url || 'https://images.unsplash.com/photo-1760108232787-40ec40f9a706?crop=entropy&cs=srgb&fm=jpg&q=85'}
          alt={auction.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 left-4">
          {getStatusBadge()}
        </div>
        {auction.status === 'winner_selected' && (
          <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
            <Trophy className="w-16 h-16 text-emerald-500" />
          </div>
        )}
      </div>
      <CardContent className="p-5">
        <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-1">{auction.title}</h3>
        <p className="text-slate-500 text-sm mb-4 line-clamp-2">{auction.description}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-1">
              <Ticket className="w-4 h-4" />
              <span className="font-mono">{auction.total_tickets}</span>
            </div>
            {!timeLeft.isExpired && auction.status === 'active' && (
              <div className="flex items-center gap-1 text-blue-600">
                <Clock className="w-4 h-4" />
                <span className="font-mono">
                  {timeLeft.days > 0 ? `${timeLeft.days}T ` : ''}
                  {String(timeLeft.hours).padStart(2, '0')}:
                  {String(timeLeft.minutes).padStart(2, '0')}:
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="font-mono font-bold text-orange-500">1€</span>
            <span className="text-xs text-slate-500 block">pro Los</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const AuctionsPage = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAuctions();
  }, []);

  const fetchAuctions = async () => {
    try {
      const response = await api.getAuctions();
      setAuctions(response.data);
    } catch (error) {
      console.error('Failed to fetch auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAuctions = auctions.filter(auction => {
    const matchesSearch = auction.title.toLowerCase().includes(search.toLowerCase()) ||
                         auction.description.toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'active') return matchesSearch && auction.status === 'active';
    if (filter === 'ended') return matchesSearch && (auction.status === 'ended' || auction.status === 'winner_selected');
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Aktive Auktionen</h1>
            <p className="text-slate-600 mt-1">Finde deinen nächsten Gewinn</p>
          </div>
          <Link to="/create">
            <Button className="bg-blue-600 hover:bg-blue-700 rounded-full" data-testid="create-auction-button">
              <Plus className="w-4 h-4 mr-2" />
              Auktion erstellen
            </Button>
          </Link>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Auktionen durchsuchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 bg-white rounded-xl border-slate-200"
              data-testid="search-input"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'active', 'ended'].map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                onClick={() => setFilter(f)}
                className={`rounded-full ${filter === f ? 'bg-blue-600' : ''}`}
                data-testid={`filter-${f}`}
              >
                {f === 'all' ? 'Alle' : f === 'active' ? 'Aktiv' : 'Beendet'}
              </Button>
            ))}
          </div>
        </div>

        {/* Auctions Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filteredAuctions.length === 0 ? (
          <div className="text-center py-20">
            <Ticket className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Keine Auktionen gefunden</h3>
            <p className="text-slate-500 mb-6">Erstelle die erste Auktion!</p>
            <Link to="/create">
              <Button className="bg-orange-500 hover:bg-orange-600 rounded-full" data-testid="create-first-auction">
                <Plus className="w-4 h-4 mr-2" />
                Erste Auktion erstellen
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="auctions-grid">
            {filteredAuctions.map((auction) => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
