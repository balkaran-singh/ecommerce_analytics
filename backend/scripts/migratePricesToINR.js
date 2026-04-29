import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Product from '../models/Product.js'

dotenv.config()

const DEFAULT_USD_TO_INR_RATE = 83.25

const run = async () => {
  const envRate = Number(process.env.USD_TO_INR_RATE)
  const rate = Number.isFinite(envRate) && envRate > 0 ? envRate : DEFAULT_USD_TO_INR_RATE

  try {
    await connectDB()

    const products = await Product.find({}, { _id: 1, price: 1 }).lean()

    const operations = products.map((item) => ({
      updateOne: {
        filter: { _id: item._id },
        update: { $set: { price: Math.round(Number(item.price || 0) * rate) } },
      },
    }))

    if (operations.length === 0) {
      console.log('No products found to migrate.')
      return
    }

    await Product.bulkWrite(operations)

    console.log(`Converted ${operations.length} products to INR using rate ${rate}.`)
  } catch (error) {
    console.error('Price migration failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
  }
}

run()