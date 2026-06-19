import { useState, useEffect, useRef } from 'react'
import Summary from './components/Summary'
import Charts from './components/Charts'
import PersonalBests from './components/PersonalBests'
import SessionList from './components/SessionList'
import './App.css'

function mergeSessions(existing, incoming) {
  const merged = [...existing]
  for (const ns of incoming) {
    const exists = merged.some(s =>
      s.date === ns.date &&
      s.workout_time_seconds === ns.workout_time_seconds &&
      s.avg_hr === ns.avg_hr
    )
    if (!exists) {
      merged.push(ns)
    }
  }
  merged.sort((a, b) => a.date.localeCompare(b.date))
  return merged
}

function persistToFile(sessions) {
  fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sessions, null, 2),
  }).catch(() => {})
}

export default function App() {
  const [sessions, _setSessions] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [filter, setFilter] = useState('all')
  const [importOpen, setImportOpen] = useState(false)
  const [jsonText, setJsonText] = useState('')
  const fileRef = useRef(null)

  useEffect(() => {
    fetch('/api/sessions')
      .then(r => r.json())
      .then(data => {
        _setSessions(Array.isArray(data) ? data : [])
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
  }, [])

  const updateSessions = (updater) => {
    _setSessions(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      persistToFile(next)
      return next
    })
  }

  const importData = (raw) => {
    try {
      const data = JSON.parse(raw)
      const arr = Array.isArray(data) ? data : [data]
      updateSessions(prev => mergeSessions(prev, arr))
      setJsonText('')
      setImportOpen(false)
    } catch {
      alert('Invalid JSON')
    }
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => importData(ev.target.result)
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cardio-sessions.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDelete = (session) => {
    updateSessions(prev => prev.filter(s => !(
      s.date === session.date &&
      s.workout_time_seconds === session.workout_time_seconds &&
      s.avg_hr === session.avg_hr
    )))
  }

  const filtered = filter === 'all'
    ? sessions
    : sessions.filter(s => s.activity_type === filter)

  const walkCount = sessions.filter(s => s.activity_type === 'walk').length
  const runCount = sessions.filter(s => s.activity_type === 'run').length

  if (!loaded) return <div className="app"><p style={{ color: '#8e8e93', textAlign: 'center', marginTop: 80 }}>Loading...</p></div>

  return (
    <div className="app">
      <header className="header">
        <div className="header-top">
          <h1>Cardio Coach</h1>
          <div className="header-actions">
            <button onClick={() => setImportOpen(!importOpen)} className="btn btn-primary">
              Import
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleFile} hidden />
            {sessions.length > 0 && (
              <button onClick={handleExport} className="btn btn-secondary">Export</button>
            )}
          </div>
        </div>

        {importOpen && (
          <div className="import-panel">
            <div className="import-row">
              <button onClick={() => fileRef.current?.click()} className="btn btn-secondary">
                Choose File
              </button>
              <span className="import-or">or paste JSON below</span>
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder={'Paste JSON here — single session {...} or array [{...}, {...}]'}
              className="json-textarea"
            />
            <button
              onClick={() => importData(jsonText)}
              className="btn btn-primary"
              disabled={!jsonText.trim()}
            >
              Import JSON
            </button>
          </div>
        )}

        {sessions.length > 0 && (
          <div className="filter-bar">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({sessions.length})
            </button>
            {walkCount > 0 && (
              <button
                className={`filter-btn filter-walk ${filter === 'walk' ? 'active' : ''}`}
                onClick={() => setFilter('walk')}
              >
                Walk ({walkCount})
              </button>
            )}
            {runCount > 0 && (
              <button
                className={`filter-btn filter-run ${filter === 'run' ? 'active' : ''}`}
                onClick={() => setFilter('run')}
              >
                Run ({runCount})
              </button>
            )}
          </div>
        )}
      </header>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h2>No workouts yet</h2>
          <p>Import your workout data to get started.</p>
          <p className="empty-hint">
            Have Claude parse your Apple Watch screenshots into JSON, then import here.
          </p>
          {!importOpen && (
            <button onClick={() => setImportOpen(true)} className="btn btn-primary">
              Import Data
            </button>
          )}
        </div>
      ) : (
        <main className="dashboard">
          <Summary sessions={filtered} />
          <Charts sessions={filtered} />
          <PersonalBests sessions={filtered} />
          <SessionList sessions={filtered} onDelete={handleDelete} />
        </main>
      )}
    </div>
  )
}
