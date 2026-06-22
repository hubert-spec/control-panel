# Control Panel

Professioneel control panel voor automatische website-generatie. Beheer templates, deployments, gebruikers, API-keys en meer vanuit een centrale interface.

## Tech Stack

| Laag | Technologie |
|---|---|
| Backend | FastAPI + SQLAlchemy (async) + PostgreSQL |
| Frontend | React 18 + Tailwind CSS + Vite |
| Auth | JWT + Role Based Access Control (RBAC) |
| State | Zustand |
| API | REST (22 endpoints) |

## Projectstructuur

```
control-panel/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entry point
│   │   ├── config.py          # YAML config loader
│   │   ├── database.py        # Async SQLAlchemy engine
│   │   ├── models/            # SQLAlchemy ORM models
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   ├── services/          # Business logic
│   │   ├── routes/            # API endpoints
│   │   ├── middleware/        # Auth + RBAC
│   │   ├── utils/             # Logger, security helpers
│   │   └── extensions/        # Plugin systeem
│   ├── config.yaml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/             # 8 pagina's (Dashboard, Websites, etc.)
│   │   ├── components/        # Herbruikbare UI componenten
│   │   ├── api/               # Axios API client
│   │   └── store/             # Zustand auth store
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Installatie

### Vereisten

- Python 3.12+
- Node.js 18+
- PostgreSQL 15+

### Backend

```bash
cd backend

# Installeer dependencies
pip install -r requirements.txt

# Pas database URL aan in config.yaml indien nodig
# Standaard: postgresql+asyncpg://postgres:postgres@localhost:5432/controlpanel

# Maak de database aan
createdb controlpanel

# Start de server
uvicorn app.main:app --reload
```

De API draait op http://localhost:8000. Docs op http://localhost:8000/docs.

### Frontend

```bash
cd frontend

# Installeer dependencies
npm install

# Start dev server
npm run dev
```

De frontend draait op http://localhost:5173 en proxied `/api` naar de backend.

## Functies

### Dashboard
- Statistieken: aantal websites, queue status, errors, actieve gebruikers
- Systeemstatus indicator
- Recente activiteit

### Website Generator
- Websites aanmaken met naam, domein en template
- Status tracking: pending → generating → deployed / failed
- Logs per website bekijken
- Opnieuw genereren

### Template Manager
- Templates beheren met metadata
- Activeren / deactiveren
- Versie-informatie

### Deployment Manager
- Domeinen koppelen aan websites
- DNS status controleren
- SSL status monitoring
- Deployment logs

### Gebruikersbeheer (admin)
- Drie rollen: admin, developer, viewer
- Gebruikers toevoegen en verwijderen
- Rolgebaseerde toegangscontrole

### API Key Manager
- Keys genereren met scopes
- Keys intrekken
- Laatste gebruik bijhouden

### Logging
- Filterable logs (level, bron, website)
- Kleurgecodeerde log-levels
- Paginatie

## Rollen & Permissies

| Functie | Admin | Developer | Viewer |
|---|---|---|---|
| Dashboard | Volledig | Volledig | Alleen lezen |
| Websites | Volledig | Volledig | Alleen lezen |
| Templates | Volledig | Volledig | Alleen lezen |
| Deployments | Volledig | — | — |
| Gebruikers | Volledig | — | — |
| API Keys | Alle keys | Eigen keys | — |
| Logs | Volledig | Eigen logs | — |

## Configuratie

Bewerk `backend/config.yaml`:

```yaml
app:
  name: "Control Panel"
  debug: true

database:
  url: "postgresql+asyncpg://postgres:postgres@localhost:5432/controlpanel"

auth:
  secret_key: "VERANDER-DIT-IN-PRODUCTIE"
  access_token_expire_minutes: 60

queue:
  max_concurrent: 5
```

## Extensies

Maak een nieuw bestand in `backend/app/extensions/`:

```python
from fastapi import FastAPI

def register(app: FastAPI):
    @app.get("/api/mijn-extensie")
    async def mijn_endpoint():
        return {"status": "werkt"}
```

Extensies worden automatisch geladen bij het opstarten.

## API Endpoints

| Methode | Endpoint | Beschrijving |
|---|---|---|
| POST | `/api/auth/login` | Inloggen |
| POST | `/api/auth/register` | Registreren |
| GET | `/api/dashboard/stats` | Dashboard statistieken |
| GET/POST | `/api/websites` | Websites lijst / aanmaken |
| POST | `/api/websites/{id}/generate` | Website genereren |
| POST | `/api/websites/{id}/regenerate` | Opnieuw genereren |
| GET/POST | `/api/templates` | Templates lijst / aanmaken |
| POST | `/api/templates/{id}/activate` | Template activeren |
| GET/POST | `/api/deployments` | Deployments lijst / aanmaken |
| GET | `/api/deployments/{id}/dns-check` | DNS status controleren |
| GET/POST/DELETE | `/api/users` | Gebruikersbeheer (admin) |
| GET/POST/DELETE | `/api/api-keys` | API key beheer |
| GET | `/api/logs` | Logs met filters |
