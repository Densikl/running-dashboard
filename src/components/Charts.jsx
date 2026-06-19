import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell,
} from 'recharts'
import { formatPace, formatDate } from '../utils'

const WALK = '#30d158'
const RUN = '#0a84ff'

function ChartTooltip({ active, payload, formatter }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{d.payload.dateLabel}</p>
      <p className="tooltip-value" style={{ color: d.color || d.fill }}>
        {formatter(d.value, d.payload)}
      </p>
    </div>
  )
}

export default function Charts({ sessions }) {
  const data = sessions.map(s => ({
    ...s,
    dateLabel: formatDate(s.date),
  }))

  const hasMultipleTypes = new Set(sessions.map(s => s.activity_type)).size > 1

  return (
    <div className="charts">
      <div className="chart-card">
        <h3>Distance</h3>
        {hasMultipleTypes && (
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: WALK }} /> Walk
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: RUN }} /> Run
            </span>
          </div>
        )}
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} margin={{ top: 10, right: 5, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
            <XAxis dataKey="dateLabel" stroke="#8e8e93" tick={{ fontSize: 12 }} />
            <YAxis stroke="#8e8e93" unit=" km" tick={{ fontSize: 12 }} />
            <Tooltip content={
              <ChartTooltip formatter={(v, p) =>
                `${v.toFixed(2)} km (${p.activity_type})`
              } />
            } />
            <Bar dataKey="distance_km" radius={[4, 4, 0, 0]}>
              {data.map((s, i) => (
                <Cell key={i} fill={s.activity_type === 'walk' ? WALK : RUN} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Pace <span className="chart-subtitle">lower is faster</span></h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data} margin={{ top: 10, right: 5, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
            <XAxis dataKey="dateLabel" stroke="#8e8e93" tick={{ fontSize: 12 }} />
            <YAxis
              stroke="#8e8e93"
              reversed
              tickFormatter={formatPace}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={
              <ChartTooltip formatter={(v) => `${formatPace(v)} /km`} />
            } />
            <Line
              type="monotone"
              dataKey="avg_pace_seconds_per_km"
              stroke="#ffd60a"
              strokeWidth={2}
              dot={{ fill: '#ffd60a', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Heart Rate</h3>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data} margin={{ top: 10, right: 5, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
            <XAxis dataKey="dateLabel" stroke="#8e8e93" tick={{ fontSize: 12 }} />
            <YAxis stroke="#8e8e93" unit=" bpm" tick={{ fontSize: 12 }} />
            <Tooltip content={
              <ChartTooltip formatter={(v) => `${v} bpm`} />
            } />
            <Line
              type="monotone"
              dataKey="avg_hr"
              stroke="#ff453a"
              strokeWidth={2}
              dot={{ fill: '#ff453a', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
