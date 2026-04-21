# 🚀 Complete React Dashboard - All in One Folder

Everything you need is now in this folder!

## 📁 Folder Structure

```
ecommerce web/
├── src/                    # React frontend code
│   ├── components/         # React components
│   ├── App.jsx
│   └── main.jsx
├── data/                   # Sample CSV data
│   └── sales_data.csv
├── server.js               # Backend server (Express + MongoDB, data-driven)
├── .env                    # Environment settings (keep secret!)
├── package.json            # Dependencies
└── vite.config.js          # Vite config
```

## ⚡ Quick Start

### 1. Install Dependencies (First Time Only)
```powershell
npm install
```

### 2. Run Backend Server
Open **Terminal 1** in VS Code:
```powershell
npm run server
```

You'll see:
```
Connected to MongoDB
Using database: "ecommerce-web-project"
Server running on http://localhost:3000
```

### 3. Run Frontend (React)
Open **Terminal 2** in VS Code (click `+` icon):
```powershell
npm run dev
```

You'll see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### 4. Open in Browser
- **Ctrl + Click** on `http://localhost:5173`
- Or manually open: `http://localhost:5173`

## 🎯 Available Commands

```powershell
npm install          # Install all dependencies
npm run server       # Start backend (port 3000)
npm run dev          # Start React frontend (port 5173)
npm run build        # Build React for production
```

## 📊 MongoDB Setup

Your data is stored in:
- **Database**: `ecommerce-web-project`
- **Collection**: `sales`

### View in MongoDB Compass:
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Find database: `ecommerce-web-project`
4. View collection: `sales`

## 🔑 Environment Variables

Your `.env` file contains:
```
MONGODB_URI=mongodb://localhost:27017
PORT=3000
```

## 🛠️ How to Edit

### Frontend (React Components)
- Edit files in: `src/components/`
- Changes appear instantly in browser (hot reload)

### Backend (API)
- Edit: `server.js`
- Restart server to see changes: `Ctrl+C` then `npm run server`

### Styling
- Edit `.css` files next to each component
- Changes appear instantly

## 📝 What Each File Does

- `server.js` - Backend API with MongoDB (data-driven, no AI)
- `src/App.jsx` - Main React app
- `src/components/Dashboard.jsx` - Main dashboard page
- `src/components/StatsCard.jsx` - Statistics cards
- `src/components/ChartContainer.jsx` - Charts (Chart.js)
- `src/components/InteractiveInsights.jsx` - Interactive insights (rule-based)
- `data/sales_data.csv` - Sample data (auto-imported)

## ✅ Checklist

- [ ] MongoDB is installed and running
- [ ] VS Code is open with this folder
- [ ] Run `npm install`
- [ ] Terminal 1: `npm run server`
- [ ] Terminal 2: `npm run dev`
- [ ] Open `http://localhost:5173` in browser

## 🆘 Troubleshooting

### "Cannot find module" error
```powershell
npm install
```

### Backend won't start
Check if MongoDB is running:
```powershell
Get-Service MongoDB
```

### Port already in use
Change ports in:
- Backend: Edit `PORT=3000` in `.env`
- Frontend: Edit `port: 5173` in `vite.config.js`


## 🎓 Next Steps

1. ✅ Get the dashboard running
2. 📝 Customize components in `src/components/`
3. 🎨 Update styles in `.css` files
4. 🔧 Modify backend logic in `server.js`
5. 📊 Add your own data to `data/sales_data.csv`

---

**Everything is now in one folder! Just run the two commands and you're ready to go!** 🎉
