import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchCategoryRatings, fetchInventoryValue, fetchLowStockAlerts } from '../api'

const PIE_COLORS = ['#0e7490', '#0f766e', '#dc2626', '#ea580c', '#16a34a', '#4f46e5']

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0)

function AnalyticsCharts() {
  const [ratingsData, setRatingsData] = useState([])
  const [inventoryData, setInventoryData] = useState([])
  const [lowStockData, setLowStockData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true)
      setError('')

      try {
        const [ratings, inventory, lowStock] = await Promise.all([
          fetchCategoryRatings(),
          fetchInventoryValue(),
          fetchLowStockAlerts(),
        ])

        setRatingsData(ratings)
        setInventoryData(inventory)
        setLowStockData(lowStock)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [])

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Analytics Dashboard</h2>
        <p>Server-side aggregation pipelines powering category insights and inventory valuation.</p>
      </div>

      {loading && <p className="status-text">Loading analytics...</p>}
      {error && <p className="error-text">{error}</p>}

      <div className="charts-grid">
        <article className="chart-card">
          <h3>Average Rating by Category</h3>
          <div className="chart-space">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={ratingsData}>
                <XAxis dataKey="category" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Bar dataKey="averageRating" fill="#0e7490" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Inventory Value by Category</h3>
          <div className="chart-space">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={inventoryData}
                  dataKey="totalInventoryValue"
                  nameKey="category"
                  outerRadius={100}
                  label
                >
                  {inventoryData.map((entry, index) => (
                    <Cell key={entry.category} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="table-card">
        <h3>Low Stock Alerts (stock &lt; 10)</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStockData.length === 0 ? (
                <tr>
                  <td colSpan="3">No low stock items reported.</td>
                </tr>
              ) : (
                lowStockData.map((item) => (
                  <tr key={item.sku}>
                    <td>{item.name}</td>
                    <td>{item.sku}</td>
                    <td>{item.stock}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default AnalyticsCharts
