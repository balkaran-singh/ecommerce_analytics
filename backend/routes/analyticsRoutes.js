import { Router } from 'express'
import {
  getCategoryRatings,
  getInventoryValue,
  getLowStockAlerts,
  getOutOfStockPerformance,
} from '../controllers/analyticsController.js'

const router = Router()

router.get('/category-ratings', getCategoryRatings)
router.get('/inventory-value', getInventoryValue)
router.get('/low-stock-alerts', getLowStockAlerts)
router.get('/out-of-stock-performance', getOutOfStockPerformance)

export default router
