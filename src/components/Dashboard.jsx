import { useState, useEffect } from 'react';
import StatsCard from './StatsCard';
import ChartContainer from './ChartContainer';
import TrendChart from './TrendChart';
import ComparisonChart from './ComparisonChart';
import InteractiveInsights from './InteractiveInsights';
import PriceComparison from './PriceComparison';
import './Dashboard.css';

const Dashboard = () => {
  const [salesData, setSalesData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('All');
  const [topPriceProducts, setTopPriceProducts] = useState([]);

  useEffect(() => {
    fetchFilters();
  }, []);

  // Only refetch when user has explicitly loaded once
  useEffect(() => {
    if (loaded) fetchData();
  }, [category, loaded]);

  const fetchFilters = async () => {
    try {
      const res = await fetch('/api/categories');
      const cats = await res.json();
      setCategories(['All', ...cats]);
    } catch (_) {}
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.set('category', category);

      const [salesRes, summaryRes, trendsRes, topPriceRes] = await Promise.all([
        fetch('/api/sales'),
        fetch(`/api/summary?${params.toString()}`),
        fetch(`/api/trends?${params.toString()}`),
        fetch(`/api/top-products-by-price?${params.toString()}`),
      ]);
      
      const [sales, summaryData, trendsData, topPriceData] = await Promise.all([
        salesRes.json(),
        summaryRes.json(),
        trendsRes.json(),
        topPriceRes.json(),
      ]);
      
      setSalesData(sales);
      setSummary(summaryData);
      setTrends(trendsData);
      setTopPriceProducts(topPriceData);
      setLoaded(true);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const downloadSummaryCSV = (s) => {
    if (!s) return;
    const lines = [];
    lines.push('Section,Name,Revenue,Profit');
    // Category
    lines.push('Categories,,,');
    s.byCategory.forEach((i) => lines.push(`Category,${i._id},${i.totalRevenue},${i.totalProfit}`));
    lines.push('');
    // Region
    lines.push('Regions,,,');
    s.byRegion.forEach((i) => lines.push(`Region,${i._id},${i.totalRevenue},${i.totalProfit}`));
    lines.push('');
    // Top products
    lines.push('Top Products,,,');
    s.topProducts.forEach((i) => lines.push(`Product,${i._id},${i.totalRevenue},${i.totalProfit}`));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary_${days}d_${category || 'All'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>📊 Sales Intelligence Dashboard</h1>
        <p>Real-time interactive analytics and smart, rule-based insights</p>
      </header>

      {!loaded && (
        <div className="loading" style={{ background: 'rgba(255,255,255,0.8)', color: '#333', borderRadius: 12 }}>
          Click "Load Dashboard" to fetch charts and KPIs.
        </div>
      )}

      <div className="filters-bar">
        <div className="filters-left">
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <button className="download-btn" onClick={() => downloadSummaryCSV(summary)}>
          Download Summary CSV
        </button>
      </div>

      <div className="actions-bar" style={{ gap: 8 }}>
        <button className="primary-btn" onClick={fetchData} disabled={loading}>
          {loaded ? (loading ? 'Refreshing…' : 'Reload Data') : (loading ? 'Loading…' : 'Load Dashboard')}
        </button>
        <button className="download-btn" onClick={async () => {
          await fetch('/api/reseed-sales', { method: 'POST' });
          fetchData();
        }} disabled={loading}>
          Reimport Demo Data
        </button>
      </div>

      {loaded && summary && (
        <div className="stats-grid">
          <StatsCard
            title="Total Revenue"
            value={`$${summary.totalRevenue?.toLocaleString() || 0}`}
            icon="💰"
            color="#4CAF50"
          />
          <StatsCard
            title="Units Sold"
            value={summary.totalUnits?.toLocaleString() || 0}
            icon="📦"
            color="#2196F3"
          />
          <StatsCard
            title="Total Transactions"
            value={summary.totalTransactions?.toLocaleString() || 0}
            icon="🔄"
            color="#FF9800"
          />
        </div>
      )}

      {loaded && (
        <div className="charts-container">
          {trends?.length > 0 && (
          <TrendChart
            title={`Revenue Trend${category && category !== 'All' ? ` • ${category}` : ''}`}
            data={trends}
          />
        )}

        {summary?.byCategory && (
          <ChartContainer
            title="Revenue by Category"
            type="doughnut"
            data={summary.byCategory}
          />
        )}
        
        {summary?.byRegion && (
          <ChartContainer
            title="Revenue by Region"
            type="bar"
            data={summary.byRegion}
          />
        )}
        
        {summary?.topProducts && summary.topProducts.length > 0 && (
          <ComparisonChart
            title={`Top Products: Revenue vs Profit${category && category !== 'All' ? ` • ${category}` : ''}`}
            data={summary.topProducts}
          />
        )}
        
        {topPriceProducts?.length > 0 && (
          <ChartContainer
            title={`Top 5 Products by Price${category && category !== 'All' ? ` • ${category}` : ''}`}
            type="horizontalBar"
            data={topPriceProducts}
            valueKey="avgPrice"
          />
        )}
        </div>
      )}

      {loaded && (
        <>
          <PriceComparison />
          <InteractiveInsights salesData={salesData} summary={summary} />
        </>
      )}
    </div>
  );
};

export default Dashboard;
