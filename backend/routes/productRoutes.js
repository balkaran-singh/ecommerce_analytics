import { Router } from 'express'
import {
  addProductReview,
  applyCategoryDiscount,
  createProduct,
  getProducts,
} from '../controllers/productController.js'

const router = Router()

router.get('/', getProducts)
router.post('/', createProduct)
router.put('/discount', applyCategoryDiscount)
router.post('/:id/reviews', addProductReview)

export default router
