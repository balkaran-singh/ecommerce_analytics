import Product from '../models/Product.js'

export const getCategoryRatings = async (_req, res) => {
  try {
    const result = await Product.aggregate([
      { $unwind: '$reviews' },
      {
        $group: {
          _id: '$category',
          averageRating: { $avg: '$reviews.rating' },
          totalReviews: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          averageRating: { $round: ['$averageRating', 2] },
          totalReviews: 1,
        },
      },
      { $sort: { averageRating: -1 } },
    ])

    res.status(200).json(result)
  } catch (error) {
    res.status(500).json({ message: 'Failed to aggregate category ratings.', error: error.message })
  }
}

export const getInventoryValue = async (_req, res) => {
  try {
    const result = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalInventoryValue: {
            $sum: { $multiply: ['$price', '$stock'] },
          },
          productsCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalInventoryValue: { $round: ['$totalInventoryValue', 2] },
          productsCount: 1,
        },
      },
      { $sort: { totalInventoryValue: -1 } },
    ])

    res.status(200).json(result)
  } catch (error) {
    res.status(500).json({ message: 'Failed to aggregate inventory value.', error: error.message })
  }
}

export const getLowStockAlerts = async (_req, res) => {
  try {
    const result = await Product.aggregate([
      { $match: { stock: { $lt: 10 } } },
      {
        $project: {
          _id: 0,
          name: 1,
          sku: 1,
          stock: 1,
        },
      },
      { $sort: { stock: 1 } },
    ])

    res.status(200).json(result)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch low stock alerts.', error: error.message })
  }
}

const extractWinningStage = (plan) => {
  if (!plan || typeof plan !== 'object') return null
  if (plan.indexName) return plan
  if (plan.inputStage) return extractWinningStage(plan.inputStage)
  if (Array.isArray(plan.inputStages)) {
    for (const stage of plan.inputStages) {
      const found = extractWinningStage(stage)
      if (found) return found
    }
  }
  if (plan.queryPlan) return extractWinningStage(plan.queryPlan)
  return null
}

const toPerformancePayload = (explainResult, fallbackIndexLabel = 'Unknown') => {
  const winningStage = extractWinningStage(explainResult.queryPlanner?.winningPlan)

  return {
    executionTimeMillis: explainResult.executionStats?.executionTimeMillis ?? null,
    totalDocsExamined: explainResult.executionStats?.totalDocsExamined ?? null,
    totalKeysExamined: explainResult.executionStats?.totalKeysExamined ?? null,
    indexUsed: winningStage?.indexName || fallbackIndexLabel,
  }
}

export const getOutOfStockPerformance = async (req, res) => {
  try {
    const includeIndex = String(req.query.includeIndex ?? 'true') !== 'false'
    const query = Product.find({ stock: 0 })

    const explainResult = includeIndex
      ? await query.hint('out_of_stock_partial_idx').explain('executionStats')
      : await query.hint({ $natural: 1 }).explain('executionStats')

    const payload = includeIndex
      ? toPerformancePayload(explainResult)
      : toPerformancePayload(explainResult, 'COLLSCAN ($natural)')

    res.status(200).json({
      includeIndex,
      executionTimeMillis: payload.executionTimeMillis,
      totalDocsExamined: payload.totalDocsExamined,
      totalKeysExamined: payload.totalKeysExamined,
      indexUsed: payload.indexUsed,
      message: includeIndex
        ? 'Out-of-stock query profiled with partial index.'
        : 'Out-of-stock query profiled without index using collection scan.',
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to run query performance test.', error: error.message })
  }
}
