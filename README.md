# Cardio Coach

Dashboard for tracking walking and running workouts. Parses Apple Watch data (via Claude) into JSON, then visualizes trends, personal bests, and per-session splits.

## Quick start

```bash
docker compose up
```

Open http://localhost:5173

## How it works

1. Upload Apple Watch workout screenshots to Claude
2. Claude parses them into JSON (see schema below)
3. Paste the JSON into the dashboard or save it to `data/sessions.json`
4. Dashboard renders charts, stats, and personal bests

## Session JSON schema

Single session:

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
    {
      "km": 1,
      "pace_display": "13'14\"",
      "pace_seconds_per_km": 794,
      "hr": 107
    },
    {
      "km": 2,
      "pace_display": "12'09\"",
      "pace_seconds_per_km": 729,
      "hr": 107
    }
  ]
}
```

Import accepts a single object or an array of objects.

### Field reference

| Field | Type | Description |
|---|---|---|
| `date` | string | `YYYY-MM-DD` |
| `activity_type` | string | `"walk"` or `"run"` |
| `workout_time_seconds` | number | Active workout duration in seconds |
| `workout_time_display` | string | Human-readable duration (`H:MM:SS`) |
| `distance_km` | number | Total distance in kilometers |
| `active_kcal` | number | Active calories burned |
| `total_kcal` | number | Total calories (active + resting) |
| `elevation_gain_m` | number | Elevation gain in meters |
| `avg_pace_display` | string | Average pace as `MM'SS"` per km |
| `avg_pace_seconds_per_km` | number | Average pace in seconds per km |
| `avg_hr` | number | Average heart rate in bpm |
| `splits` | array | Per-kilometer split data |
| `splits[].km` | number | Kilometer mark (last split can be partial, e.g. `3.12`) |
| `splits[].pace_display` | string | Split pace as `MM'SS"` |
| `splits[].pace_seconds_per_km` | number | Split pace in seconds per km |
| `splits[].hr` | number | Average heart rate for the split |

## Data storage

All workout data lives in `data/sessions.json`. The app reads it on startup and writes back on every change. No database, no localStorage.

Sessions are deduplicated by `date` + `workout_time_seconds` + `avg_hr`, so re-importing the same workout is safe.

## Docker commands

```bash
docker compose up          # start (builds on first run)
docker compose up -d       # start in background
docker compose down        # stop
docker compose up --build  # rebuild after changing dependencies
```
