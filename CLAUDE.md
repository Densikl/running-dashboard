# Cardio Coach

Personal cardio dashboard that visualizes workout data parsed from Apple Watch screenshots.

## How to run

```
docker compose up        # first run builds the image (~45s)
docker compose up -d     # detached mode
docker compose down      # stop
```

App runs at http://localhost:5173. Source files hot-reload via volume mounts.

Rebuild required after changing `package.json`, `Dockerfile`, or `vite.config.js`:
```
docker compose up --build -d
```

## Architecture

React + Vite + Recharts, served from Docker (Node 22 Alpine).

- `data/sessions.json` — single source of truth for all workout data, persisted to disk
- `vite.config.js` — includes a custom Vite plugin (`sessionsApi`) that serves `GET/POST /api/sessions` for reading/writing the JSON file
- `src/App.jsx` — state management, import/export, data merging
- `src/components/` — Summary, Charts, PersonalBests, SessionList

No localStorage. No database. Just a JSON file.

## Data flow

1. App fetches `GET /api/sessions` on mount (reads `data/sessions.json`)
2. User imports new sessions (paste JSON or upload file)
3. `mergeSessions` deduplicates and merges into state
4. `persistToFile` POSTs the full array back to `data/sessions.json`

Every mutation (import, delete) writes the entire array to the file.

## Session schema

```json
{
  "date": "2026-06-13",
  "activity_type": "walk",
  "workout_time_seconds": 2350,
  "workout_time_display": "0:39:10",
  "distance_km": 3.12,
  "active_kcal": 136,
  "total_kcal": 184,
  "elevation_gain_m": 22,
  "avg_pace_display": "12'33\"",
  "avg_pace_seconds_per_km": 753,
  "avg_hr": 107,
  "splits": [
    { "km": 1, "pace_display": "13'14\"", "pace_seconds_per_km": 794, "hr": 107 }
  ]
}
```

## Deduplication

Sessions are uniquely identified by the composite key: `date` + `workout_time_seconds` + `avg_hr`. This allows multiple sessions per day (e.g. morning walk + evening run) while preventing duplicates when re-importing the same screenshot. Existing sessions are never overwritten — delete first, then re-import to correct data.

## Tech stack

- React 18, Vite 6, Recharts 2
- Docker with volume mounts for `src/`, `index.html`, `data/`
- Dark theme (Apple Watch aesthetic)
- Walk = green (#30d158), Run = blue (#0a84ff)
