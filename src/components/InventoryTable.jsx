import { useEffect, useMemo, useRef, useState } from 'react'
import { fetchProducts, runBulkDiscount } from '../api'

const CATEGORY_OPTIONS = [
  'Electronics',
  'Fashion',
  'Home',
  'Beauty',
  'Sports',
]

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0)

function InventoryTable() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [page, setPage] = useState(1)
  const [limit] = useState(8)
  const [totalPages, setTotalPages] = useState(1)

  const [selectedCategories, setSelectedCategories] = useState([])
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(500)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [discountCategory, setDiscountCategory] = useState('Fashion')
  const [discountMessage, setDiscountMessage] = useState('')
  const [reloadTick, setReloadTick] = useState(0)
  const hasLoadedOnce = useRef(false)

  const canGoPrev = page > 1
  const canGoNext = page < totalPages

  const filters = useMemo(
    () => ({
      page,
      limit,
      categories: selectedCategories,
      minPrice,
      maxPrice,
      search: debouncedSearch,
      refreshKey: reloadTick,
    }),
    [page, limit, selectedCategories, minPrice, maxPrice, debouncedSearch, reloadTick],
  )

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1)
      setDebouncedSearch(search)
    }, 320)

    return () => clearTimeout(timeoutId)
  }, [search])

  useEffect(() => {
    let ignore = false

    const loadProducts = async () => {
        if (!hasLoadedOnce.current) {
        setLoading(true)
      }

      try {
        const payload = await fetchProducts(filters)
        if (!ignore) {
          setRows(payload.data || [])
          setTotalPages(payload.pagination?.totalPages || 1)
          setError('')
          hasLoadedOnce.current = true
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message)
          hasLoadedOnce.current = true
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadProducts()
    return () => {
      ignore = true
    }
  }, [filters])

  const toggleCategory = (category) => {
    setPage(1)
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    )
  }

  const applyDiscount = async () => {
    try {
      const result = await runBulkDiscount({ category: discountCategory, discountPercent: 10 })
      setDiscountMessage(
        `${result.modifiedCount} products updated. 10% discount applied to ${discountCategory}.`,
      )
      setReloadTick((current) => current + 1)
    } catch (err) {
      setDiscountMessage(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Inventory Data Table</h2>
        <p>Complex filtering, projection, pagination, and bulk updates from MongoDB.</p>
      </div>

      <div className="filters-grid">
        <div className="filter-card">
          <label htmlFor="search-input">Search name / SKU</label>
          <input
            id="search-input"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
            }}
            placeholder="Try: LT-1001"
          />
        </div>

        <div className="filter-card">
          <span>Categories ($in)</span>
          <div className="checkbox-list">
            {CATEGORY_OPTIONS.map((category) => (
              <label key={category} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggleCategory(category)}
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="filter-card">
          <label htmlFor="min-price">Min Price: ₹{minPrice}</label>
          <input
            id="min-price"
            type="range"
            min="0"
            max="200000"
            step="500"
            value={minPrice}
            onChange={(e) => {
              setPage(1)
              setMinPrice(Number(e.target.value))
            }}
          />
          <label htmlFor="max-price">Max Price: ₹{maxPrice}</label>
          <input
            id="max-price"
            type="range"
            min="0"
            max="200000"
            step="500"
            value={maxPrice}
            onChange={(e) => {
              setPage(1)
              setMaxPrice(Number(e.target.value))
            }}
          />
        </div>
      </div>

      <div className="bulk-row">
        <div>
          <label htmlFor="discount-category">Bulk Action Category</label>
          <select
            id="discount-category"
            value={discountCategory}
            onChange={(e) => setDiscountCategory(e.target.value)}
          >
            {CATEGORY_OPTIONS.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="primary" onClick={applyDiscount}>
          Apply 10% Discount (updateMany)
        </button>
      </div>
      {discountMessage && <p className="status-text">{discountMessage}</p>}

      {error && <p className="error-text">{error}</p>}

      <div className="table-wrap table-wrap-stable" aria-busy={loading}>
        {loading && rows.length > 0 ? <p className="table-refresh-indicator">Refreshing results...</p> : null}
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Attributes</th>
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan="6">Loading products...</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan="6">No products found for selected filters.</td>
              </tr>
            ) : (
              rows.map((product) => (
                <tr key={product._id || product.sku}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    {product.attributes
                      ? Object.entries(product.attributes)
                          .map(([key, value]) => `${key}: ${value}`)
                          .join(' | ')
                      : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-row">
        <button type="button" onClick={() => canGoPrev && setPage(page - 1)} disabled={!canGoPrev}>
          Prev Page
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button type="button" onClick={() => canGoNext && setPage(page + 1)} disabled={!canGoNext}>
          Next Page
        </button>
      </div>
    </section>
  )
}

export default InventoryTable
