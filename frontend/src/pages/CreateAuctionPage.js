import { useState, useRef } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { ArrowLeft, Calendar as CalendarIcon, Clock, Camera, Upload, X, Image, Package, Truck, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export const CreateAuctionPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageSource, setImageSource] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  
  const [form, setForm] = useState({
    title: '',
    description: '',
    image_url: '',
    end_date: null,
    end_time: '20:00',
  });

  // Product Details
  const [productDetails, setProductDetails] = useState({
    size: '',
    weight: '',
    condition: '',
    color: '',
    brand: '',
    additional_info: '',
  });

  // Shipping Info
  const [shippingInfo, setShippingInfo] = useState({
    pickup_available: false,
    pickup_address: '',
    shipping_available: false,
    shipping_cost: '',
    shipping_methods: '',
  });

  // Fees & Conditions
  const [feesConditions, setFeesConditions] = useState({
    includes_vat: false,
    vat_rate: '',
    payment_methods: [],
    return_policy: '',
    additional_conditions: '',
  });

  const paymentOptions = [
    { id: 'bar', label: 'Barzahlung' },
    { id: 'ueberweisung', label: 'Überweisung' },
    { id: 'paypal', label: 'PayPal' },
  ];

  const conditionOptions = [
    { value: 'neu', label: 'Neu (originalverpackt)' },
    { value: 'wie_neu', label: 'Wie neu' },
    { value: 'gut', label: 'Gut (leichte Gebrauchsspuren)' },
    { value: 'akzeptabel', label: 'Akzeptabel (sichtbare Gebrauchsspuren)' },
  ];

  const handleImageCapture = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Bild darf maximal 5MB groß sein');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setForm({ ...form, image_url: reader.result });
        setImageSource('camera');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Bild darf maximal 5MB groß sein');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setForm({ ...form, image_url: reader.result });
        setImageSource('upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (url) => {
    setForm({ ...form, image_url: url });
    if (url && url.startsWith('http')) {
      setImagePreview(url);
      setImageSource('url');
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setForm({ ...form, image_url: '' });
    setImageSource(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const togglePaymentMethod = (methodId) => {
    setFeesConditions(prev => ({
      ...prev,
      payment_methods: prev.payment_methods.includes(methodId)
        ? prev.payment_methods.filter(m => m !== methodId)
        : [...prev.payment_methods, methodId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Bitte melde dich an');
      navigate('/auth');
      return;
    }

    if (!form.image_url) {
      toast.error('Bitte füge ein Foto hinzu');
      return;
    }

    if (!form.end_date) {
      toast.error('Bitte wähle ein Enddatum');
      return;
    }

    if (!productDetails.condition) {
      toast.error('Bitte wähle den Zustand des Produkts');
      return;
    }

    if (!shippingInfo.pickup_available && !shippingInfo.shipping_available) {
      toast.error('Bitte wähle mindestens eine Übergabeoption (Abholung oder Versand)');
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
        image_url: form.image_url,
        end_date: endDate.toISOString(),
        product_details: {
          ...productDetails,
          additional_info: productDetails.additional_info || null,
        },
        shipping_info: {
          ...shippingInfo,
          shipping_cost: shippingInfo.shipping_cost ? parseFloat(shippingInfo.shipping_cost) : null,
        },
        fees_conditions: {
          ...feesConditions,
          vat_rate: feesConditions.vat_rate ? parseFloat(feesConditions.vat_rate) : null,
        },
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
      
      <main className="max-w-3xl mx-auto px-6 py-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/auctions')}
          className="mb-6 text-slate-600 hover:text-slate-900"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Zurück
        </Button>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info Card */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">Neue Auktion erstellen</CardTitle>
              <CardDescription>Grundinformationen zu deinem Artikel</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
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
                <Label htmlFor="description">Kurzbeschreibung *</Label>
                <Textarea
                  id="description"
                  placeholder="Kurze Beschreibung des Artikels..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  rows={3}
                  data-testid="description-input"
                />
              </div>

              {/* Image Section */}
              <div className="space-y-3">
                <Label>Produktfoto *</Label>
                {imagePreview ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-blue-200 bg-blue-50">
                    <img 
                      src={imagePreview} 
                      alt="Vorschau" 
                      className="w-full h-64 object-cover"
                      onError={() => {
                        if (imageSource === 'url') {
                          toast.error('Bild konnte nicht geladen werden');
                          removeImage();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-3 right-3 rounded-full"
                      onClick={removeImage}
                      data-testid="remove-image-button"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 bg-slate-50">
                    <div className="text-center space-y-4">
                      <div className="flex justify-center gap-4">
                        <div>
                          <input
                            ref={cameraInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleImageCapture}
                            className="hidden"
                            id="camera-input"
                          />
                          <label htmlFor="camera-input">
                            <div className="cursor-pointer flex flex-col items-center gap-2 p-4 rounded-xl bg-blue-100 hover:bg-blue-200 transition-colors">
                              <Camera className="w-8 h-8 text-blue-600" />
                              <span className="text-sm font-medium text-blue-700">Kamera</span>
                            </div>
                          </label>
                        </div>
                        <div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="hidden"
                            id="file-input"
                          />
                          <label htmlFor="file-input">
                            <div className="cursor-pointer flex flex-col items-center gap-2 p-4 rounded-xl bg-orange-100 hover:bg-orange-200 transition-colors">
                              <Upload className="w-8 h-8 text-orange-600" />
                              <span className="text-sm font-medium text-orange-700">Hochladen</span>
                            </div>
                          </label>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-200">
                        <p className="text-xs text-slate-400 mb-2">Oder Bild-URL:</p>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Image className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                              placeholder="https://..."
                              onChange={(e) => handleUrlChange(e.target.value)}
                              className="pl-10 h-10 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* End Date */}
              <div className="space-y-2">
                <Label>Enddatum & Uhrzeit *</Label>
                <div className="flex gap-3">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="outline" className="flex-1 h-12 justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {form.end_date ? format(form.end_date, 'PPP', { locale: de }) : <span className="text-slate-500">Datum wählen</span>}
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
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Product Details Card */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Produktdetails</CardTitle>
                  <CardDescription>Größe, Gewicht, Zustand usw.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Zustand *</Label>
                  <Select value={productDetails.condition} onValueChange={(v) => setProductDetails({...productDetails, condition: v})}>
                    <SelectTrigger className="h-12" data-testid="condition-select">
                      <SelectValue placeholder="Zustand wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Marke</Label>
                  <Input
                    placeholder="z.B. Apple, Samsung"
                    value={productDetails.brand}
                    onChange={(e) => setProductDetails({...productDetails, brand: e.target.value})}
                    className="h-12"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Größe</Label>
                  <Input
                    placeholder="z.B. 10x20cm"
                    value={productDetails.size}
                    onChange={(e) => setProductDetails({...productDetails, size: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gewicht</Label>
                  <Input
                    placeholder="z.B. 500g"
                    value={productDetails.weight}
                    onChange={(e) => setProductDetails({...productDetails, weight: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Farbe</Label>
                  <Input
                    placeholder="z.B. Schwarz"
                    value={productDetails.color}
                    onChange={(e) => setProductDetails({...productDetails, color: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Zusätzliche Informationen</Label>
                <Textarea
                  placeholder="Weitere Details zum Produkt..."
                  value={productDetails.additional_info}
                  onChange={(e) => setProductDetails({...productDetails, additional_info: e.target.value})}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Shipping Info Card */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Truck className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Abholung & Versand</CardTitle>
                  <CardDescription>Wie kann der Gewinner den Artikel erhalten?</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Pickup Option */}
              <div className="p-4 border rounded-xl space-y-3">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="pickup"
                    checked={shippingInfo.pickup_available}
                    onCheckedChange={(checked) => setShippingInfo({...shippingInfo, pickup_available: checked})}
                  />
                  <Label htmlFor="pickup" className="font-medium cursor-pointer">Selbstabholung möglich</Label>
                </div>
                {shippingInfo.pickup_available && (
                  <div className="pl-7">
                    <Label className="text-sm text-slate-500">Abholadresse / Ort</Label>
                    <Input
                      placeholder="z.B. Wien, 1010 oder nach Vereinbarung"
                      value={shippingInfo.pickup_address}
                      onChange={(e) => setShippingInfo({...shippingInfo, pickup_address: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>

              {/* Shipping Option */}
              <div className="p-4 border rounded-xl space-y-3">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="shipping"
                    checked={shippingInfo.shipping_available}
                    onCheckedChange={(checked) => setShippingInfo({...shippingInfo, shipping_available: checked})}
                  />
                  <Label htmlFor="shipping" className="font-medium cursor-pointer">Versand möglich</Label>
                </div>
                {shippingInfo.shipping_available && (
                  <div className="pl-7 grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm text-slate-500">Versandkosten (€)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="z.B. 5.00"
                        value={shippingInfo.shipping_cost}
                        onChange={(e) => setShippingInfo({...shippingInfo, shipping_cost: e.target.value})}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-slate-500">Versandart</Label>
                      <Input
                        placeholder="z.B. Österr. Post, DHL"
                        value={shippingInfo.shipping_methods}
                        onChange={(e) => setShippingInfo({...shippingInfo, shipping_methods: e.target.value})}
                        className="mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Fees & Conditions Card */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Gebühren & Bedingungen</CardTitle>
                  <CardDescription>MwSt., Zahlungsarten, Rückgabe</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* VAT */}
              <div className="p-4 border rounded-xl space-y-3">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vat"
                    checked={feesConditions.includes_vat}
                    onCheckedChange={(checked) => setFeesConditions({...feesConditions, includes_vat: checked})}
                  />
                  <Label htmlFor="vat" className="font-medium cursor-pointer">Mehrwertsteuer (MwSt.) enthalten</Label>
                </div>
                {feesConditions.includes_vat && (
                  <div className="pl-7">
                    <Label className="text-sm text-slate-500">MwSt.-Satz (%)</Label>
                    <Input
                      type="number"
                      placeholder="z.B. 20"
                      value={feesConditions.vat_rate}
                      onChange={(e) => setFeesConditions({...feesConditions, vat_rate: e.target.value})}
                      className="mt-1 w-32"
                    />
                  </div>
                )}
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <Label>Akzeptierte Zahlungsarten</Label>
                <div className="flex flex-wrap gap-3">
                  {paymentOptions.map(option => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={option.id}
                        checked={feesConditions.payment_methods.includes(option.id)}
                        onCheckedChange={() => togglePaymentMethod(option.id)}
                      />
                      <Label htmlFor={option.id} className="cursor-pointer">{option.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Return Policy */}
              <div className="space-y-2">
                <Label>Rückgabebedingungen</Label>
                <Textarea
                  placeholder="z.B. Keine Rückgabe möglich / 14 Tage Rückgaberecht"
                  value={feesConditions.return_policy}
                  onChange={(e) => setFeesConditions({...feesConditions, return_policy: e.target.value})}
                  rows={2}
                />
              </div>

              {/* Additional Conditions */}
              <div className="space-y-2">
                <Label>Weitere Bedingungen</Label>
                <Textarea
                  placeholder="Sonstige Hinweise für den Käufer..."
                  value={feesConditions.additional_conditions}
                  onChange={(e) => setFeesConditions({...feesConditions, additional_conditions: e.target.value})}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 mb-2">So funktioniert's:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Teilnehmer kaufen Lose für je 1€</li>
              <li>• Nach Ablauf ziehst du den Gewinner</li>
              <li>• Du verdienst 0,90€ pro verkauftem Los</li>
            </ul>
          </div>

          {/* Submit */}
          <Button 
            type="submit" 
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 rounded-full text-lg font-semibold"
            disabled={loading || !form.image_url}
            data-testid="create-auction-submit"
          >
            {loading ? 'Wird erstellt...' : 'Auktion erstellen'}
          </Button>
        </form>
      </main>
    </div>
  );
};
