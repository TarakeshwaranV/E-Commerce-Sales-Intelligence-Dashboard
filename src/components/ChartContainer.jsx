import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import './ChartContainer.css';

Chart.register(...registerables);

const ChartContainer = ({ title, type, data, valueKey = 'totalRevenue' }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  
  // Determine chart height based on type
  const getChartHeight = () => {
    if (type === 'horizontalBar') return '400px';
    if (type === 'doughnut') return '350px';
    return '300px';
  };

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const ctx = canvasRef.current.getContext('2d');

    // Destroy previous chart instance
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const labels = data.map(item => item._id || item.name);
    const values = data.map(item => (item[valueKey] ?? item.totalRevenue ?? item.revenue ?? 0));

    // Beautiful gradient color palette
    const colors = [
      'rgba(255, 99, 132, 0.8)',   // Pink-red
      'rgba(54, 162, 235, 0.8)',   // Blue
      'rgba(255, 206, 86, 0.8)',   // Yellow
      'rgba(75, 192, 192, 0.8)',   // Teal
      'rgba(153, 102, 255, 0.8)',  // Purple
      'rgba(255, 159, 64, 0.8)',   // Orange
      'rgba(231, 76, 60, 0.8)',    // Red
      'rgba(46, 204, 113, 0.8)',   // Green
      'rgba(52, 152, 219, 0.8)',   // Light blue
      'rgba(155, 89, 182, 0.8)'    // Violet
    ];
    
    const borderColors = [
      'rgba(255, 99, 132, 1)',
      'rgba(54, 162, 235, 1)',
      'rgba(255, 206, 86, 1)',
      'rgba(75, 192, 192, 1)',
      'rgba(153, 102, 255, 1)',
      'rgba(255, 159, 64, 1)',
      'rgba(231, 76, 60, 1)',
      'rgba(46, 204, 113, 1)',
      'rgba(52, 152, 219, 1)',
      'rgba(155, 89, 182, 1)'
    ];

    // Determine label based on valueKey
    let datasetLabel = 'Revenue ($)';
    if (valueKey === 'avgPrice') datasetLabel = 'Average Price ($)';
    else if (valueKey === 'totalProfit') datasetLabel = 'Profit ($)';

    let chartConfig = {
      type: type === 'horizontalBar' ? 'bar' : type,
      data: {
        labels: labels,
        datasets: [{
          label: datasetLabel,
          data: values,
          backgroundColor: type === 'doughnut' ? colors : colors.slice(0, values.length),
          borderColor: type === 'doughnut' ? borderColors : borderColors.slice(0, values.length),
          borderWidth: 2,
          borderRadius: type !== 'doughnut' ? 6 : 0,
          hoverBorderWidth: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: type === 'doughnut',
            position: 'bottom',
          },
          title: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed.y !== null || context.parsed !== null) {
                  const value = type === 'doughnut' ? context.parsed : context.parsed.y;
                  label += '$' + value.toLocaleString();
                }
                return label;
              }
            }
          }
        },
        scales: type !== 'doughnut' ? {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '$' + value.toLocaleString();
              }
            }
          }
        } : {}
      }
    };

    // Horizontal bar specific config
    if (type === 'horizontalBar') {
      chartConfig.options.indexAxis = 'y';
      // Fix the x-axis for horizontal bars
      chartConfig.options.scales = {
        x: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '$' + value.toLocaleString();
            }
          },
          title: {
            display: true,
            text: valueKey === 'avgPrice' ? 'Average Price ($)' : 'Amount ($)',
          }
        },
        y: {
          ticks: {
            autoSkip: false,
            font: {
              size: 11
            }
          }
        }
      };
    }

    chartRef.current = new Chart(ctx, chartConfig);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [data, type]);

  // Generate explanation based on chart type
  const getExplanation = () => {
    if (!data || data.length === 0) return null;
    
    const values = data.map(item => (item[valueKey] ?? item.totalRevenue ?? item.revenue ?? 0));
    const total = values.reduce((sum, val) => sum + val, 0);
    const topItem = data[0];
    const topValue = values[0];
    const topPercentage = total > 0 ? ((topValue / total) * 100).toFixed(1) : 0;

    if (type === 'doughnut') {
      return (
        <p style={{ margin: '0', color: '#555' }}>
          This chart shows the distribution of revenue across different categories. 
          <strong> {topItem._id || topItem.name}</strong> leads with <strong>${topValue.toLocaleString()}</strong> 
          (<strong>{topPercentage}%</strong> of total).
        </p>
      );
    } else if (type === 'bar' || type === 'horizontalBar') {
      const chartType = valueKey === 'avgPrice' ? 'products by price' : 'revenue by region';
      return (
        <p style={{ margin: '0', color: '#555' }}>
          This bar chart compares {chartType}. 
          <strong> {topItem._id || topItem.name}</strong> tops the list with 
          <strong> ${topValue.toLocaleString()}</strong>.
        </p>
      );
    }
    return null;
  };

  return (
    <div className="chart-container">
      <h2 className="chart-title">{title}</h2>
      <div className="chart-wrapper" style={{ height: getChartHeight() }}>
        <canvas ref={canvasRef}></canvas>
      </div>
      {data && data.length > 0 && (
        <div style={{ 
          marginTop: '12px', 
          padding: '12px', 
          background: 'rgba(75, 192, 192, 0.05)', 
          borderRadius: '8px',
          fontSize: '14px',
          lineHeight: '1.6',
        }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#333' }}>
            📊 Chart Explanation:
          </p>
          {getExplanation()}
        </div>
      )}
    </div>
  );
};

export default ChartContainer;
