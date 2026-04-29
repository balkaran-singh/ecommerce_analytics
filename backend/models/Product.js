import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    user: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false },
)

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    attributes: {
      type: Map,
      of: String,
      default: {},
    },
    reviews: {
      type: [reviewSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
)

productSchema.index({ sku: 1 }, { unique: true, name: 'sku_unique_idx' })
productSchema.index({ category: 1 }, { name: 'category_idx' })
productSchema.index({ category: 1, price: -1 }, { name: 'category_price_desc_idx' })
productSchema.index(
  { stock: 1 },
  {
    partialFilterExpression: { stock: 0 },
    name: 'out_of_stock_partial_idx',
  },
)

const Product = mongoose.model('Product', productSchema)

export default Product
