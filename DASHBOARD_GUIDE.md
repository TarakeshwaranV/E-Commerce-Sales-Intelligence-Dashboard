# Dashboard Guide

Professional E‑Commerce Sales Intelligence Dashboard focused on interactive analytics and rule‑based insights.

## Run

- Backend (Express): `npm run server` → http://localhost:3000
- Frontend (Vite): `npm run dev` → http://localhost:5173

## What you can do

- Explore charts: revenue by category/region, top products
- Apply dynamic rules for recommendations: top‑selling, trending, highest margin
- Download recommendations as CSV
- Get automated notifications: revenue milestones, high‑margin opportunities
- Compare prices across platforms

## Endpoints

- GET `/api/sales` – Raw data
- GET `/api/summary` – Aggregates for dashboard
- GET `/api/recommendations?rule=top-selling|trending|highest-margin&days=90&limit=5`
- GET `/api/notifications`
- Price comparison: `/api/products/search`, `/api/products/compare`

## Troubleshooting

- Frontend blank: ensure `npm run dev` is running and open http://localhost:5173
- API 500 errors: check server logs from `npm run server`
- No data: MongoDB `sales` collection is populated automatically on first run; restart server to re-import
- CORS/proxy: Vite dev server proxies `/api/*` to port 3000 by default

## Environment

- Required: `MONGODB_URI` (defaults to `mongodb://localhost:27017`), `PORT` (optional)
- Any old AI keys are no longer needed and can be removed
