const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api'
const ADMIN_TOKEN_KEY = 'adminAuthToken'

const parseJson = async (response) => {
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload?.message || 'Request failed.'
    throw new Error(message)
  }

  return payload
}

export const fetchProducts = async ({
  page = 1,
  limit = 8,
  categories = [],
  minPrice,
  maxPrice,
  search = '',
}) => {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))

  if (categories.length > 0) {
    params.set('categories', categories.join(','))
  }

  if (typeof minPrice === 'number') {
    params.set('minPrice', String(minPrice))
  }

  if (typeof maxPrice === 'number') {
    params.set('maxPrice', String(maxPrice))
  }

  if (search.trim()) {
    params.set('search', search.trim())
  }

  const response = await fetch(`${API_BASE}/products?${params.toString()}`, {
    headers: getAuthHeaders(),
  })
  return parseJson(response)
}

export const runBulkDiscount = async ({ category, discountPercent = 10 }) => {
  const response = await fetch(`${API_BASE}/products/discount`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ category, discountPercent }),
  })

  return parseJson(response)
}

export const fetchCategoryRatings = async () => {
  const response = await fetch(`${API_BASE}/analytics/category-ratings`, {
    headers: getAuthHeaders(),
  })
  return parseJson(response)
}

export const fetchInventoryValue = async () => {
  const response = await fetch(`${API_BASE}/analytics/inventory-value`, {
    headers: getAuthHeaders(),
  })
  return parseJson(response)
}

export const fetchLowStockAlerts = async () => {
  const response = await fetch(`${API_BASE}/analytics/low-stock-alerts`, {
    headers: getAuthHeaders(),
  })
  return parseJson(response)
}

export const fetchOutOfStockPerformance = async ({ includeIndex = true } = {}) => {
  const params = new URLSearchParams({ includeIndex: String(includeIndex) })
  const response = await fetch(`${API_BASE}/analytics/out-of-stock-performance?${params.toString()}`, {
    headers: getAuthHeaders(),
  })
  return parseJson(response)
}

const getAuthHeaders = () => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export const loginAdmin = async ({ email, password }) => {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const payload = await parseJson(response)
  if (payload?.token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, payload.token)
  }
  return payload
}

export const logoutAdmin = () => {
  localStorage.removeItem(ADMIN_TOKEN_KEY)
}

export const hasAdminSession = () => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY))
