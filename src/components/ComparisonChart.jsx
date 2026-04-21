import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const ComparisonChart = ({ title, data }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const ctx = canvasRef.current.getContext('2d');

    if (chartRef.current) chartRef.current.destroy();

    const labels = data.map((d) => d._id || d.name);
    const revenues = data.map((d) => d.totalRevenue || d.revenue || 0);
    const profits = data.map((d) => d.totalProfit || d.profit || 0);
    
    // Check if we have negative values
    const hasNegative = profits.some(p => p < 0);
    const minValue = hasNegative ? Math.min(...profits, 0) : 0;

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Revenue ($)',
            data: revenues,
            backgroundColor: 'rgba(54, 162, 235, 0.7)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 2,
          },
          {
            label: 'Profit ($)',
            data: profits,
            backgroundColor: 'rgba(75, 192, 192, 0.7)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        scales: {
          y: {
            beginAtZero: !hasNegative,
            min: hasNegative ? minValue * 1.1 : undefined,
            ticks: {
              callback: (v) => '$' + v.toLocaleString(),
            },
            grid: {
              color: function(context) {
                if (context.tick.value === 0) {
                  return 'rgba(0, 0, 0, 0.3)';
                }
                return 'rgba(0, 0, 0, 0.1)';
              },
              lineWidth: function(context) {
                if (context.tick.value === 0) {
                  return 2;
                }
                return 1;
              },
            },
          },
        },
        plugins: { 
          legend: { 
            display: true, 
            position: 'bottom',
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed.y !== null) {
                  label += '$' + context.parsed.y.toLocaleString();
                }
                return label;
              }
            }
          },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [data]);

  // Calculate metrics
  const totalRevenue = data.reduce((sum, d) => sum + (d.totalRevenue || d.revenue || 0), 0);
  const totalProfit = data.reduce((sum, d) => sum + (d.totalProfit || d.profit || 0), 0);
  const avgMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;
  const topPerformer = data[0];

  return (
    <div className="chart-container">
      <h2 className="chart-title">{title}</h2>
      <div className="chart-wrapper" style={{ height: '380px' }}>
        <canvas ref={canvasRef}></canvas>
      </div>
      <div style={{ 
        marginTop: '12px', 
        padding: '12px', 
        background: 'rgba(255, 159, 64, 0.05)', 
        borderRadius: '8px',
        fontSize: '14px',
        lineHeight: '1.6',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#333' }}>
          📊 Chart Explanation:
        </p>
        <p style={{ margin: '0 0 4px 0', color: '#555' }}>
          This grouped bar chart compares revenue and profit side-by-side for each item. 
          Blue bars show total revenue, while teal bars show profit (which can be negative if costs exceed revenue).
        </p>
        <p style={{ margin: '8px 0 0 0', color: '#666', fontSize: '13px' }}>
          💡 <strong>Insight:</strong> <strong>{topPerformer?._id || topPerformer?.name}</strong> leads in revenue. 
          Overall profit margin: <strong style={{ color: avgMargin < 0 ? '#e74c3c' : '#27ae60' }}>{avgMargin}%</strong>
          {avgMargin < 0 && <span style={{ color: '#e74c3c' }}> (negative - costs exceed revenue)</span>}
        </p>
      </div>
    </div>
  );
};

export default ComparisonChart;
