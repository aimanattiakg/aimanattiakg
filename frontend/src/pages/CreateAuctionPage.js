import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { ArrowLeft, Calendar as CalendarIcon, Clock, ImagePlus } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export const CreateAuctionPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    image_url: '',
    end_date: null,
    end_time: '20:00',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Bitte melde dich an');
      navigate('/auth');
      return;
    }

    if (!form.end_date) {
      toast.error('Bitte wähle ein Enddatum');
      return;
    }

    setLoading(true);
    try {
      const [hours, minutes] = form.end_time.split(':');
      const endDate = new Date(form.end_date);
      endDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const response = await api.createAuction({
        title: form.title,
        description: form.description,
        image_url: form.image_url || undefined,
        end_date: endDate.toISOString(),
      });

      toast.success('Auktion erstellt!');
      navigate(`/auction/${response.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Fehler beim Erstellen');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-20 text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Anmeldung erforderlich</h2>
          <p className="text-slate-600 mb-6">Um eine Auktion zu erstellen, musst du angemeldet sein.</p>
          <Button onClick={() => navigate('/auth')} className="bg-blue-600 hover:bg-blue-700 rounded-full">
            Jetzt anmelden
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-2xl mx-auto px-6 py-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/auctions')}
          className="mb-6 text-slate-600 hover:text-slate-900"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück
        </Button>

        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Neue Auktion erstellen</CardTitle>
            <CardDescription>
              Stelle deinen Artikel ein und lass andere um ihn bieten
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Titel *</Label>
                <Input
                  id="title"
                  placeholder="z.B. iPhone 15 Pro 256GB"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className="h-12"
                  data-testid="title-input"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung *</Label>
                <Textarea
                  id="description"
                  placeholder="Beschreibe den Artikel detailliert..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  rows={4}
                  data-testid="description-input"
                />
              </div>

              {/* Image URL */}
              <div className="space-y-2">
                <Label htmlFor="image_url">Bild-URL (optional)</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <ImagePlus className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      id="image_url"
                      placeholder="https://..."
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      className="pl-10 h-12"
                      data-testid="image-url-input"
                    />
                  </div>
                </div>
                {form.image_url && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-slate-200">
                    <img 
                      src={form.image_url} 
                      alt="Vorschau" 
                      className="w-full h-48 object-cover"
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  </div>
                )}
              </div>

              {/* End Date */}
              <div className="space-y-2">
                <Label>Enddatum & Uhrzeit *</Label>
                <div className="flex gap-3">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex-1 h-12 justify-start text-left font-normal"
                        data-testid="date-picker-trigger"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {form.end_date ? (
                          format(form.end_date, 'PPP', { locale: de })
                        ) : (
                          <span className="text-slate-500">Datum wählen</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={form.end_date}
                        onSelect={(date) => setForm({ ...form, end_date: date })}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="time"
                      value={form.end_time}
                      onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                      className="w-32 h-12 pl-10"
                      data-testid="time-input"
                    />
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <h4 className="font-semibold text-blue-900 mb-2">So funktioniert's:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Teilnehmer kaufen Lose für je 1€</li>
                  <li>• Nach Ablauf ziehst du den Gewinner</li>
                  <li>• Der Gewinner erhält den Artikel für nur 1€!</li>
                </ul>
              </div>

              {/* Submit */}
              <Button 
                type="submit" 
                className="w-full h-14 bg-blue-600 hover:bg-blue-700 rounded-full text-lg font-semibold"
                disabled={loading}
                data-testid="create-auction-submit"
              >
                {loading ? 'Wird erstellt...' : 'Auktion erstellen'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
