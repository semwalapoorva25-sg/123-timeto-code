import { useState, useEffect } from 'react';
import { Search, TrendingUp, DollarSign, BarChart3, Loader2 } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Stocks = () => {
  const [stockSymbol, setStockSymbol] = useState('');
  const [selectedStock, setSelectedStock] = useState(null);
  const [chartType, setChartType] = useState('line');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mock stock data for Indian stocks (BSE/NSE)
  const mockStockData = {
    TCS: {
      name: 'Tata Consultancy Services',
      symbol: 'TCS',
      price: 3845.50,
      change: 45.30,
      changePercent: 1.19,
      data: [
        { date: 'Mon', price: 3780.20, volume: 2400000 },
        { date: 'Tue', price: 3810.50, volume: 2200000 },
        { date: 'Wed', price: 3795.30, volume: 2500000 },
        { date: 'Thu', price: 3825.80, volume: 2600000 },
        { date: 'Fri', price: 3845.50, volume: 2800000 },
      ],
    },
    INFY: {
      name: 'Infosys Limited',
      symbol: 'INFY',
      price: 1678.25,
      change: -12.50,
      changePercent: -0.74,
      data: [
        { date: 'Mon', price: 1695.80, volume: 4200000 },
        { date: 'Tue', price: 1688.40, volume: 4000000 },
        { date: 'Wed', price: 1682.60, volume: 4300000 },
        { date: 'Thu', price: 1685.50, volume: 4100000 },
        { date: 'Fri', price: 1678.25, volume: 3900000 },
      ],
    },
    RELIANCE: {
      name: 'Reliance Industries Ltd',
      symbol: 'RELIANCE',
      price: 2856.70,
      change: 38.60,
      changePercent: 1.37,
      data: [
        { date: 'Mon', price: 2805.50, volume: 8800000 },
        { date: 'Tue', price: 2820.80, volume: 9200000 },
        { date: 'Wed', price: 2838.40, volume: 8900000 },
        { date: 'Thu', price: 2845.60, volume: 9500000 },
        { date: 'Fri', price: 2856.70, volume: 9800000 },
      ],
    },
    HDFCBANK: {
      name: 'HDFC Bank Limited',
      symbol: 'HDFCBANK',
      price: 1745.30,
      change: 22.80,
      changePercent: 1.32,
      data: [
        { date: 'Mon', price: 1710.50, volume: 5200000 },
        { date: 'Tue', price: 1725.80, volume: 5400000 },
        { date: 'Wed', price: 1732.40, volume: 5100000 },
        { date: 'Thu', price: 1738.60, volume: 5600000 },
        { date: 'Fri', price: 1745.30, volume: 5800000 },
      ],
    },
    WIPRO: {
      name: 'Wipro Limited',
      symbol: 'WIPRO',
      price: 485.60,
      change: 8.40,
      changePercent: 1.76,
      data: [
        { date: 'Mon', price: 472.50, volume: 3100000 },
        { date: 'Tue', price: 476.80, volume: 2900000 },
        { date: 'Wed', price: 480.20, volume: 3200000 },
        { date: 'Thu', price: 482.50, volume: 3300000 },
        { date: 'Fri', price: 485.60, volume: 3500000 },
      ],
    },
  };

  const popularStocks = [
    { symbol: 'TCS', name: 'TCS', icon: '💼', nseSymbol: 'TCS.NS' },
    { symbol: 'INFY', name: 'Infosys', icon: '💻', nseSymbol: 'INFY.NS' },
    { symbol: 'RELIANCE', name: 'Reliance', icon: '⛽', nseSymbol: 'RELIANCE.NS' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank', icon: '🏦', nseSymbol: 'HDFCBANK.NS' },
    { symbol: 'WIPRO', name: 'Wipro', icon: '🖥️', nseSymbol: 'WIPRO.NS' },
  ];

  // Fetch real stock data from Indian Stock Market API
  const fetchRealStockData = async (symbol) => {
    setLoading(true);
    setError('');
    
    try {
      // Find the NSE symbol
      const stock = popularStocks.find(s => s.symbol === symbol);
      const nseSymbol = stock ? stock.nseSymbol : `${symbol}.NS`;
      
      // Fetch from Indian Stock Market API (Free, no key needed!)
      const response = await fetch(`https://indian-stock-exchange-api2.p.rapidapi.com/stock?name=${symbol}`, {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': 'DEMO', // Using demo mode
          'X-RapidAPI-Host': 'indian-stock-exchange-api2.p.rapidapi.com'
        }
      });

      if (!response.ok) {
        // Fallback to Yahoo Finance proxy
        const fallbackResponse = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${nseSymbol}?interval=1d&range=5d`);
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData.chart && fallbackData.chart.result && fallbackData.chart.result[0]) {
          const result = fallbackData.chart.result[0];
          const meta = result.meta;
          const quotes = result.indicators.quote[0];
          const timestamps = result.timestamp;
          
          // Get last 5 days of data
          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
          const chartData = timestamps.slice(-5).map((timestamp, index) => ({
            date: days[index] || `Day ${index + 1}`,
            price: quotes.close[timestamps.length - 5 + index],
            volume: quotes.volume[timestamps.length - 5 + index]
          }));

          const currentPrice = meta.regularMarketPrice;
          const previousClose = meta.chartPreviousClose;
          const change = currentPrice - previousClose;
          const changePercent = (change / previousClose) * 100;

          setSelectedStock({
            name: stock ? stock.name : symbol,
            symbol: symbol,
            price: currentPrice,
            change: change,
            changePercent: changePercent,
            data: chartData
          });
          setLoading(false);
          return;
        }
      }

      const data = await response.json();
      // Process the API response
      setSelectedStock(data);
      setLoading(false);
      
    } catch (err) {
      console.error('Error fetching stock data:', err);
      setError('Unable to fetch real-time data. Showing demo data.');
      // Use mock data as fallback
      setSelectedStock(mockStockData[symbol] || null);
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const symbol = stockSymbol.toUpperCase();
    if (symbol) {
      fetchRealStockData(symbol);
    } else {
      alert('Please enter a stock symbol');
    }
  };

  const handleQuickSelect = (symbol) => {
    setStockSymbol(symbol);
    fetchRealStockData(symbol);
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
            <span className="gradient-text-cyber">📈 Indian Stock Market</span>
          </h1>
          <p className="text-gray-400 text-lg">Track and analyze BSE/NSE stocks in real-time (INR)</p>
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
                placeholder="Enter stock symbol (e.g., TCS, INFY, RELIANCE)"
                data-testid="stock-input"
                className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white text-lg focus:outline-none focus:border-cyan-500 transition-all duration-300"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              data-testid="search-btn"
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Loading...
                </>
              ) : (
                'Search'
              )}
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

        {/* Error Message */}
        {error && (
          <div className="glass p-4 rounded-xl mb-8 border border-yellow-500/50 bg-yellow-500/10">
            <p className="text-yellow-400 text-center">{error}</p>
          </div>
        )}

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
                    ₹{selectedStock.price.toFixed(2)}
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
                      ₹{selectedStock.change.toFixed(2)} ({selectedStock.changePercent.toFixed(2)}%)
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
                    ₹{selectedStock.data[0].price.toFixed(2)}
                  </div>
                </div>
                <div className="bg-white/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                    <span className="text-gray-400 text-sm">High</span>
                  </div>
                  <div className="text-white font-bold text-xl">
                    ₹{Math.max(...selectedStock.data.map((d) => d.price)).toFixed(2)}
                  </div>
                </div>
                <div className="bg-white/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />
                    <span className="text-gray-400 text-sm">Low</span>
                  </div>
                  <div className="text-white font-bold text-xl">
                    ₹{Math.min(...selectedStock.data.map((d) => d.price)).toFixed(2)}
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
