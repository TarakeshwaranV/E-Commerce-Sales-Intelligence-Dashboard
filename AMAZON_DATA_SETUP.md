# 🎉 Amazon Sales Dashboard - Complete Setup

Your dashboard is now configured with **real Amazon e-commerce sales data** from Kaggle!

## 📊 Dataset Information

**Source:** Amazon Sales Data (Kaggle)
**File:** `data/amazon_sales.csv`
**Records:** 3,204 transactions
**Date Range:** 2011-2013

### Data Fields:
- **Order ID** - Unique order identifier
- **Order Date** - When the order was placed
- **Ship Date** - When the order was shipped
- **EmailID** - Customer email
- **Geography** - Location (Country, City, State)
- **Category** - Product category
- **Product Name** - Full product description
- **Sales** - Revenue amount ($)
- **Quantity** - Units sold
- **Profit** - Profit amount ($)

## 🚀 Quick Start

### 1. Install Dependencies
```powershell
cd "C:\Users\harsh\ecommerce web"
npm install
```

### 2. Clear Old Data (Important!)
Before starting, clear the old data in MongoDB Compass:
1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. Go to database: `ecommerce-web-project`
4. Collection: `sales`
5. Click **Documents** → **DELETE** → **Delete all documents**

### 3. Start Backend Server
```powershell
npm run server
```

You'll see:
```
Connected to MongoDB
Using database: "ecommerce-web-project"
Imported 3204 Amazon sales records
Server running on http://localhost:3000
```

### 4. Start Frontend (New Terminal)
```powershell
npm run dev
```

### 5. Open Dashboard
- Ctrl + Click: `http://localhost:5173`
- Or manually open in browser

## 📈 Dashboard Features

### Statistics Cards (4 Cards)
1. **Total Revenue** - Sum of all sales ($)
2. **Total Profit** - Sum of all profits ($)
3. **Units Sold** - Total quantity sold
4. **Total Orders** - Number of transactions

### Charts (3 Charts)
1. **Revenue by Category** - Doughnut chart
   - Shows: Labels, Furnishings, Art, Phones, etc.
   
2. **Revenue by Region** - Bar chart
   - Shows: California, New York, Texas, etc.
   
3. **Top 5 Products** - Horizontal bar chart
   - Best-selling products by revenue

### Interactive Insights
- Rule-based recommendations (top-selling, trending, highest margin)
- CSV export and notifications

## 🗂️ MongoDB Structure

**Database:** `ecommerce-web-project`
**Collection:** `sales`

**Document Structure:**
```javascript
{
  _id: ObjectId,
  orderId: "CA-2013-138688",
  orderDate: "6/13/2013",
  shipDate: "6/17/2013",
  email: "customer@gmail.com",
  country: "United States",
  city: "Los Angeles",
  region: "California",
  category: "Labels",
  product: "Self-Adhesive Address Labels",
  sales: 14.62,
  quantity: 2,
  profit: 6.87,
  revenue: 14.62,
  price: 7.31
}
```

## 📂 File Structure

```
ecommerce web/
├── data/
│   └── amazon_sales.csv       ← Amazon Kaggle dataset
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx       ← Shows 4 stats + 3 charts
│   │   ├── StatsCard.jsx       ← Reusable stat card
│   │   ├── ChartContainer.jsx  ← Chart.js wrapper
│   │   └── InteractiveInsights.jsx      ← Interactive insights (rule-based)
│   ├── App.jsx
│   └── main.jsx
├── server.js                   ← Backend (updated for Amazon data)
├── .env                        ← API keys
└── package.json
```

## 🔄 Data Processing

The `server.js` automatically:
1. Reads `amazon_sales.csv`
2. Parses geography field (Country, City, State)
3. Converts Sales to Revenue
4. Calculates Price per Unit
5. Imports to MongoDB collection
6. Ready for dashboard queries!

## 🎯 What Changed from Original

### Backend (`server.js`)
- ✅ Updated CSV import to read Amazon format
- ✅ Parses Geography field (splits by comma)
- ✅ Added profit tracking
- ✅ Maps Amazon columns to dashboard format

### Frontend (`Dashboard.jsx`)
- ✅ Added 4th stat card for Profit
- ✅ Changed "Transactions" to "Orders"
- ✅ Better number formatting with decimals
- ✅ Updated icons (🛒 for orders)

### Data Mapping
```
Amazon CSV         →  MongoDB Field
-----------           --------------
Order ID          →  orderId
Order Date        →  orderDate
Ship Date         →  shipDate
EmailID           →  email
Geography         →  country, city, region (split)
Category          →  category
Product Name      →  product
Sales             →  sales, revenue
Quantity          →  quantity
Profit            →  profit
```

## 🧪 Testing Your Dashboard

### 1. Check MongoDB Compass
- Database: `ecommerce-web-project`
- Collection: `sales`
- Should show 3,204 documents

### 2. Test API Endpoints
```powershell
# Get all sales
curl http://localhost:3000/api/sales

# Get summary
curl http://localhost:3000/api/summary
```

### 3. Check Frontend
- Should show 4 stat cards with real numbers
- Charts should populate with Amazon data
- Open Interactive Insights for rule-based recommendations

## 📊 Sample Insights You Can Get

Try asking the AI:
- "Which category generates the most profit?"
- "What are the top performing regions?"
- "Which products have the highest profit margins?"
- "What's the average order value?"
- "Show me sales trends"

## 🔧 Customization

### Change Data Source
Replace `data/amazon_sales.csv` with your own CSV file and restart the server.

### Add More Metrics
Edit `server.js` aggregation queries (lines 92-137)

### Modify Charts
Edit `src/components/Dashboard.jsx` (lines 79-103)

## 🆘 Troubleshooting

### No Data Showing?
1. Check server imported data: Look for "Imported 3204 Amazon sales records"
2. Clear old MongoDB data first
3. Restart server

### Charts Empty?
- Refresh the browser
- Check browser console (F12) for errors
- Verify API endpoint: `http://localhost:3000/api/summary`

### Wrong Data?
- Delete MongoDB documents in Compass
- Restart server (auto-imports fresh data)

## ✅ Verification Checklist

- [ ] MongoDB Compass shows 3,204 documents
- [ ] Server logs "Imported 3204 Amazon sales records"
- [ ] Dashboard shows 4 stat cards with $ amounts
- [ ] Charts display category/region data
- [ ] Interactive insights work

## 🎓 Next Steps

1. ✅ Explore the Amazon data in MongoDB Compass
2. 📊 Analyze different categories and regions
3. 📊 Use Interactive Insights for rule-based recommendations
4. 🎨 Customize dashboard colors/styles
5. 📈 Add more charts or metrics
6. 💾 Export reports from MongoDB

---

**Your dashboard is now powered by real Amazon e-commerce data!** 🚀

All 3 ZIP files were analyzed, and the Amazon dataset was chosen as the best fit for your sales dashboard project.
