import { useState, useEffect } from 'react';
import { ArrowLeftRight, TrendingUp, Loader2 } from 'lucide-react';
import axios from 'axios';

const Currency = () => {
  const [activeTab, setActiveTab] = useState('converter');
  const [amount, setAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState('INR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comparisonData, setComparisonData] = useState([]);
  const [loadingComparison, setLoadingComparison] = useState(false);

  const currencies = [
    { code: 'USD', name: 'US Dollar', flag: 'us' },
    { code: 'INR', name: 'Indian Rupee', flag: 'in' },
    { code: 'EUR', name: 'Euro', flag: 'eu' },
    { code: 'GBP', name: 'British Pound', flag: 'gb' },
    { code: 'JPY', name: 'Japanese Yen', flag: 'jp' },
    { code: 'CAD', name: 'Canadian Dollar', flag: 'ca' },
    { code: 'AUD', name: 'Australian Dollar', flag: 'au' },
    { code: 'MXN', name: 'Mexican Peso', flag: 'mx' },
  ];

  const handleConvert = async () => {
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`
      );
      const rate = response.data.rates[toCurrency];
      const convertedAmount = (amount * rate).toFixed(2);
      setResult({ from: amount, to: convertedAmount, fromCurrency, toCurrency, rate });
    } catch (error) {
      console.error('Conversion error:', error);
      alert('Error fetching exchange rates. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setResult(null);
  };

  const fetchComparisonData = async () => {
    setLoadingComparison(true);
    try {
      const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD');
      const rates = response.data.rates;
      
      const symbols = ['INR', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'MXN', 'CNY'];
      const data = symbols.map((symbol) => {
        const rate = rates[symbol];
        let strength = 100 - (rate > 100 ? 90 : rate * 5);
        if (strength < 10) strength = 15;
        
        const currency = currencies.find(c => c.code === symbol) || { code: symbol, name: symbol, flag: symbol.substring(0, 2).toLowerCase() };
        
        return {
          code: symbol,
          name: currency.name,
          flag: currency.flag,
          rate: rate.toFixed(2),
          strength,
        };
      });
      
      setComparisonData(data);
    } catch (error) {
      console.error('Error fetching comparison data:', error);
    } finally {
      setLoadingComparison(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'comparison') {
      fetchComparisonData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 fade-in">
          <h1 className="text-5xl font-bold mb-4" data-testid="currency-title">
            <span className="gradient-text-cyber">💱 Currency Exchange</span>
          </h1>
          <p className="text-gray-400 text-lg">Real-time exchange rates from around the world</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 glass p-2 rounded-xl" data-testid="currency-tabs">
          <button
            onClick={() => setActiveTab('converter')}
            data-testid="tab-converter"
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
              activeTab === 'converter'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            SIMPLE CONVERT
          </button>
          <button
            onClick={() => setActiveTab('comparison')}
            data-testid="tab-comparison"
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
              activeTab === 'comparison'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            CURRENCY COMPARISON
          </button>
        </div>

        {/* Converter Tab */}
        {activeTab === 'converter' && (
          <div className="glass p-8 rounded-2xl fade-in" data-testid="converter-section">
            <h2 className="text-3xl font-bold text-white mb-6">💱 Currency Converter</h2>
            
            {/* Amount Input */}
            <div className="mb-6">
              <label className="block text-gray-300 mb-2 font-medium">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                data-testid="amount-input"
                className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white text-xl focus:outline-none focus:border-cyan-500 transition-all duration-300"
              />
            </div>

            {/* Currency Selection */}
            <div className="grid md:grid-cols-3 gap-4 mb-6 items-center">
              {/* From */}
              <div>
                <label className="block text-gray-300 mb-2 font-medium">From</label>
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  data-testid="from-currency"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all duration-300"
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center md:mt-6">
                <button
                  onClick={handleSwap}
                  data-testid="swap-btn"
                  className="p-4 rounded-full glass-light hover:bg-white/20 transition-all duration-300 hover:rotate-180"
                  title="Swap currencies"
                >
                  <ArrowLeftRight className="w-6 h-6 text-cyan-400" />
                </button>
              </div>

              {/* To */}
              <div>
                <label className="block text-gray-300 mb-2 font-medium">To</label>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  data-testid="to-currency"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all duration-300"
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Convert Button */}
            <button
              onClick={handleConvert}
              disabled={loading}
              data-testid="convert-btn"
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Converting...
                </>
              ) : (
                'Convert Now'
              )}
            </button>

            {/* Result */}
            {result && (
              <div className="mt-8 p-6 bg-gradient-to-r from-cyan-500/20 to-purple-600/20 border border-cyan-500/30 rounded-xl fade-in" data-testid="conversion-result">
                <div className="text-center">
                  <p className="text-gray-300 mb-2">
                    <span className="text-cyan-400 font-semibold text-xl">
                      {result.from} {result.fromCurrency}
                    </span>
                  </p>
                  <div className="text-5xl font-bold text-white my-4" data-testid="converted-amount">
                    {result.to} {result.toCurrency}
                  </div>
                  <p className="text-sm text-gray-400">
                    Exchange Rate: 1 {result.fromCurrency} = {result.rate.toFixed(4)} {result.toCurrency}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Comparison Tab */}
        {activeTab === 'comparison' && (
          <div className="glass p-8 rounded-2xl fade-in" data-testid="comparison-section">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-8 h-8 text-cyan-400" />
              <h2 className="text-3xl font-bold text-white">📈 Market Strength</h2>
            </div>

            {loadingComparison ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
                <span className="ml-3 text-gray-400">Fetching live data...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {comparisonData.map((currency, index) => (
                  <div
                    key={currency.code}
                    className={`flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-all duration-300 fade-in stagger-${index + 1}`}
                    data-testid={`comparison-item-${currency.code}`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <img
                        src={`https://flagcdn.com/${currency.flag}.svg`}
                        alt={currency.code}
                        className="w-10 h-10 rounded-full object-cover border border-white/20"
                      />
                      <div>
                        <div className="font-bold text-white text-lg">{currency.code}</div>
                        <div className="text-sm text-gray-400">{currency.name}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex-1">
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 transition-all duration-1000 ease-out"
                            style={{ width: `${currency.strength}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right min-w-[100px]">
                        <div className="font-bold text-white">{currency.rate}</div>
                        <div className="text-xs text-gray-400">per USD</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="text-center text-gray-500 mt-8 text-sm">
              Global currency performance against USD (Real-time)
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Currency;
