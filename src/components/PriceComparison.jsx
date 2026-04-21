import { useState, useRef, useEffect } from "react";
import { Chart } from "chart.js/auto";
import axios from "axios";
import "./PriceComparison.css";

const PriceComparison = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // 🔹 Fetch product search results dynamically
  const searchProducts = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const response = await axios.get(`/api/products/search?q=${encodeURIComponent(query)}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  // 🔹 Compare product prices across platforms
  const compareProduct = async (productName) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/products/compare?product=${encodeURIComponent(productName)}`);
      const data = response.data;
      setComparison(data);
      setSearchResults([]);
      setSearchQuery(productName);
      renderChart(data);
    } catch (error) {
      console.error("Comparison error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Render comparison chart
  const renderChart = (data) => {
    if (!chartRef.current) return;
    if (chartInstance.current) chartInstance.current.destroy();

    const ctx = chartRef.current.getContext("2d");
    const platforms = data.comparisons.map((c) => c.platform);
    const prices = data.comparisons.map((c) => c.price);

    const colors = [
      "rgba(255, 99, 132, 0.8)",
      "rgba(54, 162, 235, 0.8)",
      "rgba(255, 206, 86, 0.8)",
      "rgba(75, 192, 192, 0.8)",
      "rgba(153, 102, 255, 0.8)",
    ];

    chartInstance.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels: platforms,
        datasets: [
          {
            label: "Price ($)",
            data: prices,
            backgroundColor: data.comparisons.map((c, i) =>
              c.isCheapest ? "rgba(76,175,80,0.8)" : colors[i % colors.length]
            ),
            borderColor: data.comparisons.map((c, i) =>
              c.isCheapest ? "rgba(76,175,80,1)" : colors[i % colors.length]
            ),
            borderWidth: 2,
            borderRadius: 8,
            hoverBackgroundColor: "rgba(76,175,80,0.9)",
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: `Price Comparison: ${data.productName}`,
            font: { size: 16, weight: "bold" },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { callback: (value) => "$" + value },
          },
        },
      },
    });
  };

  return (
    <div className="price-comparison-container">
      <h2 className="pc-title">🛒 Multi-Platform Price Comparison</h2>
      <p style={{ margin: "-10px 0 20px 0", color: "#666", fontSize: "14px" }}>
        Compare prices across Amazon, Flipkart, Walmart, Target, and eBay
      </p>

      {/* 🔍 Search Section */}
      <div className="search-section">
        <input
          type="text"
          className="search-input"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            searchProducts(e.target.value);
          }}
        />
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((result, index) => (
              <div
                key={index}
                className="search-result-item"
                onClick={() => compareProduct(result.productName)}
              >
                <span className="result-name">{result.productName}</span>
                <span className="result-platforms">{result.platforms} platforms</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🕒 Loading Indicator */}
      {loading && <div className="loading">Loading comparison...</div>}

      {/* 💰 Comparison Results */}
      {comparison && !loading && (
        <>
          <div className="cheapest-banner">
            <div className="banner-content">
              <span className="banner-icon">🎉</span>
              <div>
                <h3>Cheapest Found!</h3>
                <p>
                  <strong>{comparison.cheapest.platform}</strong> - $
                  {comparison.cheapest.price.toFixed(2)}
                  {comparison.cheapest.inStock ? " ✅ In Stock" : " ⚠️ Out of Stock"}
                </p>
              </div>
            </div>
          </div>

          <div className="comparison-grid">
            {comparison.comparisons.map((item, index) => (
              <div
                key={index}
                className={`platform-card ${item.isCheapest ? "cheapest" : ""}`}
              >
                {item.isCheapest && <div className="cheapest-badge">BEST DEAL</div>}
                <h3 className="platform-name">{item.platform}</h3>
                <div className="platform-price">${item.price.toFixed(2)}</div>
                <div className="platform-rating">⭐ {item.rating}/5</div>
                <div className="platform-stock">
                  {item.inStock ? "✅ In Stock" : "❌ Out of Stock"}
                </div>
                {!item.isCheapest && (
                  <div className="platform-savings">+${item.savings} more</div>
                )}
              </div>
            ))}
          </div>

          <div className="chart-container-pc">
            <canvas ref={chartRef}></canvas>
          </div>
        </>
      )}

      {/* 🧭 Placeholder Message */}
      {!comparison && !loading && (
        <div className="placeholder">
          <p>🔍 Search for a product to compare prices across platforms</p>
          <div className="example-searches">
            <p><strong>Try searching:</strong></p>
            <button onClick={() => compareProduct("iPhone 15 Pro 128GB")}>iPhone 15 Pro</button>
            <button onClick={() => compareProduct("MacBook Air M2")}>MacBook Air M2</button>
            <button onClick={() => compareProduct("Sony WH-1000XM5 Headphones")}>
              Sony Headphones
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceComparison;
