# 1EuroWunder - Lotterie-Auktions-App

## Ursprüngliche Anforderung
Jeder, der etwas verkaufen möchte, soll seinen Artikel in der App veröffentlichen können. Die App verkauft die Ware nicht direkt, sondern organisiert eine Versteigerung. Jede Person, die teilnehmen möchte, zahlt 1 Euro und bekommt dafür eine Nummer. Man kann auch mehr zahlen – pro Euro erhält man eine zusätzliche Nummer. Die Person, deren Nummer gewinnt, bekommt den Artikel für 1 Euro. Alle anderen Teilnehmer verlieren ihre Teilnahmegebühr.

## Implementierte Features

### Backend (FastAPI + MongoDB)
- ✅ JWT-Authentifizierung (Login/Registrierung)
- ✅ Benutzer erhalten 10€ Startguthaben
- ✅ Auktionen erstellen mit Titel, Beschreibung, Bild, Enddatum
- ✅ Lose kaufen (1€ pro Los)
- ✅ Automatische Guthaben-Abzug beim Loskauf
- ✅ Gewinner-Ziehung (nur durch Ersteller möglich)
- ✅ Guthaben aufladen (Demo-Modus)

### Frontend (React + Tailwind + Shadcn/UI)
- ✅ Landing Page mit Hero-Sektion
- ✅ Auth-Seite (Login/Registrierung)
- ✅ Auktionen-Übersicht mit Suche & Filter
- ✅ Auktion-Detailseite mit Countdown
- ✅ Loskauf-Funktion
- ✅ Teilnehmer-Liste mit allen Losnummern
- ✅ Dashboard mit Statistiken
- ✅ Meine Auktionen & Meine Lose
- ✅ Guthaben-Aufladung

## API-Endpunkte
- `POST /api/auth/register` - Registrierung
- `POST /api/auth/login` - Anmeldung
- `GET /api/auth/me` - Benutzer-Profil
- `POST /api/balance/topup` - Guthaben aufladen
- `GET /api/auctions` - Alle Auktionen
- `POST /api/auctions` - Auktion erstellen
- `GET /api/auctions/{id}` - Auktion-Details
- `GET /api/auctions/{id}/tickets` - Alle Lose einer Auktion
- `POST /api/auctions/{id}/draw-winner` - Gewinner ziehen
- `POST /api/tickets/purchase` - Lose kaufen
- `GET /api/tickets/my` - Meine Lose

## Nächste Schritte
1. **Echte Zahlungsintegration** (Stripe/PayPal) statt Demo-Modus
2. **E-Mail-Benachrichtigungen** bei Gewinn
3. **Bilder-Upload** statt URL-Eingabe
4. **Automatische Gewinner-Ziehung** zum Enddatum
5. **Admin-Dashboard** für Moderation
