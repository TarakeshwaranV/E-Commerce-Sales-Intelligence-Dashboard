import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const TrendChart = ({ title, data }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const ctx = canvasRef.current.getContext('2d');

    if (chartRef.current) chartRef.current.destroy();

    const labels = data.map((d) => d._id);
    const revenues = data.map((d) => d.revenue || 0);
    const profits = data.map((d) => d.profit || 0);
    const units = data.map((d) => d.units || 0);

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Revenue ($)',
            data: revenues,
            borderColor: 'rgba(52, 152, 219, 1)',
            backgroundColor: 'rgba(52, 152, 219, 0.2)',
            tension: 0.4,
            fill: true,
            yAxisID: 'y',
            borderWidth: 3,
            pointRadius: 4,
            pointBackgroundColor: 'rgba(52, 152, 219, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointHoverRadius: 6,
          },
          {
            label: 'Profit ($)',
            data: profits,
            borderColor: 'rgba(46, 204, 113, 1)',
            backgroundColor: 'rgba(46, 204, 113, 0.2)',
            tension: 0.4,
            fill: true,
            yAxisID: 'y',
            borderWidth: 3,
            pointRadius: 4,
            pointBackgroundColor: 'rgba(46, 204, 113, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointHoverRadius: 6,
          },
          {
            label: 'Units Sold',
            data: units,
            borderColor: 'rgba(255, 159, 64, 1)',
            backgroundColor: 'rgba(255, 159, 64, 0.2)',
            tension: 0.4,
            fill: false,
            yAxisID: 'y1',
            borderDash: [8, 4],
            borderWidth: 3,
            pointRadius: 4,
            pointBackgroundColor: 'rgba(255, 159, 64, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointHoverRadius: 6,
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
            type: 'linear',
            display: true,
            position: 'left',
            beginAtZero: true,
            ticks: {
              callback: (v) => '$' + v.toLocaleString(),
            },
            title: {
              display: true,
              text: 'Revenue / Profit ($)',
            },
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            beginAtZero: true,
            grid: {
              drawOnChartArea: false,
            },
            title: {
              display: true,
              text: 'Units Sold',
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
                  if (context.datasetIndex < 2) {
                    label += '$' + context.parsed.y.toLocaleString();
                  } else {
                    label += context.parsed.y.toLocaleString() + ' units';
                  }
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

  // Calculate summary metrics
  const totalRevenue = data.reduce((sum, d) => sum + (d.revenue || 0), 0);
  const totalProfit = data.reduce((sum, d) => sum + (d.profit || 0), 0);
  const avgMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

  return (
    <div className="chart-container" style={{ gridColumn: '1 / -1' }}>
      <h2 className="chart-title">{title}</h2>
      <div className="chart-wrapper" style={{ height: '400px' }}>
        <canvas ref={canvasRef}></canvas>
      </div>
      <div style={{ 
        marginTop: '12px', 
        padding: '12px', 
        background: 'rgba(54, 162, 235, 0.05)', 
        borderRadius: '8px',
        fontSize: '14px',
        lineHeight: '1.6',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#333' }}>
          📊 Chart Explanation:
        </p>
        <p style={{ margin: '0 0 4px 0', color: '#555' }}>
          This time-series chart tracks your sales performance over time with three key metrics:
        </p>
        <ul style={{ margin: '8px 0', paddingLeft: '20px', color: '#555' }}>
          <li><strong>Revenue</strong> (blue area): Total sales income per day</li>
          <li><strong>Profit</strong> (teal area): Net earnings after costs per day</li>
          <li><strong>Units Sold</strong> (orange dashed): Number of items sold per day</li>
        </ul>
        <p style={{ margin: '8px 0 0 0', color: '#666', fontSize: '13px' }}>
          💡 <strong>Insight:</strong> Total revenue: <strong>${totalRevenue.toLocaleString()}</strong> | 
          Total profit: <strong>${totalProfit.toLocaleString()}</strong> | 
          Average margin: <strong>{avgMargin}%</strong>
        </p>
      </div>
    </div>
  );
};

export default TrendChart;
