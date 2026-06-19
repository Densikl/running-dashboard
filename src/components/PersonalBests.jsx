import { formatPace, formatDateFull } from '../utils'

function best(sessions, key, cmp) {
  return sessions.reduce((b, s) => {
    const val = s[key]
    if (val == null) return b
    if (!b || cmp(val, b[key])) return s
    return b
  }, null)
}

export default function PersonalBests({ sessions }) {
  if (sessions.length === 0) return null

  const longest = best(sessions, 'distance_km', (a, b) => a > b)
  const fastest = best(sessions, 'avg_pace_seconds_per_km', (a, b) => a < b)
  const lowestHR = best(sessions, 'avg_hr', (a, b) => a < b)

  return (
    <div className="personal-bests">
      <h3>Personal Bests</h3>
      <div className="pb-cards">
        {longest && (
          <div className="pb-card">
            <div className="pb-icon green">D</div>
            <div>
              <div className="pb-title">Longest Distance</div>
              <div className="pb-value">{longest.distance_km.toFixed(2)} km</div>
              <div className="pb-date">{formatDateFull(longest.date)}</div>
            </div>
          </div>
        )}
        {fastest && (
          <div className="pb-card">
            <div className="pb-icon yellow">P</div>
            <div>
              <div className="pb-title">Fastest Pace</div>
              <div className="pb-value">{formatPace(fastest.avg_pace_seconds_per_km)} /km</div>
              <div className="pb-date">{formatDateFull(fastest.date)}</div>
            </div>
          </div>
        )}
        {lowestHR && (
          <div className="pb-card">
            <div className="pb-icon red">HR</div>
            <div>
              <div className="pb-title">Lowest Avg HR</div>
              <div className="pb-value">{lowestHR.avg_hr} bpm</div>
              <div className="pb-date">{formatDateFull(lowestHR.date)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
