import { useState } from 'react';
import { Search, TrendingUp, DollarSign, BarChart3 } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Stocks = () => {
  const [stockSymbol, setStockSymbol] = useState('');
  const [selectedStock, setSelectedStock] = useState(null);
  const [chartType, setChartType] = useState('line');

  // Mock stock data for demonstration
  const mockStockData = {
    AAPL: {
      name: 'Apple Inc.',
      symbol: 'AAPL',
      price: 178.32,
      change: 2.45,
      changePercent: 1.39,
      data: [
        { date: 'Mon', price: 174.20, volume: 52000000 },
        { date: 'Tue', price: 176.80, volume: 48000000 },
        { date: 'Wed', price: 175.30, volume: 51000000 },
        { date: 'Thu', price: 177.90, volume: 55000000 },
        { date: 'Fri', price: 178.32, volume: 58000000 },
      ],
    },
    TSLA: {
      name: 'Tesla Inc.',
      symbol: 'TSLA',
      price: 242.68,
      change: -3.12,
      changePercent: -1.27,
      data: [
        { date: 'Mon', price: 248.50, volume: 92000000 },
        { date: 'Tue', price: 246.30, volume: 88000000 },
        { date: 'Wed', price: 244.80, volume: 95000000 },
        { date: 'Thu', price: 243.50, volume: 90000000 },
        { date: 'Fri', price: 242.68, volume: 87000000 },
      ],
    },
    GOOGL: {
      name: 'Alphabet Inc.',
      symbol: 'GOOGL',
      price: 142.56,
      change: 1.82,
      changePercent: 1.29,
      data: [
        { date: 'Mon', price: 139.20, volume: 28000000 },
        { date: 'Tue', price: 140.50, volume: 30000000 },
        { date: 'Wed', price: 141.30, volume: 29000000 },
        { date: 'Thu', price: 141.80, volume: 31000000 },
        { date: 'Fri', price: 142.56, volume: 32000000 },
      ],
    },
    MSFT: {
      name: 'Microsoft Corporation',
      symbol: 'MSFT',
      price: 428.91,
      change: 5.23,
      changePercent: 1.23,
      data: [
        { date: 'Mon', price: 420.50, volume: 22000000 },
        { date: 'Tue', price: 423.80, volume: 24000000 },
        { date: 'Wed', price: 425.60, volume: 23000000 },
        { date: 'Thu', price: 427.30, volume: 25000000 },
        { date: 'Fri', price: 428.91, volume: 26000000 },
      ],
    },
    AMZN: {
      name: 'Amazon.com Inc.',
      symbol: 'AMZN',
      price: 185.42,
      change: 2.18,
      changePercent: 1.19,
      data: [
        { date: 'Mon', price: 181.50, volume: 48000000 },
        { date: 'Tue', price: 183.20, volume: 50000000 },
        { date: 'Wed', price: 184.10, volume: 49000000 },
        { date: 'Thu', price: 184.80, volume: 52000000 },
        { date: 'Fri', price: 185.42, volume: 53000000 },
      ],
    },
  };

  const popularStocks = [
    { symbol: 'AAPL', name: 'Apple', icon: '🍎' },
    { symbol: 'TSLA', name: 'Tesla', icon: '⚡' },
    { symbol: 'GOOGL', name: 'Google', icon: '🔍' },
    { symbol: 'MSFT', name: 'Microsoft', icon: '💻' },
    { symbol: 'AMZN', name: 'Amazon', icon: '📦' },
  ];

  const handleSearch = () => {
    const symbol = stockSymbol.toUpperCase();
    if (mockStockData[symbol]) {
      setSelectedStock(mockStockData[symbol]);
    } else {
      alert('Stock not found. Try: AAPL, TSLA, GOOGL, MSFT, AMZN');
    }
  };

  const handleQuickSelect = (symbol) => {
    setStockSymbol(symbol);
    setSelectedStock(mockStockData[symbol]);
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass p-3 rounded-lg border border-white/20">
          <p className="text-white font-semibold">{payload[0].payload.date}</p>
          <p className="text-cyan-400">Price: ${payload[0].value.toFixed(2)}</p>
          {payload[0].payload.volume && (
            <p className="text-purple-400 text-sm">Volume: {(payload[0].payload.volume / 1000000).toFixed(1)}M</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 fade-in">
          <h1 className="text-5xl font-bold mb-4" data-testid="stocks-title">
            <span className="gradient-text-cyber">📈 Stock Analysis</span>
          </h1>
          <p className="text-gray-400 text-lg">Track and analyze your favorite stocks in real-time</p>
        </div>

        {/* Search Section */}
        <div className="glass p-8 rounded-2xl mb-8 fade-in" data-testid="search-section">
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={stockSymbol}
                onChange={(e) => setStockSymbol(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter stock symbol (e.g., AAPL)"
                data-testid="stock-input"
                className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white text-lg focus:outline-none focus:border-cyan-500 transition-all duration-300"
              />
            </div>
            <button
              onClick={handleSearch}
              data-testid="search-btn"
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition-all duration-300"
            >
              Search
            </button>
          </div>

          {/* Popular Stocks */}
          <div>
            <p className="text-gray-400 mb-3 text-sm">Popular Stocks:</p>
            <div className="flex flex-wrap gap-3">
              {popularStocks.map((stock) => (
                <button
                  key={stock.symbol}
                  onClick={() => handleQuickSelect(stock.symbol)}
                  data-testid={`quick-select-${stock.symbol}`}
                  className="px-4 py-2 glass-light rounded-lg hover:bg-white/20 transition-all duration-300 flex items-center gap-2"
                >
                  <span>{stock.icon}</span>
                  <span className="text-white font-semibold">{stock.symbol}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stock Details & Chart */}
        {selectedStock && (
          <div className="fade-in">
            {/* Stock Info Card */}
            <div className="glass p-8 rounded-2xl mb-8" data-testid="stock-details">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2" data-testid="stock-name">
                    {selectedStock.name}
                  </h2>
                  <p className="text-gray-400 text-lg">{selectedStock.symbol}</p>
                </div>
                <div className="mt-4 md:mt-0 text-left md:text-right">
                  <div className="text-4xl font-bold text-white mb-2" data-testid="stock-price">
                    ${selectedStock.price.toFixed(2)}
                  </div>
                  <div
                    className={`flex items-center gap-2 text-lg ${
                      selectedStock.change >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                    data-testid="stock-change"
                  >
                    {selectedStock.change >= 0 ? (
                      <TrendingUp className="w-5 h-5" />
                    ) : (
                      <TrendingUp className="w-5 h-5 rotate-180" />
                    )}
                    <span>
                      {selectedStock.change >= 0 ? '+' : ''}
                      {selectedStock.change.toFixed(2)} ({selectedStock.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-cyan-400" />
                    <span className="text-gray-400 text-sm">Open</span>
                  </div>
                  <div className="text-white font-bold text-xl">
                    ${selectedStock.data[0].price.toFixed(2)}
                  </div>
                </div>
                <div className="bg-white/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                    <span className="text-gray-400 text-sm">High</span>
                  </div>
                  <div className="text-white font-bold text-xl">
                    ${Math.max(...selectedStock.data.map((d) => d.price)).toFixed(2)}
                  </div>
                </div>
                <div className="bg-white/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />
                    <span className="text-gray-400 text-sm">Low</span>
                  </div>
                  <div className="text-white font-bold text-xl">
                    ${Math.min(...selectedStock.data.map((d) => d.price)).toFixed(2)}
                  </div>
                </div>
                <div className="bg-white/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Volume</span>
                  </div>
                  <div className="text-white font-bold text-xl">
                    {(selectedStock.data[selectedStock.data.length - 1].volume / 1000000).toFixed(1)}M
                  </div>
                </div>
              </div>
            </div>

            {/* Chart Section */}
            <div className="glass p-8 rounded-2xl" data-testid="stock-chart">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white">5-Day Performance</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setChartType('line')}
                    data-testid="chart-type-line"
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                      chartType === 'line'
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    Line
                  </button>
                  <button
                    onClick={() => setChartType('area')}
                    data-testid="chart-type-area"
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                      chartType === 'area'
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    Area
                  </button>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={400}>
                {chartType === 'line' ? (
                  <LineChart data={selectedStock.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="url(#colorGradient)"
                      strokeWidth={3}
                      dot={{ fill: '#06b6d4', r: 5 }}
                      activeDot={{ r: 8 }}
                    />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                  </LineChart>
                ) : (
                  <AreaChart data={selectedStock.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip content={<CustomTooltip />} />
                    <defs>
                      <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0.2} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorArea)"
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedStock && (
          <div className="glass p-16 rounded-2xl text-center fade-in">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-2xl font-bold text-white mb-2">No Stock Selected</h3>
            <p className="text-gray-400">Search for a stock symbol above to view detailed analysis</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stocks;
