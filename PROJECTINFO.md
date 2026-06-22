# Control Panel — Projectdocumentatie

Aangemaakt: 2026-06-22
Auteur: hubert-spec + Claude Code

---

## Overzicht

Professioneel control panel voor automatische website-generatie. Volledig full-stack systeem met backend API, frontend dashboard, authenticatie en rolgebaseerde toegang.

## Tech Stack

| Laag | Technologie | Versie |
|---|---|---|
| Backend | FastAPI (Python) | 0.110+ |
| ORM | SQLAlchemy (async) | 2.0+ |
| Database | SQLite (dev) / PostgreSQL (prod) | - |
| Auth | JWT + bcrypt + RBAC | - |
| Frontend | React | 18.3 |
| Styling | Tailwind CSS | 3.4 |
| Build tool | Vite | 5.2 |
| State | Zustand | 4.5 |
| HTTP client | Axios | 1.7 |
| Icons | Lucide React | 0.378 |

---

## Projectstructuur

### Backend (45 bestanden)

```
backend/
├── app/
│   ├── main.py                 # FastAPI app + lifespan + CORS
│   ├── config.py               # YAML config loader + pydantic-settings
│   ├── database.py             # Async SQLAlchemy engine + session
│   ├── models/                 # 6 ORM models
│   │   ├── user.py             # User + UserRole enum (admin/developer/viewer)
│   │   ├── website.py          # Website + WebsiteStatus enum
│   │   ├── template.py         # Template model
│   │   ├── deployment.py       # Deployment + DNS/SSL/Deploy status enums
│   │   ├── api_key.py          # ApiKey (hashed + prefix)
│   │   └── log_entry.py        # LogEntry + LogLevel enum
│   ├── schemas/                # Pydantic request/response schemas
│   │   ├── user.py             # UserCreate, UserUpdate, UserResponse, UserLogin
│   │   ├── website.py          # WebsiteCreate, WebsiteResponse, WebsiteListResponse
│   │   ├── template.py         # TemplateCreate, TemplateUpdate, TemplateResponse
│   │   ├── deployment.py       # DeploymentCreate, DeploymentResponse
│   │   ├── api_key.py          # ApiKeyCreate, ApiKeyResponse, ApiKeyCreatedResponse
│   │   ├── log_entry.py        # LogEntryResponse
│   │   └── dashboard.py        # DashboardStats, QueueStatus
│   ├── services/               # Business logic laag
│   │   ├── auth.py             # Login, register, token refresh
│   │   ├── user.py             # User CRUD
│   │   ├── website.py          # Website CRUD + generate/regenerate
│   │   ├── template.py         # Template CRUD + activate/deactivate
│   │   ├── deployment.py       # Deployment CRUD + DNS check
│   │   ├── api_key.py          # Key generatie, revoke, validatie
│   │   └── queue.py            # In-memory SimpleQueue
│   ├── routes/                 # 8 routers, 22 API endpoints
│   │   ├── auth.py             # POST /auth/login, /auth/register
│   │   ├── dashboard.py        # GET /dashboard/stats
│   │   ├── websites.py         # CRUD + /generate, /regenerate
│   │   ├── templates.py        # CRUD + /activate, /deactivate
│   │   ├── deployments.py      # CRUD + /dns-check
│   │   ├── users.py            # CRUD (admin only)
│   │   ├── api_keys.py         # GET, POST, DELETE
│   │   └── logs.py             # GET met filters
│   ├── middleware/
│   │   └── auth.py             # JWT extractie + require_role() + RBAC
│   ├── utils/
│   │   ├── logger.py           # Rich-based colored logger
│   │   └── security.py         # bcrypt hashing, JWT tokens, API key generatie
│   └── extensions/
│       ├── __init__.py         # Auto-discovery loader
│       └── example_plugin.py   # /health endpoint plugin
├── config.yaml                 # App configuratie
└── requirements.txt            # Python dependencies
```

### Frontend (26 bestanden)

```
frontend/
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Routes + ProtectedRoute + PublicRoute
│   ├── index.css               # Tailwind + custom dark theme utilities
│   ├── api/
│   │   └── client.js           # Axios instance + JWT interceptor + alle API helpers
│   ├── store/
│   │   └── auth.js             # Zustand auth store (token, user, login, logout)
│   ├── components/
│   │   ├── Layout.jsx          # Sidebar + Header + Outlet
│   │   ├── Sidebar.jsx         # Navigatie met lucide-react icons
│   │   ├── Header.jsx          # Paginatitel + user info + logout
│   │   ├── StatusBadge.jsx     # Kleurgecodeerde status badges
│   │   ├── Modal.jsx           # Headless UI Dialog
│   │   ├── DataTable.jsx       # Herbruikbare tabel component
│   │   ├── StatsCard.jsx       # Dashboard statistiek kaart
│   │   └── EmptyState.jsx      # Lege staat placeholder
│   └── pages/
│       ├── Login.jsx           # Login formulier met validatie
│       ├── Dashboard.jsx       # 5 stat cards + systeem status + activiteit
│       ├── Websites.jsx        # CRUD tabel + genereer/regenereer
│       ├── Templates.jsx       # Card grid + activeer/deactiveer
│       ├── Deployments.jsx     # Tabel met DNS/SSL status
│       ├── Users.jsx           # Gebruikersbeheer (admin)
│       ├── ApiKeys.jsx         # Key beheer met scopes
│       └── Logs.jsx            # Gefilterde logs met paginatie
├── package.json
├── vite.config.js              # Vite + proxy /api -> localhost:8000
├── tailwind.config.js          # Dark mode + custom kleuren
├── postcss.config.js
└── index.html
```

---

## API Endpoints (22 totaal)

Alle endpoints onder `/api/v1/`

### Auth
| Methode | Endpoint | Beschrijving | Rol |
|---|---|---|---|
| POST | /auth/register | Account aanmaken | Publiek |
| POST | /auth/login | Inloggen → JWT token | Publiek |

### Dashboard
| Methode | Endpoint | Beschrijving | Rol |
|---|---|---|---|
| GET | /dashboard/stats | Statistieken + queue status | Alle rollen |

### Websites
| Methode | Endpoint | Beschrijving | Rol |
|---|---|---|---|
| GET | /websites | Lijst (gepagineerd) | Alle rollen |
| POST | /websites | Nieuwe website | developer+ |
| GET | /websites/{id} | Detail | Alle rollen |
| PUT | /websites/{id} | Bewerken | developer+ |
| DELETE | /websites/{id} | Verwijderen | admin |
| POST | /websites/{id}/generate | Generatie starten | developer+ |
| POST | /websites/{id}/regenerate | Opnieuw genereren | developer+ |

### Templates
| Methode | Endpoint | Beschrijving | Rol |
|---|---|---|---|
| GET | /templates | Lijst | Alle rollen |
| POST | /templates | Nieuw template | developer+ |
| GET | /templates/{id} | Detail | Alle rollen |
| PUT | /templates/{id} | Bewerken | developer+ |
| DELETE | /templates/{id} | Verwijderen | admin |
| POST | /templates/{id}/activate | Activeren | developer+ |
| POST | /templates/{id}/deactivate | Deactiveren | developer+ |

### Deployments, Users, API Keys, Logs
(Zie README.md voor volledige lijst)

---

## Rollen & Permissies (RBAC)

| Functie | admin | developer | viewer |
|---|---|---|---|
| Dashboard bekijken | Ja | Ja | Ja |
| Websites beheren | Volledig | CRUD + genereer | Alleen lezen |
| Templates beheren | Volledig | CRUD | Alleen lezen |
| Deployments | Volledig | Geen | Geen |
| Gebruikers | Volledig | Geen | Geen |
| API Keys | Alle keys | Eigen keys | Geen |
| Logs | Volledig | Eigen | Geen |

---

## Database Schema

6 tabellen: `users`, `websites`, `templates`, `deployments`, `api_keys`, `log_entries`

- Alle primary keys zijn UUIDs
- Timestamps: created_at, updated_at (UTC)
- Enums voor statussen (pending, active, failed, etc.)
- Foreign keys met CASCADE/SET NULL
- JSON kolommen voor config, metadata, scopes

---

## Configuratie

`backend/config.yaml`:
```yaml
app:
  name: "Control Panel"
  version: "1.0.0"
  debug: true
database:
  url: "sqlite+aiosqlite:///./controlpanel.db"  # SQLite voor dev
  # url: "postgresql+asyncpg://user:pass@localhost/db"  # PostgreSQL voor prod
auth:
  secret_key: "VERANDER-DIT-IN-PRODUCTIE"
  algorithm: "HS256"
  access_token_expire_minutes: 60
queue:
  max_concurrent: 5
extensions:
  dir: "./app/extensions"
```

---

## Opstarten

### Backend
```bash
cd control-panel/backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# Draait op http://localhost:8000
# API docs op http://localhost:8000/docs
```

### Frontend
```bash
cd control-panel/frontend
npm install
npm run dev
# Draait op http://localhost:3000
```

### Admin account aanmaken
1. Registreer via de login pagina of API
2. Upgrade naar admin:
```python
import sqlite3
conn = sqlite3.connect('backend/controlpanel.db')
conn.execute("UPDATE users SET role='admin' WHERE email='jouw@email.com'")
conn.commit()
```

---

## Extensie Systeem

Bestanden in `backend/app/extensions/` worden automatisch geladen. Elk bestand moet een `register(app)` functie hebben:

```python
from fastapi import FastAPI

def register(app: FastAPI):
    @app.get("/api/v1/mijn-endpoint")
    async def mijn_functie():
        return {"status": "werkt"}
```

---

## Test Resultaten (2026-06-22)

| Test | Resultaat |
|---|---|
| Backend import | OK |
| Server start | OK (SQLite, 6 tabellen) |
| User registratie | OK |
| User login (JWT) | OK |
| RBAC (viewer blocked) | OK |
| Template CRUD | OK |
| Website CRUD + generate | OK |
| API Key generatie | OK |
| Logs ophalen | OK |
| Health extension | OK |
| Frontend npm install | OK |
| Frontend vite build | OK (339KB JS, 26KB CSS, 0 errors) |
| Frontend served | OK |

---

## Bekende Aandachtspunten

- Database is SQLite voor development. Schakel over naar PostgreSQL voor productie.
- Queue is in-memory. Voeg Redis + ARQ toe voor productie.
- SSL provisioning is gesimuleerd. Integreer Let's Encrypt voor productie.
- Verander `secret_key` in config.yaml voor productie.
