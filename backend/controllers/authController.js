import bcrypt from 'bcrypt'
import Admin from '../models/Admin.js'
import { ADMIN_SESSION_TOKEN } from '../config/adminConfig.js'

export const loginAdmin = async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  const normalizedEmail = String(email).trim().toLowerCase()
  const admin = await Admin.findOne({ email: normalizedEmail }).lean()
  const isPasswordMatch = admin
    ? await bcrypt.compare(String(password), admin.passwordHash)
    : false

  if (!admin || !isPasswordMatch) {
    return res.status(401).json({ message: 'Invalid admin credentials.' })
  }

  return res.status(200).json({
    message: 'Login successful.',
    token: ADMIN_SESSION_TOKEN,
    admin: { email: admin.email },
  })
}

export const getAdminSessionToken = () => ADMIN_SESSION_TOKEN