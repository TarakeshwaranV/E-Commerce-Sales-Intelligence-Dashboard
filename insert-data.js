// MongoDB Insert Data Script
// Run this with: node insert-data.js

import { MongoClient } from 'mongodb';
import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MongoDB Configuration
const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'ecommerce-web-project';
const COLLECTION_NAME = 'sales';

async function insertData() {
  const client = new MongoClient(MONGODB_URI);

  try {
    // Connect to MongoDB
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    // Clear existing data (optional)
    const deleteResult = await collection.deleteMany({});
    console.log(`🗑️  Deleted ${deleteResult.deletedCount} existing documents`);

    // Read and parse CSV
    const records = [];
    
    await new Promise((resolve, reject) => {
      fs.createReadStream(path.join(__dirname, 'data', 'amazon_sales.csv'))
        .pipe(csv())
        .on('data', (data) => {
          // Parse Amazon data format
          const geoData = data.Geography ? data.Geography.split(',') : ['', '', ''];
          const quantity = parseFloat(data['Quantity']) || 1;
          const sales = parseFloat(data['Sales']) || 0;
          const profit = parseFloat(data['Profit']) || 0;
          const price = quantity > 0 ? (sales / quantity) : 0;

          // Create document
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

          records.push(record);
        })
        .on('end', resolve)
        .on('error', reject);
    });

    console.log(`📊 Parsed ${records.length} records from CSV`);

    // Insert data using insertMany
    const result = await collection.insertMany(records);
    console.log(`✅ Inserted ${result.insertedCount} documents into MongoDB`);

    // Show sample document
    const sample = await collection.findOne({});
    console.log('\n📄 Sample Document:');
    console.log(JSON.stringify(sample, null, 2));

    // Show statistics
    const stats = await collection.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$revenue' },
          totalProfit: { $sum: '$profit' },
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    console.log('\n📈 Database Statistics:');
    console.log(`Total Records: ${stats[0].count}`);
    console.log(`Total Revenue: $${stats[0].totalRevenue.toFixed(2)}`);
    console.log(`Total Profit: $${stats[0].totalProfit.toFixed(2)}`);
    console.log(`Total Units: ${stats[0].totalQuantity}`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
    console.log('\n✅ MongoDB connection closed');
  }
}

// Run the script
insertData();
