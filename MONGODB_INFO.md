# MongoDB Configuration

## Database Connection

The server now uses the following MongoDB configuration:

- **Connection URI**: `mongodb://localhost:27017`
- **Database Name**: `e-commerce web project`
- **Collection Name**: `sales`

## Viewing in MongoDB Compass

1. **Open MongoDB Compass**
2. **Connect** to `mongodb://localhost:27017`
3. Look for the database named: **"e-commerce web project"**
4. Inside, you'll find the **sales** collection with your dashboard data

## Connection String

If you need to use a custom MongoDB connection:

```env
# In your .env file
MONGODB_URI=mongodb://localhost:27017
```

For **MongoDB Atlas** (cloud):
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

## Database Structure

```
e-commerce web project (Database)
└── sales (Collection)
    └── Documents:
        - _id: ObjectId
        - date: String
        - product: String
        - category: String
        - region: String
        - quantity: Number
        - price: Number
        - revenue: Number
```

## Automatic Data Import

When you start the server:
- It connects to MongoDB
- Creates the database "e-commerce web project" (if it doesn't exist)
- Checks the "sales" collection
- If empty, automatically imports data from `data/sales_data.csv`

## Checking Connection

When the server starts, you'll see:
```
Connected to MongoDB
Using database: "e-commerce web project"
Imported X sales records
Server running on http://localhost:3000
```

## MongoDB Compass Features

In Compass, you can:
- ✅ View all sales documents
- ✅ Run queries and aggregations
- ✅ Create indexes for better performance
- ✅ Export data to CSV/JSON
- ✅ Import additional data
- ✅ Monitor database performance

## Troubleshooting

### Database Not Showing in Compass?
1. Make sure the server has run at least once
2. Refresh the database list in Compass
3. Check that MongoDB service is running

### Can't Connect?
```powershell
# Check MongoDB service status
Get-Service MongoDB

# Start MongoDB if not running
Start-Service MongoDB
```

### Change Database Name?
Edit `server.js` line 18:
```javascript
const DB_NAME = 'your-database-name';
```

---

Your data will appear in MongoDB Compass under **"e-commerce web project"** after starting the server!
