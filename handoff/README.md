# Team Calendar — integrazione Google Calendar

Cartella di handoff autocontenuta. Contiene:

- il **design originale** (`design/Team_Calendar.html`) come riferimento intoccato;
- un **backend Node + Express** che espone le API del calendario e gestisce l'OAuth2 di Google;
- un **frontend adattato** (`public/index.html`) che chiama il backend invece di usare lo stato in-memory;
- una **modalità demo** (in-memory, senza Google) per far partire subito un **prototipo navigabile**.

## Prototipo navigabile (0 minuti di setup)

```bash
cd handoff
npm install
cp .env.example .env          # lascia DEMO_MODE=true
npm start
```

Apri `http://localhost:3000`. Vedi il calendario Crosslane popolato con i task del design, e un banner "Prototipo navigabile (demo mode)". Puoi:

- cliccare su una cella per creare un task (QuickAdd);
- selezionare un task per modificarlo (Inspector: titolo, colore, date, done);
- eliminarlo;
- cliccare **Reset** nel banner per ripristinare i seed data.

In demo mode **niente viene sincronizzato con Google Calendar** — è tutto in memoria e si azzera al riavvio del server. Perfetto per far vedere il flusso a uno stakeholder.

## Modalità Google Calendar (bidirezionale)

### 1. Configura Google Cloud

1. Vai su <https://console.cloud.google.com> → crea un progetto (es. "Team Calendar").
2. **APIs & Services → Library** → cerca **Google Calendar API** → Enable.
3. **APIs & Services → OAuth consent screen** → tipo **External** → salva i campi obbligatori → stato **Testing** → aggiungi l'email dello studio come **Test user**.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized redirect URIs: `http://localhost:3000/auth/google/callback` (aggiungi anche l'URL di produzione quando deployi)
5. Copia **Client ID** e **Client secret**.

### 2. Configura l'app

Nel file `.env` metti:

```
DEMO_MODE=false
GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxxxxxxxxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
GOOGLE_CALENDAR_ID=primary
SESSION_SECRET=una-stringa-lunga-random
```

### 3. Avvia e connetti

```bash
npm start
```

Apri `http://localhost:3000` → banner "Google Calendar non connesso" → click **Connetti** → consent Google → redirect all'app. Da qui ogni create/update/delete in UI viaggia verso Google Calendar in tempo reale.

Il refresh token viene salvato in `tokens.json` nella root di `handoff/` (fuori da git). Per scollegare:

```bash
curl -X POST http://localhost:3000/auth/logout
```

## Struttura progetto

```
handoff/
├── design/
│   └── Team_Calendar.html        # design originale (non modificato)
├── public/
│   ├── index.html                # design adattato (consuma le API)
│   └── gcal-client.js            # wrapper fetch, espone window.gcalClient
├── server/
│   ├── index.js                  # Express entry, static + routes
│   ├── auth/
│   │   ├── oauthClient.js        # factory OAuth2Client (googleapis)
│   │   ├── tokenStore.js         # read/write tokens.json (single-user)
│   │   └── routes.js             # /auth/google, /callback, /status, /logout
│   └── api/
│       ├── calendar.js           # wrapper su calendar.events.*
│       ├── mapper.js             # task <-> Google Calendar event
│       ├── demoStore.js          # store in-memory per DEMO_MODE
│       └── routes.js             # /api/events GET/POST/PATCH/DELETE
├── package.json
├── .env.example
└── .gitignore
```

## API esposte

Tutte sotto `/api`, JSON:

| Metodo | Path                        | Descrizione                                           |
|--------|-----------------------------|-------------------------------------------------------|
| GET    | `/api/events?from=&to=`     | lista task nell'intervallo (`YYYY-MM-DD`)             |
| POST   | `/api/events`               | crea task (body = `{ title, start, end, personId, color, done }`) |
| PATCH  | `/api/events/:id`           | aggiorna i campi passati nel body                     |
| DELETE | `/api/events/:id`           | elimina                                               |
| POST   | `/api/demo/reset`           | ripristina i seed (solo in DEMO_MODE)                 |

Auth:

| Metodo | Path                        | Descrizione                                           |
|--------|-----------------------------|-------------------------------------------------------|
| GET    | `/auth/status`              | `{ connected: bool, demo: bool }`                     |
| GET    | `/auth/google`              | redirect al consent Google                            |
| GET    | `/auth/google/callback`     | callback OAuth, salva il refresh token                |
| POST   | `/auth/logout`              | cancella `tokens.json`                                |

## Modello dati

Un task del frontend mappa 1:1 a un evento Google Calendar all-day:

```js
{
  id: "abc123",           // event.id su GCal
  personId: "gf",         // event.extendedProperties.private.personId
  title: "Q2 Brand",      // event.summary
  start: "2026-04-20",    // event.start.date
  end:   "2026-04-22",    // event.end.date - 1 giorno (GCal end è esclusivo)
  color: "violet",        // event.colorId (mapping in server/api/mapper.js)
  done:  false,           // event.extendedProperties.private.done
}
```

## Come estendere

- **Aggiungere orari agli eventi**: in `server/api/mapper.js` sostituire `start.date` / `end.date` con `start.dateTime` / `end.dateTime`; aggiornare il form QuickAdd in `public/index.html` per far inserire l'ora.
- **Un calendario per operatore**: al primo avvio chiamare `calendar.calendarList.list()`, creare i calendari mancanti (uno per ogni `PEOPLE[i]`), salvare la mappa `personId → calendarId` e usarla in `server/api/calendar.js`.
- **Sync incrementale**: usare `syncToken` (persistito) al posto di `timeMin/timeMax` per `calendar.events.list`.
- **Multi-utente**: sostituire `tokens.json` con DB (una riga per utente) e middleware di sessione.
- **Deploy**: qualsiasi host Node (Fly, Railway, Render, un VPS). Aggiungere l'URL di produzione ai redirect URI in GCP.

## Troubleshooting

- **"redirect_uri_mismatch"**: l'URL in `.env` deve essere identico a quello salvato in GCP (inclusi schema e porta).
- **Il consent screen dice "App bloccata"**: sei in Testing, aggiungi l'email come Test user in GCP.
- **"invalid_grant" dopo un po'**: il refresh token è stato revocato. Elimina `tokens.json` e riconnetti.
- **Non vedo eventi**: controlla che siano nell'intervallo `-15..+45` giorni da oggi (vedi `range` in `public/index.html` riga ~797). Per vederne di più, estendi il range.
