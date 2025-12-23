import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

type HealthCheck = {
  id: string
  status: string | null
  updated_at: string | null
}

const App = () => {
  const [health, setHealth] = useState<HealthCheck | null>(null)
  const [statusInput, setStatusInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const fetchStatus = async () => {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('health_check')
      .select('id, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (fetchError) {
      setError(fetchError.message)
      setHealth(null)
      setLoading(false)
      return
    }

    if (data) {
      setHealth(data)
      setStatusInput(data.status ?? '')
    }
    setInfo('Supabase connected successfully')
    setLoading(false)
  }

  useEffect(() => {
    // Intentional mount-only fetch; handled via Supabase client
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStatus()
  }, [])

  const handleUpdate = async () => {
    if (!statusInput.trim()) {
      setError('Status is required')
      return
    }

    setUpdating(true)
    setError(null)
    const payload = { status: statusInput.trim(), updated_at: new Date().toISOString() }

    const query = health?.id
      ? supabase.from('health_check').update(payload).eq('id', health.id)
      : supabase.from('health_check').insert(payload)

    const { data, error: updateError } = await query.select().maybeSingle()

    if (updateError) {
      setError(updateError.message)
    } else if (data) {
      setHealth(data)
      setInfo('Status updated in database')
      await fetchStatus()
    }

    setUpdating(false)
  }

  return (
    <main className="container">
      <div className="panel">
        <p className="eyebrow">Health Check</p>
        <h1>Supabase Status Console</h1>
        <p className="muted">
          Read and write directly to the <code>health_check</code> table. Changes reflect immediately in the UI.
        </p>

        <section className="status">
          <div>
            <p className="label">Current status</p>
            <p className="value">{loading ? 'Loading...' : health?.status ?? '—'}</p>
          </div>
          <div>
            <p className="label">Last updated</p>
            <p className="value">
              {loading ? 'Loading...' : health?.updated_at ? new Date(health.updated_at).toLocaleString() : 'Not set'}
            </p>
          </div>
        </section>

        {info && <div className="banner success">{info}</div>}
        {error && <div className="banner error">{error}</div>}

        <div className="form">
          <label htmlFor="status">New status</label>
          <input
            id="status"
            type="text"
            placeholder="e.g. All systems go"
            value={statusInput}
            onChange={(e) => setStatusInput(e.target.value)}
            disabled={loading || updating}
          />
          <button onClick={handleUpdate} disabled={updating || loading}>
            {updating ? 'Updating...' : 'Update status in database'}
          </button>
        </div>
      </div>
    </main>
  )
}

export default App
