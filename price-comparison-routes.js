// Price Comparison API Routes
// Add these to your server.js file

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load product data
let productsData = [];
try {
  const data = fs.readFileSync(path.join(__dirname, 'data', 'ecommerce-products.json'), 'utf8');
  productsData = JSON.parse(data);
} catch (error) {
  console.error('Error loading products data:', error);
}

export function setupPriceComparisonRoutes(app, db) {
  const productsCollection = db.collection('products');

  // Initialize products collection with data
  app.get('/api/init-products', async (req, res) => {
    try {
      const count = await productsCollection.countDocuments();
      if (count === 0 && productsData.length > 0) {
        await productsCollection.insertMany(productsData);
        console.log(`✅ Inserted ${productsData.length} products`);
      }
      res.json({ message: 'Products initialized', count: productsData.length });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Search products by name
  app.get('/api/products/search', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: 'Search query required' });
      }

      const results = await productsCollection.find({
        productName: { $regex: q, $options: 'i' }
      }).toArray();

      // Group by product name
      const grouped = results.reduce((acc, item) => {
        if (!acc[item.productName]) {
          acc[item.productName] = [];
        }
        acc[item.productName].push(item);
        return acc;
      }, {});

      res.json(Object.keys(grouped).map(name => ({
        productName: name,
        category: grouped[name][0].category,
        platforms: grouped[name].length
      })));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get price comparison for a specific product
  app.get('/api/products/compare', async (req, res) => {
    try {
      const { product } = req.query;
      if (!product) {
        return res.status(400).json({ error: 'Product name required' });
      }

      const results = await productsCollection.find({
        productName: { $regex: `^${product}$`, $options: 'i' }
      }).toArray();

      if (results.length === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Find cheapest
      const cheapest = results.reduce((min, item) =>
        item.price < min.price ? item : min
      );

      // Calculate savings
      const comparisons = results.map(item => ({
        ...item,
        savings: (item.price - cheapest.price).toFixed(2),
        isCheapest: item.platform === cheapest.platform
      }));

      // Sort by price
      comparisons.sort((a, b) => a.price - b.price);

      res.json({
        productName: product,
        category: results[0].category,
        cheapest: {
          platform: cheapest.platform,
          price: cheapest.price,
          rating: cheapest.rating,
          inStock: cheapest.inStock
        },
        comparisons: comparisons,
        totalPlatforms: results.length
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get all available platforms
  app.get('/api/platforms', async (req, res) => {
    try {
      const platforms = await productsCollection.distinct('platform');
      res.json(platforms);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get all unique products
  app.get('/api/products/list', async (req, res) => {
    try {
      const products = await productsCollection.distinct('productName');
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get all products with aggregated info for browsing
  app.get('/api/products/all', async (req, res) => {
    try {
      const results = await productsCollection.find({}).toArray();
      
      // Group by product name and calculate min price
      const grouped = results.reduce((acc, item) => {
        if (!acc[item.productName]) {
          acc[item.productName] = {
            productName: item.productName,
            category: item.category,
            platforms: 0,
            minPrice: item.price,
            maxPrice: item.price,
            avgRating: 0,
            prices: []
          };
        }
        acc[item.productName].platforms++;
        acc[item.productName].minPrice = Math.min(acc[item.productName].minPrice, item.price);
        acc[item.productName].maxPrice = Math.max(acc[item.productName].maxPrice, item.price);
        acc[item.productName].prices.push(item.rating);
        return acc;
      }, {});
      
      // Calculate average rating and format
      const products = Object.values(grouped).map(p => {
        const avgRating = (p.prices.reduce((a, b) => a + b, 0) / p.prices.length).toFixed(1);
        delete p.prices;
        return { ...p, avgRating: Number(avgRating) };
      });
      
      // Get unique categories
      const categories = [...new Set(products.map(p => p.category))];
      
      res.json({
        products: products,
        categories: categories,
        totalProducts: products.length
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
}
