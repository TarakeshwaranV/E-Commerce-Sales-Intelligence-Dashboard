# React Dashboard Setup Guide

Your dashboard has been converted to **React.js** with modern components and state management!

## 🎉 What's New

- ✅ **React 18** with modern hooks (useState, useEffect)
- ✅ **Vite** for blazing-fast development and build
- ✅ **Component-based architecture** (Dashboard, StatsCard, ChartContainer, InteractiveInsights)
- ✅ **Chart.js** integration for beautiful visualizations
- ✅ **Responsive design** with CSS animations
- ✅ **API proxy** configured for seamless backend communication

## 📁 Project Structure

```
dashboard-project/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx         # Main dashboard container
│   │   ├── Dashboard.css
│   │   ├── StatsCard.jsx         # Reusable stats card
│   │   ├── StatsCard.css
│   │   ├── ChartContainer.jsx    # Chart.js wrapper
│   │   ├── ChartContainer.css
│   │   ├── InteractiveInsights.jsx  # Interactive insights (rule-based)
│   │   └── InteractiveInsights.css
│   ├── App.jsx                   # Root component
│   ├── App.css
│   ├── main.jsx                  # React entry point
│   └── index.css
├── index.html                    # HTML template
├── vite.config.js               # Vite configuration
├── server.js                    # Express backend (updated)
└── package.json                 # Dependencies

```

## 🚀 Running the Application

### Development Mode (Recommended)

You need to run **two terminals** simultaneously:

**Terminal 1 - Backend Server:**
```powershell
npm run server
```
This starts the Express server on `http://localhost:3000`

**Terminal 2 - React Dev Server:**
```powershell
npm run dev
```
This starts Vite dev server on `http://localhost:5173`

Then open your browser to: **http://localhost:5173**

### Why Two Servers?

- **Backend (port 3000)**: Handles MongoDB and API endpoints (data-driven, no AI)
- **Frontend (port 5173)**: Serves React app with hot-reload for development
- Vite automatically proxies API calls from frontend to backend

## 🔧 Available Scripts

```powershell
npm run dev          # Start React dev server (port 5173)
npm run server       # Start Express backend (port 3000)
npm run build        # Build React app for production
npm run preview      # Preview production build
npm start            # Start backend only
```

## 📦 Dependencies Installed

### Production Dependencies
- `react` - React library
- `react-dom` - React DOM rendering
- `chart.js` - Chart visualizations
- `express` - Backend server
- `mongodb` - Database

### Development Dependencies
- `vite` - Build tool and dev server
- `@vitejs/plugin-react` - React plugin for Vite

## 🎨 Features

### Component Breakdown

**Dashboard.jsx**
- Main container component
- Fetches data from API on mount
- Manages loading states
- Renders all child components

**StatsCard.jsx**
- Reusable card component for statistics
- Props: title, value, icon, color
- Hover animations

**ChartContainer.jsx**
- Wrapper for Chart.js
- Supports multiple chart types (bar, doughnut, horizontal bar)
- Automatic cleanup on unmount
- Responsive design

**InteractiveInsights.jsx**
- Rule-based recommendations (top-selling, trending, highest margin)
- Configurable windows (e.g., 30/60/90 days) and limits
- CSV export and automated notifications

## 🔄 API Integration

The React app communicates with your backend through these endpoints:

- `GET /api/sales` - Fetch all sales data
- `GET /api/summary` - Fetch aggregated statistics
- `GET /api/recommendations` - Rule-based recommendations
- `GET /api/notifications` - Automated, rule-based notifications

Vite proxy automatically forwards `/api/*` requests to `http://localhost:3000`

## 🎯 Next Steps

1. **Customize Components**: Edit components in `src/components/`
2. **Add More Charts**: Create new chart components
3. **Styling**: Modify CSS files for your brand
4. **New Features**: Add filtering, date ranges, export functionality
5. **Production Build**: Run `npm run build` to create optimized bundle

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Change port in vite.config.js (line 7)
server: {
  port: 5174,  // Change this
}
```

### API Not Working
- Ensure backend is running on port 3000
- Ensure `.env` has a valid MongoDB URI
- Verify proxy settings in `vite.config.js`

### Module Errors
```powershell
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Chart.js Documentation](https://www.chartjs.org)

## 🎓 React Concepts Used

- **Hooks**: useState, useEffect, useRef
- **Component composition**: Breaking UI into reusable pieces
- **Props**: Passing data between components
- **Async/await**: Fetching data from API
- **Conditional rendering**: Showing loading states
- **Event handling**: Button clicks, form inputs

---

Enjoy your modern React dashboard! 🚀
