# E-Commerce Analytics Admin Dashboard

Web-based administrative dashboard that demonstrates advanced MongoDB patterns for inventory operations and analytics.

## Tech Stack

- Database: MongoDB Atlas
- Backend: Node.js + Express.js
- ODM: Mongoose
- Frontend: React + Vite + Recharts
- Styling: Custom professional CSS UI

## Project Structure

```plaintext
ecommerce_analysis/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── analyticsController.js
│   │   └── productController.js
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   ├── analyticsRoutes.js
│   │   └── productRoutes.js
│   └── server.js
├── src/
│   ├── components/
│   │   ├── AnalyticsCharts.jsx
│   │   ├── InventoryTable.jsx
│   │   └── PerformanceTab.jsx
│   ├── api.js
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── .env.example
└── package.json
```

## MongoDB Schema and Indexing

Collection: `Products`

Key schema features:

- `name`: String, required
- `sku`: String, required
- `category`: String, required
- `price`: Number, required
- `stock`: Number, required
- `attributes`: Map of String for flexible product properties
- `reviews`: Embedded array of review documents `{ user, rating, comment, date }`

Implemented indexes:

- Unique index on `sku` (`sku_unique_idx`)
- Single field index on `category` (`category_idx`)
- Compound index on `{ category: 1, price: -1 }` (`category_price_desc_idx`)
- Partial index on `{ stock: 1 }` with `{ stock: 0 }` filter (`out_of_stock_partial_idx`)

## Backend API

### Product Routes

- `GET /api/products`
  - Pagination via `.skip()` and `.limit()`
  - Complex filtering with `$and`, `$or`, `$in`
  - Projection with `.select()` excluding heavy `reviews`
- `POST /api/products`
  - Create product document
- `PUT /api/products/discount`
  - Bulk price update using `.updateMany()` and `$mul`
- `POST /api/products/:id/reviews`
  - Adds embedded review using `$push`

### Analytics Routes

- `GET /api/analytics/category-ratings`
  - Pipeline: `$unwind` reviews -> `$group` by category -> `$avg` rating + `$sum` reviews -> `$sort`
- `GET /api/analytics/inventory-value`
  - Pipeline: `$group` by category and compute stock capital using `$multiply` and `$sum`
- `GET /api/analytics/low-stock-alerts`
  - Pipeline: `$match` stock `< 10` -> `$project` name/sku/stock
- `GET /api/analytics/out-of-stock-performance`
  - Runs `.explain('executionStats')` for `{ stock: 0 }` query and returns execution metrics

## Frontend Views

1. Inventory Data Table
   - Product table
   - Pagination controls (Prev/Next)
   - Category multi-select and price range filtering
   - Bulk discount action for category updates

2. Analytics Dashboard
   - Bar chart: average ratings by category
   - Pie chart: inventory value by category
   - Low-stock alerts table

3. Query Performance Tab
   - Button to execute out-of-stock explain query
   - Displays execution time, keys examined, docs examined, and index used

## Setup and Run

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Add your MongoDB Atlas connection string in `.env`:

```bash
MONGO_URI=your_atlas_connection_string
PORT=5050
FRONTEND_ORIGIN=http://localhost:5173
VITE_API_BASE_URL=http://localhost:5050/api
```

4. Initialize the dataset one time (admin + demo products):

```bash
npm run dataset:init
```

Notes:

- This command is idempotent. If products already exist, it skips reseeding.
- To rebuild the dataset intentionally, run: `npm run dataset:init -- --reset 120`

5. Run frontend + backend together:

```bash
npm run dev
```

6. Build frontend:

```bash
npm run build
```

## Database Availability (Replication)

MongoDB Atlas deploys a built-in 3-node Replica Set (1 Primary + 2 Secondary nodes). This provides:

- High availability through automatic failover
- Read redundancy across secondaries
- Better resilience to node failure

This project uses Atlas replication as the availability strategy required for course objectives.

## Sharding Strategy (Theoretical Scale Plan)

To handle massive scale, this database can be sharded using `category` as the shard key.

Example design:

- Different product categories are distributed across different shards/servers
- Query workload for category-specific analytics is spread horizontally
- Storage and compute can scale independently by adding shards

This plan aligns with the objective of scaling beyond a single replica set deployment.
