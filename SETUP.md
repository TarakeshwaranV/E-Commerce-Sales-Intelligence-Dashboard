# React Dashboard - Quick Setup

## 📦 Installation

Navigate to this folder and install dependencies:

```powershell
cd "C:\Users\harsh\ecommerce web"
npm install
```

## 🚀 Running the App

### Development Mode

Start the React development server:

```powershell
npm run dev
```

Then open: **http://localhost:5173**

### With Backend (If you have a backend server)

If you need to connect to an API backend, make sure:
1. Your backend is running on `http://localhost:3000`
2. The Vite proxy in `vite.config.js` is configured correctly

## 📁 Project Structure

```
ecommerce web/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── StatsCard.jsx
│   │   ├── ChartContainer.jsx
│   │   └── AIInsights.jsx
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 🛠️ Available Commands

```powershell
npm install          # Install dependencies
npm run dev          # Start dev server (port 5173)
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🎨 Customization

Edit files in the `src/` folder to customize:
- **Components**: `src/components/`
- **Styles**: `.css` files next to each component
- **Main App**: `src/App.jsx`

## 📚 Learn More

See `README.md` for complete documentation.

---

**Note**: This is the React frontend only. If you need backend functionality (API, database), you'll need to set up a separate backend server or modify `vite.config.js` to point to your API endpoint.
