import Product from '../models/Product.js'

const parseNumber = (value) => {
  if (value === undefined || value === null || value === '') return undefined
  const n = Number(value)
  return Number.isNaN(n) ? undefined : n
}

export const getProducts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100)
    const skip = (page - 1) * limit

    const categories = (req.query.categories || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)

    const minPrice = parseNumber(req.query.minPrice)
    const maxPrice = parseNumber(req.query.maxPrice)
    const search = (req.query.search || '').trim()

    const andConditions = []
    const orConditions = []

    if (categories.length > 0) {
      orConditions.push({ category: { $in: categories } })
    }

    if (search) {
      orConditions.push(
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      )
    }

    if (orConditions.length > 0) {
      andConditions.push({ $or: orConditions })
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter = {}
      if (minPrice !== undefined) priceFilter.$gte = minPrice
      if (maxPrice !== undefined) priceFilter.$lte = maxPrice
      andConditions.push({ price: priceFilter })
    }

    const query = andConditions.length > 0 ? { $and: andConditions } : {}

    const [products, total] = await Promise.all([
      Product.find(query)
        .select('name sku category price stock attributes createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ])

    res.status(200).json({
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products.', error: error.message })
  }
}

export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body)
    res.status(201).json(product)
  } catch (error) {
    res.status(400).json({ message: 'Failed to create product.', error: error.message })
  }
}

export const applyCategoryDiscount = async (req, res) => {
  try {
    const { category, discountPercent = 10 } = req.body

    if (!category) {
      return res.status(400).json({ message: 'Category is required.' })
    }

    const multiplier = Math.max(0, 1 - discountPercent / 100)

    const result = await Product.updateMany(
      { category },
      {
        $mul: { price: multiplier },
      },
    )

    return res.status(200).json({
      message: `Applied ${discountPercent}% discount to ${category}.`,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to apply discount.', error: error.message })
  }
}

export const addProductReview = async (req, res) => {
  try {
    const { id } = req.params
    const { user, rating, comment } = req.body

    if (!user || !rating || !comment) {
      return res.status(400).json({ message: 'user, rating, and comment are required.' })
    }

    const review = {
      user,
      rating,
      comment,
      date: new Date(),
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        $push: { reviews: review },
      },
      { new: true, runValidators: true },
    )

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    return res.status(200).json(updatedProduct)
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add review.', error: error.message })
  }
}
