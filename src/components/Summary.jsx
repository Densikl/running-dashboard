import { formatPace, formatTime } from '../utils'

export default function Summary({ sessions }) {
  const total = sessions.length
  const totalDist = sessions.reduce((s, x) => s + x.distance_km, 0)
  const totalTime = sessions.reduce((s, x) => s + x.workout_time_seconds, 0)
  const avgPace = totalDist > 0 ? Math.round(totalTime / totalDist) : 0
  const avgHR = total > 0
    ? Math.round(sessions.reduce((s, x) => s + (x.avg_hr || 0), 0) / total)
    : 0
  const totalKcal = sessions.reduce((s, x) => s + (x.active_kcal || 0), 0)

  return (
    <div className="summary">
      <div className="stat-card">
        <div className="stat-value">{total}</div>
        <div className="stat-label">Sessions</div>
      </div>
      <div className="stat-card">
        <div className="stat-value green">{totalDist.toFixed(1)}</div>
        <div className="stat-label">Total km</div>
      </div>
      <div className="stat-card">
        <div className="stat-value yellow">{formatPace(avgPace)}</div>
        <div className="stat-label">Avg Pace</div>
      </div>
      <div className="stat-card">
        <div className="stat-value red">{avgHR || '--'}</div>
        <div className="stat-label">Avg HR</div>
      </div>
      <div className="stat-card">
        <div className="stat-value cyan">{formatTime(totalTime)}</div>
        <div className="stat-label">Total Time</div>
      </div>
      <div className="stat-card">
        <div className="stat-value orange">{totalKcal.toLocaleString()}</div>
        <div className="stat-label">Active kcal</div>
      </div>
    </div>
  )
}
