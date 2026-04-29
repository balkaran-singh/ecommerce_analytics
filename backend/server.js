import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import connectDB from './config/db.js'
import { seedDefaultAdmin } from './config/seedAdmin.js'
import authRoutes from './routes/authRoutes.js'
import { requireAdminAuth } from './middleware/authMiddleware.js'
import analyticsRoutes from './routes/analyticsRoutes.js'
import productRoutes from './routes/productRoutes.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 5050
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

app.use(
  cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'ecommerce-analytics-backend' })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', requireAdminAuth, productRoutes)
app.use('/api/analytics', requireAdminAuth, analyticsRoutes)

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ message: 'Unexpected server error.' })
})

const startServer = async () => {
  try {
    await connectDB()
    await seedDefaultAdmin()

    app.listen(port, () => {
      console.log(`Backend server running on port ${port}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
