# Bike Obby – Backend (Login/Register mit MongoDB)

Login/Registrierung **nur mit Username + Passwort** (keine E-Mail), Passwörter
werden mit bcrypt gehasht in MongoDB gespeichert. Sessions laufen über JWT.

## 1. Installieren

```bash
npm install
```

## 2. `.env` konfigurieren

Die Datei `.env` ist schon angelegt. Passe mindestens `MONGODB_URI` und
`JWT_SECRET` an:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/bike-obby
JWT_SECRET=irgendein-langer-zufaelliger-string
```

Für MongoDB Atlas (Cloud, kostenlos): Verbindungsstring aus dem
Atlas-Dashboard kopieren, sieht dann so aus:
```
mongodb+srv://user:passwort@cluster0.xxxxx.mongodb.net/bike-obby
```

## 3. MongoDB starten (falls lokal)

```bash
mongod
```

## 4. Server starten

```bash
npm start
```

Öffne dann **http://localhost:3000/login.html**

## API-Endpunkte

| Methode | Pfad                  | Beschreibung                          | Auth nötig |
|---------|------------------------|----------------------------------------|:---------:|
| POST    | `/api/auth/register`   | `{ username, password }` → neuer User | ❌        |
| POST    | `/api/auth/login`      | `{ username, password }` → Token      | ❌        |
| GET     | `/api/auth/me`         | Eigenes Profil abrufen                | ✅        |
| PUT     | `/api/auth/spielstand` | Coins/Upgrades/Skin speichern         | ✅        |

Für geschützte Routen den Token mitschicken:
```
Authorization: Bearer <token>
```

## Datenbank-Schema (User)

```js
{
  username: String,      // eindeutig, 3-20 Zeichen
  passwordHash: String,  // bcrypt-Hash, NIE Klartext
  coins: Number,
  checkpoint: Number,
  upgrades: { speed, accel, jump },
  skin: Number
}
```

## Bike-Obby-Spiel anbinden

Im Spiel (`bike-obby.html`) kannst du nach dem Login den Token aus
`localStorage.getItem('bikeObbyToken')` lesen und beim Verlassen/Speichern per
`fetch('/api/auth/spielstand', { method:'PUT', headers:{Authorization:`Bearer ${token}`, 'Content-Type':'application/json'}, body: JSON.stringify({coins, checkpoint, upgrades, skin}) })`
den Fortschritt in MongoDB sichern. Sag Bescheid, wenn ich das direkt einbauen soll!
