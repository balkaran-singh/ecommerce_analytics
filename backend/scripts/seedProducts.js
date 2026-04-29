import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Product from '../models/Product.js'
import connectDB from '../config/db.js'
import { generateProducts } from './lib/productDataset.js'

dotenv.config()

const run = async () => {
  const countArg = Number(process.argv[2])
  const count = Number.isFinite(countArg) && countArg > 0 ? Math.floor(countArg) : 120

  try {
    await connectDB()

    const data = generateProducts(count)
    await Product.deleteMany({})
    await Product.insertMany(data)

    console.log(`Seeded ${data.length} products into MongoDB.`)
  } catch (error) {
    console.error('Product seed failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
  }
}

run()