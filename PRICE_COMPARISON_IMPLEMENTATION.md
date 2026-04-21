# 🛒 Price Comparison Feature - Implementation Guide

## 🎯 What This Feature Does

Your dashboard now includes a **multi-platform price comparison tool** that:

1. **Compares prices** across 5 major e-commerce platforms:
   - Amazon
   - Flipkart
   - Walmart
   - Target
   - eBay

2. **Shows cheapest option** with price differences
3. **Dynamic chart** that updates based on searched product
4. **Real-time search** with autocomplete suggestions

## 📦 What's Been Created

### 1. **Product Database** (`data/ecommerce-products.json`)
- 40+ products across platforms
- Products: iPhone, Samsung Galaxy, MacBook, laptops, TVs, headphones
- Each product has prices on 5 different platforms

### 2. **API Routes** (`price-comparison-routes.js`)
- `/api/init-products` - Initialize product database
- `/api/products/search?q=<query>` - Search products
- `/api/products/compare?product=<name>` - Get price comparison
- `/api/platforms` - List all platforms
- `/api/products/list` - Get all product names

## 🔧 Step-by-Step Implementation

### STEP 1: Add Routes to server.js

Add this at the top of `server.js` (after other imports):

```javascript
// Import price comparison routes
import { setupPriceComparisonRoutes } from './price-comparison-routes.js';
```

Add this inside `connectToMongoDB()` function (after line 35):

```javascript
// Setup price comparison routes
setupPriceComparisonRoutes(app, db);

// Auto-initialize products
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
```

### STEP 2: Create React Component

Create `src/components/PriceComparison.jsx`:

```jsx
import { useState } from 'react';
import { Chart } from 'chart.js/auto';
import { useEffect, useRef } from 'react';
import './PriceComparison.css';

const PriceComparison = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const searchProducts = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const compareProduct = async (productName) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/compare?product=${encodeURIComponent(productName)}`);
      const data = await response.json();
      setComparison(data);
      setSearchResults([]);
      setSearchQuery(productName);
      renderChart(data);
    } catch (error) {
      console.error('Comparison error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderChart = (data) => {
    if (!chartRef.current) return;

    // Destroy previous chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    const platforms = data.comparisons.map(c => c.platform);
    const prices = data.comparisons.map(c => c.price);
    const colors = data.comparisons.map(c => 
      c.isCheapest ? '#4CAF50' : '#2196F3'
    );

    chartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: platforms,
        datasets: [{
          label: 'Price ($)',
          data: prices,
          backgroundColor: colors,
          borderColor: colors,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: `Price Comparison: ${data.productName}`,
            font: { size: 16, weight: 'bold' }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value) => '$' + value
            }
          }
        }
      }
    });
  };

  return (
    <div className="price-comparison-container">
      <h2 className="pc-title">🛒 Multi-Platform Price Comparison</h2>
      
      <div className="search-section">
        <input
          type="text"
          className="search-input"
          placeholder="Search for a product (e.g., iPhone, MacBook, TV)..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            searchProducts(e.target.value);
          }}
        />
        
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((result, index) => (
              <div
                key={index}
                className="search-result-item"
                onClick={() => compareProduct(result.productName)}
              >
                <span className="result-name">{result.productName}</span>
                <span className="result-platforms">{result.platforms} platforms</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {loading && <div className="loading">Loading comparison...</div>}

      {comparison && !loading && (
        <>
          <div className="cheapest-banner">
            <div className="banner-content">
              <span className="banner-icon">🎉</span>
              <div>
                <h3>Cheapest Found!</h3>
                <p>
                  <strong>{comparison.cheapest.platform}</strong> - $
                  {comparison.cheapest.price.toFixed(2)}
                  {comparison.cheapest.inStock ? ' ✅ In Stock' : ' ⚠️ Out of Stock'}
                </p>
              </div>
            </div>
          </div>

          <div className="comparison-grid">
            {comparison.comparisons.map((item, index) => (
              <div
                key={index}
                className={`platform-card ${item.isCheapest ? 'cheapest' : ''}`}
              >
                {item.isCheapest && <div className="cheapest-badge">BEST DEAL</div>}
                <h3 className="platform-name">{item.platform}</h3>
                <div className="platform-price">${item.price.toFixed(2)}</div>
                <div className="platform-rating">⭐ {item.rating}/5</div>
                <div className="platform-stock">
                  {item.inStock ? '✅ In Stock' : '❌ Out of Stock'}
                </div>
                {!item.isCheapest && (
                  <div className="platform-savings">
                    +${item.savings} more
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="chart-container">
            <canvas ref={chartRef}></canvas>
          </div>
        </>
      )}

      {!comparison && !loading && (
        <div className="placeholder">
          <p>🔍 Search for a product to compare prices across platforms</p>
          <div className="example-searches">
            <p><strong>Try searching:</strong></p>
            <button onClick={() => compareProduct('iPhone 15 Pro 128GB')}>iPhone 15 Pro</button>
            <button onClick={() => compareProduct('MacBook Air M2')}>MacBook Air M2</button>
            <button onClick={() => compareProduct('Sony WH-1000XM5 Headphones')}>Sony Headphones</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceComparison;
```

### STEP 3: Create CSS File

Create `src/components/PriceComparison.css`:

```css
.price-comparison-container {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  margin-top: 30px;
}

.pc-title {
  font-size: 1.8rem;
  color: #333;
  margin-bottom: 25px;
  font-weight: 700;
}

.search-section {
  position: relative;
  margin-bottom: 30px;
}

.search-input {
  width: 100%;
  padding: 15px 20px;
  font-size: 1.1rem;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  margin-top: 5px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 100;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.search-result-item {
  padding: 15px 20px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.2s ease;
}

.search-result-item:hover {
  background: #f5f5f5;
}

.result-name {
  font-weight: 600;
  color: #333;
}

.result-platforms {
  font-size: 0.9rem;
  color: #666;
}

.cheapest-banner {
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 25px;
}

.banner-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.banner-icon {
  font-size: 2rem;
}

.banner-content h3 {
  margin: 0 0 5px 0;
  font-size: 1.3rem;
}

.banner-content p {
  margin: 0;
  font-size: 1.1rem;
}

.comparison-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.platform-card {
  background: #f8f9fa;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
  position: relative;
}

.platform-card.cheapest {
  background: #e8f5e9;
  border-color: #4CAF50;
  transform: scale(1.05);
}

.platform-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.cheapest-badge {
  position: absolute;
  top: -10px;
  right: -10px;
  background: #4CAF50;
  color: white;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
}

.platform-name {
  font-size: 1.3rem;
  margin-bottom: 10px;
  color: #333;
}

.platform-price {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 10px;
}

.platform-rating,
.platform-stock,
.platform-savings {
  font-size: 0.9rem;
  margin: 5px 0;
  color: #666;
}

.platform-savings {
  color: #ff5722;
  font-weight: 600;
}

.chart-container {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-top: 20px;
}

.chart-container canvas {
  max-height: 400px;
}

.placeholder {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.placeholder p {
  font-size: 1.2rem;
  margin-bottom: 20px;
}

.example-searches {
  margin-top: 20px;
}

.example-searches button {
  margin: 5px;
  padding: 10px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.example-searches button:hover {
  background: #5568d3;
  transform: translateY(-2px);
}

.loading {
  text-align: center;
  padding: 40px;
  font-size: 1.2rem;
  color: #667eea;
}
```

### STEP 4: Add to Dashboard

In `src/components/Dashboard.jsx`, add the import at the top:

```jsx
import PriceComparison from './PriceComparison';
```

Add before the closing `</div>` (before AIInsights):

```jsx
<PriceComparison />
```

## 🚀 How to Use

1. **Restart Server:**
```powershell
npm run server
```

2. **Start Frontend:**
```powershell
npm run dev
```

3. **Try It:**
- Search for "iPhone"
- Click on a product
- See prices across all platforms
- View the comparison chart

## 📊 Available Products

- iPhone 15 Pro 128GB
- Samsung Galaxy S24 Ultra
- MacBook Air M2
- Dell XPS 13 Laptop
- LG 55-inch 4K Smart TV
- Sony WH-1000XM5 Headphones
- Nike Air Max Shoes

## ✨ Features

1. **Real-time Search** - Start typing to see suggestions
2. **Cheapest Indicator** - Green highlight on best price
3. **Savings Calculator** - Shows how much more each platform costs
4. **Stock Status** - Shows availability
5. **Ratings** - See platform ratings
6. **Dynamic Chart** - Updates for each product

## 🎯 API Endpoints

```
GET /api/products/search?q=iphone
GET /api/products/compare?product=iPhone 15 Pro 128GB
GET /api/platforms
GET /api/products/list
```

---

**Your dashboard now has full price comparison functionality!** 🎉
