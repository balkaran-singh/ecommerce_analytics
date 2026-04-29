import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Product from '../models/Product.js'
import { seedDefaultAdmin } from '../config/seedAdmin.js'
import { generateProducts } from './lib/productDataset.js'

dotenv.config()

const hasResetFlag = process.argv.includes('--reset')

const readCount = () => {
  const countArg = Number(process.argv[2])
  return Number.isFinite(countArg) && countArg > 0 ? Math.floor(countArg) : 120
}

const run = async () => {
  const count = readCount()

  try {
    await connectDB()
    await seedDefaultAdmin()

    const currentCount = await Product.countDocuments({})

    if (currentCount > 0 && !hasResetFlag) {
      console.log(`Dataset already exists with ${currentCount} products. Skipping reseed.`)
      console.log('Use: npm run dataset:init -- --reset 120 to rebuild from scratch.')
      return
    }

    if (hasResetFlag) {
      await Product.deleteMany({})
    }

    const data = generateProducts(count)
    await Product.insertMany(data)

    console.log(`Dataset initialized with ${data.length} products.`)
  } catch (error) {
    console.error('Dataset initialization failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
  }
}

run()