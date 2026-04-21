import { useEffect, useState } from 'react';
import './InteractiveInsights.css';

const InteractiveInsights = () => {
  const [rule, setRule] = useState('top-selling');
  const [limit, setLimit] = useState(5);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load notifications on mount
    fetchNotifications();
  }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ rule, limit: String(limit) });
      const res = await fetch(`/api/recommendations?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load recommendations');
      const data = await res.json();
      setRecommendations(data.recommendations || []);
      if (data.recommendations && data.recommendations.length === 0) {
        setError('No recommendations found for the selected criteria.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load recommendations. Please try again.');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (!res.ok) throw new Error('Failed to load notifications');
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error(err);
      setNotifications([]);
    }
  };

  const downloadCSV = () => {
    const headers = ['Product', 'Category', 'Units Sold', 'Revenue ($)', 'Profit ($)', 'Margin (%)'];
    const rows = recommendations.map(r => [
      r.product, r.category, r.unitsSold, r.totalRevenue, r.totalProfit, r.marginPct
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recommendations_${rule}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ai-insights-container">
      <h2 className="ai-title">🤖 Interactive Insights</h2>
      <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: '14px' }}>
        Use rule-based analytics to discover top-performing products and receive actionable business notifications.
      </p>

      <div className="ai-input-section">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '14px', fontWeight: '600' }}>Analysis Rule</span>
            <select value={rule} onChange={e => setRule(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }}>
              <option value="top-selling">Top-selling (by units)</option>
              <option value="trending">Trending (by revenue)</option>
              <option value="highest-margin">Highest margin</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '14px', fontWeight: '600' }}>Number of Items</span>
            <input 
              type="number" 
              min={1} 
              max={20} 
              value={limit} 
              onChange={e => setLimit(Number(e.target.value))} 
              style={{ width: 80, padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }} 
            />
          </label>
          <button className="ai-button" onClick={fetchRecommendations} disabled={loading} style={{ padding: '8px 16px' }}>
            {loading ? '⌛ Loading…' : '🔍 Get Recommendations'}
          </button>
          <button className="ai-button" onClick={downloadCSV} disabled={!recommendations.length} style={{ padding: '8px 16px', opacity: recommendations.length ? 1 : 0.5 }}>
            💾 Download CSV
          </button>
        </div>
      </div>

      {error && (
        <div style={{ 
          marginTop: '16px', 
          padding: '12px', 
          background: 'rgba(255, 82, 82, 0.1)', 
          border: '1px solid rgba(255, 82, 82, 0.3)',
          borderRadius: '8px',
          color: '#d32f2f',
          fontSize: '14px'
        }}>
          ⚠️ {error}
        </div>
      )}

      {!!recommendations.length && (
        <div className="ai-results" style={{ marginTop: '20px' }}>
          <h3 style={{ marginBottom: '12px', color: '#333' }}>🎯 Recommendations ({recommendations.length})</h3>
          <div style={{ 
            display: 'grid', 
            gap: '12px',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
          }}>
            {recommendations.map((r, idx) => (
              <div key={idx} style={{
                padding: '12px',
                background: 'linear-gradient(135deg, rgba(54, 162, 235, 0.05), rgba(75, 192, 192, 0.05))',
                borderLeft: '4px solid rgba(54, 162, 235, 0.8)',
                borderRadius: '8px',
                fontSize: '14px',
              }}>
                <p style={{ margin: '0 0 8px 0', fontWeight: '700', fontSize: '15px', color: '#2c3e50' }}>
                  #{idx + 1} {r.product}
                </p>
                <p style={{ margin: '0 0 6px 0', color: '#7f8c8d', fontSize: '13px' }}>
                  🏷️ Category: <strong>{r.category}</strong>
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#95a5a6' }}>Units Sold</p>
                    <p style={{ margin: 0, fontWeight: '600', color: '#34495e' }}>{r.unitsSold.toLocaleString()}</p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#95a5a6' }}>Revenue</p>
                    <p style={{ margin: 0, fontWeight: '600', color: '#27ae60' }}>${r.totalRevenue.toLocaleString()}</p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#95a5a6' }}>Profit</p>
                    <p style={{ margin: 0, fontWeight: '600', color: '#16a085' }}>${r.totalProfit.toLocaleString()}</p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#95a5a6' }}>Margin</p>
                    <p style={{ margin: 0, fontWeight: '600', color: r.marginPct > 30 ? '#27ae60' : '#e67e22' }}>{r.marginPct}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="ai-suggestions" style={{ marginTop: '24px' }}>
        <h3 style={{ marginBottom: '12px', color: '#333' }}>🔔 Business Notifications</h3>
        {notifications.length === 0 ? (
          <p style={{ color: '#95a5a6', fontSize: '14px' }}>No notifications right now.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((n, i) => {
              const bgColor = n.severity === 'info' ? 'rgba(33, 150, 243, 0.08)' : 
                             n.severity === 'success' ? 'rgba(76, 175, 80, 0.08)' : 
                             'rgba(255, 152, 0, 0.08)';
              const borderColor = n.severity === 'info' ? 'rgba(33, 150, 243, 0.4)' : 
                                 n.severity === 'success' ? 'rgba(76, 175, 80, 0.4)' : 
                                 'rgba(255, 152, 0, 0.4)';
              const icon = n.severity === 'info' ? '📊' : 
                          n.severity === 'success' ? '✅' : '💡';
              
              return (
                <div key={i} style={{
                  padding: '12px 16px',
                  background: bgColor,
                  borderLeft: `4px solid ${borderColor}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2c3e50',
                  lineHeight: '1.5'
                }}>
                  {icon} {n.message}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveInsights;
