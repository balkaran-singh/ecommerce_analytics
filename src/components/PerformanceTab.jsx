import { useState } from 'react'
import { fetchOutOfStockPerformance } from '../api'

function PerformanceTab() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [includeIndex, setIncludeIndex] = useState(true)

  const runPerformanceTest = async () => {
    setLoading(true)
    setError('')

    try {
      const payload = await fetchOutOfStockPerformance({ includeIndex })
      setResult(payload)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Query Performance Lab</h2>
        <p>Run the same out-of-stock query with your selected execution mode.</p>
      </div>

      <label className="checkbox-item" htmlFor="include-index-toggle">
        <input
          id="include-index-toggle"
          type="checkbox"
          checked={includeIndex}
          onChange={(event) => setIncludeIndex(event.target.checked)}
        />
        <span>Include index</span>
      </label>

      <button type="button" className="primary" onClick={runPerformanceTest} disabled={loading}>
        {loading ? 'Running explain(executionStats)...' : 'Run Out-of-Stock Query Test'}
      </button>

      {error && <p className="error-text">{error}</p>}

      {result && (
        <div className="performance-card">
          <h3>{result.includeIndex ? 'With Index' : 'Without Index'}</h3>
          <p>
            Query executed in <strong>{result.executionTimeMillis ?? 'N/A'} ms</strong> using{' '}
            <strong>{result.indexUsed || 'Unknown'}</strong>.
          </p>
          <p>
            Documents examined: <strong>{result.totalDocsExamined ?? 'N/A'}</strong>
          </p>
          <p>
            Keys examined: <strong>{result.totalKeysExamined ?? 'N/A'}</strong>
          </p>
          <p>{result.message}</p>
          <p className="status-text">This demonstrates optimized availability/performance behavior for inventory alerts.</p>
        </div>
      )}
    </section>
  )
}

export default PerformanceTab
