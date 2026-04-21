// Simple MongoDB insertMany Example
// Run this with: node insert-sample-data.js

import { MongoClient } from 'mongodb';

const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'ecommerce-web-project';
const COLLECTION_NAME = 'sales';

async function insertSampleData() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    // Sample data array
    const sampleData = [
      {
        date: "2024-01-15",
        product: "Laptop",
        category: "Electronics",
        region: "California",
        quantity: 5,
        price: 899.99,
        revenue: 4499.95,
        profit: 899.99
      },
      {
        date: "2024-01-16",
        product: "Desk Chair",
        category: "Furniture",
        region: "New York",
        quantity: 3,
        price: 249.99,
        revenue: 749.97,
        profit: 149.99
      },
      {
        date: "2024-01-17",
        product: "Monitor",
        category: "Electronics",
        region: "Texas",
        quantity: 8,
        price: 299.99,
        revenue: 2399.92,
        profit: 479.98
      },
      {
        date: "2024-01-18",
        product: "Office Desk",
        category: "Furniture",
        region: "California",
        quantity: 2,
        price: 499.99,
        revenue: 999.98,
        profit: 199.99
      },
      {
        date: "2024-01-19",
        product: "Keyboard",
        category: "Electronics",
        region: "Florida",
        quantity: 15,
        price: 79.99,
        revenue: 1199.85,
        profit: 239.97
      }
    ];

    // Insert using insertMany
    const result = await collection.insertMany(sampleData);
    
    console.log(`✅ Successfully inserted ${result.insertedCount} documents`);
    console.log('\n📄 Inserted IDs:');
    console.log(Object.values(result.insertedIds));

    // Verify insertion
    const count = await collection.countDocuments();
    console.log(`\n📊 Total documents in collection: ${count}`);

    // Show all inserted documents
    const docs = await collection.find({}).toArray();
    console.log('\n📋 All Documents:');
    docs.forEach((doc, index) => {
      console.log(`\n${index + 1}. ${doc.product}`);
      console.log(`   Category: ${doc.category}`);
      console.log(`   Revenue: $${doc.revenue}`);
      console.log(`   Profit: $${doc.profit}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.close();
    console.log('\n✅ Connection closed');
  }
}

insertSampleData();
