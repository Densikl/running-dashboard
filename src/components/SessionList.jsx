import { useState } from 'react'
import { formatPace, formatTime, formatDateFull } from '../utils'

export default function SessionList({ sessions, onDelete }) {
  const [expanded, setExpanded] = useState(null)

  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date))

  const toggle = (key) => setExpanded(prev => prev === key ? null : key)

  return (
    <div className="session-list-section">
      <h3>All Sessions ({sorted.length})</h3>
      <div className="sessions">
        {sorted.map(s => {
          const key = `${s.date}-${s.workout_time_seconds}-${s.avg_hr}`
          const open = expanded === key
          return (
            <div key={key} className="session-row">
              <div className="session-header" onClick={() => toggle(key)}>
                <div className="session-date">{formatDateFull(s.date)}</div>
                <span className={`activity-badge ${s.activity_type}`}>
                  {s.activity_type}
                </span>
                <div className="session-stats">
                  <span>{s.distance_km.toFixed(2)} km</span>
                  <span>{formatPace(s.avg_pace_seconds_per_km)} /km</span>
                  <span>{s.avg_hr ? `${s.avg_hr} bpm` : '--'}</span>
                  <span>{s.workout_time_display || formatTime(s.workout_time_seconds)}</span>
                </div>
                <span className={`expand-icon ${open ? 'open' : ''}`}>&#9660;</span>
              </div>
              {open && (
                <div className="session-details">
                  <div className="session-meta">
                    {s.active_kcal != null && <span>Active: {s.active_kcal} kcal</span>}
                    {s.total_kcal != null && <span>Total: {s.total_kcal} kcal</span>}
                    {s.elevation_gain_m != null && <span>Elevation: +{s.elevation_gain_m}m</span>}
                  </div>
                  {s.splits?.length > 0 && (
                    <table className="splits-table">
                      <thead>
                        <tr>
                          <th>Km</th>
                          <th>Time</th>
                          <th>Pace</th>
                          <th>HR</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.splits.map((sp, i) => (
                          <tr key={i}>
                            <td>{sp.km}</td>
                            <td>{sp.time_display}</td>
                            <td>{sp.pace_display}</td>
                            <td>{sp.hr || '--'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (confirm('Delete this session?')) {
                        onDelete(s)
                      }
                    }}
                  >
                    Delete Session
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
