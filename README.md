# Real-Time Location Tracking — Web App

Vue 3 web app for the real-time driver tracking system. Two roles: **Dispatcher** monitors a driver's live GPS on a map and manages trips. **Driver** receives trip assignments instantly and broadcasts location every 10 seconds.

---

## Pages

| Route | Role | Description |
|-------|------|-------------|
| `/login` | Both | Email/password login |
| `/register` | Both | Register with role selection |
| `/dispatcher` | Dispatcher | Live map, trip status, cancel button |
| `/create-trip` | Dispatcher | Select driver + destination from Sapele landmarks |
| `/driver` | Driver | Map with destination, location sender, trip status |

---

## Setup

### Requirements
- Node.js 18+

### Steps

```bash
npm install
cp .env.example .env
# Edit .env — set REVERB keys to match the backend
npm run dev
```

App runs at `http://localhost:5173`

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Laravel API URL (default `http://localhost:8000/api`) |
| `VITE_REVERB_APP_KEY` | Must match `REVERB_APP_KEY` in backend `.env` |
| `VITE_REVERB_HOST` | Reverb host (default `127.0.0.1`) |
| `VITE_REVERB_PORT` | Reverb port (default `8080`) |

---

## WebSocket — Reverb vs Pusher

The app uses **Laravel Reverb** (self-hosted) by default. To switch back to Pusher cloud, uncomment the Pusher config block in `src/api/echo.js` and update the `.env` with Pusher keys.

---

## Maps

Uses **Leaflet.js + OpenStreetMap** — no Google Maps API key required.

---

## Tech Stack

- Vue 3 (Composition API)
- Vite
- Pinia (auth store)
- Vue Router (with navigation guards)
- Leaflet.js (maps)
- laravel-echo + pusher-js (WebSocket client)
- axios (HTTP)

---

## Design Decisions

- **Pinia** — lightweight state management, auth token persisted in `localStorage`
- **Navigation guards** — unauthenticated users redirected to login; role mismatch redirected to correct dashboard
- **Custom Vue modals** — no `confirm()` / `alert()` browser dialogs; all confirmations use animated Vue components
- **Reverb over Pusher** — self-hosted, no message limits, no third-party dependency
- **Static Sapele location list** — curated landmarks with coordinates, no external geocoding API needed
