# E‑Commerce Sales Intelligence Dashboard

An interactive analytics dashboard for e‑commerce teams. Explore sales with real‑time charts, dynamic filters, and rule‑based product recommendations — no AI required.

## Features

- Interactive data visualizations (Chart.js): revenue by category/region, top products
- Dynamic filters and comparisons (time windows, categories)
- Rule-based product recommendations (top-selling, trending, highest margin)
- Automated, rule-based notifications (milestones, high-margin opportunities)
- Price comparison across platforms (MongoDB-backed)
- Downloadable CSV reports for recommendations

## Architecture

- Frontend: React 18 + Vite, components in `src/components/`
- Charts: Chart.js via a reusable `ChartContainer`
- Backend: Node.js + Express in `server.js` (data-driven logic, no AI)
- Database: MongoDB (`ecommerce-web-project`), collections: `sales`, `products`

## Key Endpoints

- GET `/api/sales` – Raw sales
- GET `/api/summary` – Aggregated stats for cards/charts
- GET `/api/recommendations?rule=top-selling|trending|highest-margin&days=90&limit=5`
- GET `/api/notifications` – Rule-based notifications
- Price Comparison:
  - GET `/api/products/search?q=...`
  - GET `/api/products/compare?product=...`

## Run

- Backend: `npm run server` (http://localhost:3000)
- Frontend: `npm run dev` (http://localhost:5173)

## Component Overview

- `Dashboard.jsx` – Main page: stat cards, charts, price comparison, Interactive Insights
- `StatsCard.jsx` – KPI tiles
- `ChartContainer.jsx` – Chart.js wrapper
- `PriceComparison.jsx` – Multi-platform pricing
- `InteractiveInsights.jsx` – Rule-based recommendations + notifications + CSV export

## Notes

- Environment: set `MONGODB_URI` and `PORT` as needed. Any previous AI keys can be removed.
- Data: Amazon sample CSV auto-imports into MongoDB on first run.
