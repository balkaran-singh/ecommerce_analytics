import { ADMIN_SESSION_TOKEN } from '../config/adminConfig.js'

export const requireAdminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || ''

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized. Please log in as admin.' })
  }

  const token = authHeader.slice(7).trim()
  if (token !== ADMIN_SESSION_TOKEN) {
    return res.status(401).json({ message: 'Invalid or expired admin session.' })
  }

  return next()
}