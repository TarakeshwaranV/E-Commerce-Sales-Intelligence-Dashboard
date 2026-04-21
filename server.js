import 'dotenv/config';
import express from 'express';
import { MongoClient } from 'mongodb';
import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupPriceComparisonRoutes } from './price-comparison-routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB Configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'ecommerce-web-project';
const COLLECTION_NAME = 'sales';

// Rule-based Insights Configuration (no external AI)

let db;
let salesCollection;

// Connect to MongoDB
async function connectToMongoDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('Connected to MongoDB');
    console.log(`Using database: "${DB_NAME}"`);
    db = client.db(DB_NAME);
    salesCollection = db.collection(COLLECTION_NAME);
    
    // Setup price comparison routes
    setupPriceComparisonRoutes(app, db);
    
    // Import CSV data if collection is empty
    const count = await salesCollection.countDocuments();
    if (count === 0) {
      await importCSVData();
    }
    
    // Auto-initialize products for price comparison
    const productsCollection = db.collection('products');
    const productCount = await productsCollection.countDocuments();
    if (productCount === 0) {
      try {
        const productsData = JSON.parse(
          fs.readFileSync(path.join(__dirname, 'data', 'ecommerce-products.json'), 'utf8')
        );
        await productsCollection.insertMany(productsData);
        console.log(`✅ Inserted ${productsData.length} products for price comparison`);
      } catch (error) {
        console.error('Error initializing products:', error);
      }
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Import CSV data to MongoDB
async function importCSVData() {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(path.join(__dirname, 'data', 'amazon_sales.csv'))
      .pipe(csv())
      .on('data', (data) => {
        // Parse Amazon data format
        const geoData = data.Geography ? data.Geography.split(',') : ['', '', ''];
        const quantity = parseFloat(data['Quantity']) || 1;
        const sales = parseFloat(data['Sales']) || 0;
        const profit = parseFloat(data['Profit']) || 0;
        const price = quantity > 0 ? (sales / quantity) : 0;
        
        // Full format with profit tracking
        const record = {
          date: data['Order Date'] || '',
          product: data['Product Name'] || 'Unknown Product',
          category: data['Category'] || 'General',
          region: geoData[2] ? geoData[2].trim() : 'Unknown',
          quantity: quantity,
          price: parseFloat(price.toFixed(2)),
          revenue: parseFloat(sales.toFixed(2)),
          profit: parseFloat(profit.toFixed(2))
        };
        
        results.push(record);
      })
      .on('end', async () => {
        try {
          await salesCollection.insertMany(results);
          console.log(`Imported ${results.length} Amazon sales records`);
          resolve();
        } catch (error) {
          reject(error);
        }
      });
  });
}

// Middleware
app.use(express.json());
app.use(express.static('public'));

// API Routes

// Reseed sales data from CSV (demo helper)
app.post('/api/reseed-sales', async (req, res) => {
  try {
    await salesCollection.deleteMany({});
    await importCSVData();
    const count = await salesCollection.countDocuments();
    res.json({ message: 'Sales reseeded from CSV', count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all sales data
app.get('/api/sales', async (req, res) => {
  try {
    const sales = await salesCollection.find({}).toArray();
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get summary statistics (all time; optional category filter)
app.get('/api/summary', async (req, res) => {
  try {
    const category = req.query.category && req.query.category !== 'All' ? req.query.category : null;

    const match = {};
    if (category) match.category = category;

    const [totalRevenueAgg, totalProfitAgg, totalQuantityAgg, totalCountAgg, categoryBreakdown, regionBreakdown, topProducts] = await Promise.all([
      salesCollection.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: '$revenue' } } }]).toArray(),
      salesCollection.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: '$profit' } } }]).toArray(),
      salesCollection.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: '$quantity' } } }]).toArray(),
      salesCollection.aggregate([{ $match: match }, { $count: 'count' }]).toArray(),
      salesCollection.aggregate([
        { $match: match },
        { $group: { _id: '$category', revenue: { $sum: '$revenue' }, profit: { $sum: '$profit' }, count: { $sum: 1 } } },
        { $sort: { revenue: -1 } },
      ]).toArray(),
      salesCollection.aggregate([
        { $match: match },
        { $group: { _id: '$region', revenue: { $sum: '$revenue' }, profit: { $sum: '$profit' }, count: { $sum: 1 } } },
        { $sort: { revenue: -1 } },
      ]).toArray(),
      salesCollection.aggregate([
        { $match: match },
        { $group: { _id: '$product', revenue: { $sum: '$revenue' }, profit: { $sum: '$profit' }, quantity: { $sum: '$quantity' } } },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]).toArray(),
    ]);

    res.json({
      totalRevenue: totalRevenueAgg[0]?.total || 0,
      totalProfit: totalProfitAgg[0]?.total || 0,
      totalUnits: totalQuantityAgg[0]?.total || 0,
      totalTransactions: totalCountAgg[0]?.count || 0,
      byCategory: categoryBreakdown.map((item) => ({ _id: item._id, totalRevenue: item.revenue, totalProfit: item.profit })),
      byRegion: regionBreakdown.map((item) => ({ _id: item._id, totalRevenue: item.revenue, totalProfit: item.profit })),
      topProducts: topProducts.map((item) => ({ _id: item._id, totalRevenue: item.revenue, totalProfit: item.profit })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Trends endpoint for time-series charts (all time)
app.get('/api/trends', async (req, res) => {
  try {
    const category = req.query.category && req.query.category !== 'All' ? req.query.category : null;

    const pipeline = [
      {
        $addFields: {
          parsedDate: {
            $dateFromString: {
              dateString: '$date',
              onError: null,
            },
          },
        },
      },
      { $match: { parsedDate: { $ne: null } } },
    ];

    if (category) pipeline.push({ $match: { category } });

    // Group by day (YYYY-MM-DD)
    pipeline.push(
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$parsedDate' },
          },
          revenue: { $sum: '$revenue' },
          profit: { $sum: '$profit' },
          units: { $sum: '$quantity' },
        },
      },
      { $sort: { _id: 1 } }
    );

    const data = await salesCollection.aggregate(pipeline).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Categories list
app.get('/api/categories', async (req, res) => {
  try {
    const cats = await salesCollection.distinct('category');
    res.json(cats.sort());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Top products by average price within a category (or all)
app.get('/api/top-products-by-price', async (req, res) => {
  try {
    const category = req.query.category && req.query.category !== 'All' ? req.query.category : null;
    const pipeline = [];
    if (category) pipeline.push({ $match: { category } });

    pipeline.push(
      {
        $group: {
          _id: '$product',
          category: { $first: '$category' },
          avgPrice: { $avg: '$price' },
        },
      },
      { $sort: { avgPrice: -1 } },
      { $limit: 5 }
    );

    const items = await salesCollection.aggregate(pipeline).toArray();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rule-based recommendations (no AI) - all time; optional category filter
app.get('/api/recommendations', async (req, res) => {
  try {
    const rule = (req.query.rule || 'top-selling').toLowerCase();
    const limit = parseInt(req.query.limit, 10) || 5;
    const categoryFilter = req.query.category && req.query.category !== 'All' ? req.query.category : null;

    const basePipeline = [];
    if (categoryFilter) basePipeline.push({ $match: { category: categoryFilter } });

    basePipeline.push(
      {
        $group: {
          _id: '$product',
          category: { $first: '$category' },
          revenue: { $sum: '$revenue' },
          profit: { $sum: '$profit' },
          quantity: { $sum: '$quantity' },
        },
      },
      {
        $addFields: {
          marginPct: {
            $cond: [{ $gt: ['$revenue', 0] }, { $divide: ['$profit', '$revenue'] }, 0],
          },
        },
      }
    );

    let sortStage = {};
    if (rule === 'highest-margin') {
      sortStage = { marginPct: -1, revenue: -1 };
    } else if (rule === 'trending') {
      // Treat trending as recent top revenue within the window
      sortStage = { revenue: -1 };
    } else {
      // top-selling: prioritize quantity then revenue
      sortStage = { quantity: -1, revenue: -1 };
    }

    const results = await salesCollection
      .aggregate([...basePipeline, { $sort: sortStage }, { $limit: limit }])
      .toArray();

    res.json({
      rule,
      limit,
      recommendations: results.map((r) => ({
        product: r._id,
        category: r.category,
        totalRevenue: Number((r.revenue || 0).toFixed(2)),
        totalProfit: Number((r.profit || 0).toFixed(2)),
        unitsSold: r.quantity || 0,
        marginPct: Number(((r.marginPct || 0) * 100).toFixed(2)),
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rule-based notifications (data-driven)
app.get('/api/notifications', async (req, res) => {
  try {
    const notifications = [];

    // Total revenue
    const totalRevenueAgg = await salesCollection
      .aggregate([{ $group: { _id: null, total: { $sum: '$revenue' } } }])
      .toArray();
    const totalRevenue = totalRevenueAgg[0]?.total || 0;

    // Top category by revenue
    const topCategory = await salesCollection
      .aggregate([
        { $group: { _id: '$category', revenue: { $sum: '$revenue' }, profit: { $sum: '$profit' } } },
        { $sort: { revenue: -1 } },
        { $limit: 1 },
      ])
      .toArray();

    if (totalRevenue > 1_000_000) {
      notifications.push({
        type: 'milestone',
        message: `Revenue milestone reached: $${totalRevenue.toLocaleString()}`,
        severity: 'info',
      });
    }

    if (topCategory[0]) {
      notifications.push({
        type: 'opportunity',
        message: `Category "${topCategory[0]._id}" is leading by revenue. Consider spotlight promotions.`,
        severity: 'success',
      });
    }

    // Highest margin products (top 1)
    const highMargin = await salesCollection
      .aggregate([
        {
          $group: {
            _id: '$product',
            revenue: { $sum: '$revenue' },
            profit: { $sum: '$profit' },
          },
        },
        {
          $addFields: {
            marginPct: {
              $cond: [{ $gt: ['$revenue', 0] }, { $divide: ['$profit', '$revenue'] }, 0],
            },
          },
        },
        { $sort: { marginPct: -1, revenue: -1 } },
        { $limit: 1 },
      ])
      .toArray();

    if (highMargin[0] && highMargin[0].marginPct >= 0.3) {
      notifications.push({
        type: 'insight',
        message: `High-margin product: ${highMargin[0]._id} (margin ${(highMargin[0].marginPct * 100).toFixed(1)}%). Consider highlighting it on the storefront.`,
        severity: 'warning',
      });
    }

    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
async function startServer() {
  await connectToMongoDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
