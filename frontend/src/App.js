import { BrowserRouter, Routes, Route } from 'react-router-dom';
import '@/App.css';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import KuberChat from '@/components/KuberChat';
import Home from '@/pages/Home';
import Currency from '@/pages/Currency';
import Stocks from '@/pages/Stocks';

function App() {
  const [marketData, setMarketData] = useState({
    gold: '0',
    silver: '0',
    btc: '0',
    gold_change: '0',
    silver_change: '0',
    btc_change: '0'
  });

  // Fetch real-time market data for Kuber
  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        // Fetch Bitcoin
        const btcResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=inr');
        const btcData = await btcResponse.json();
        const btcPrice = btcData.bitcoin?.inr || 0;

        // Fetch USD to INR
        const metalResponse = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const metalData = await metalResponse.json();
        const inrRate = metalData.rates.INR;

        // Calculate gold and silver prices
        const goldUSD = 2350;
        const silverUSD = 28;
        const goldPer10g = (goldUSD * inrRate / 31.1035) * 10;
        const silverPer10g = (silverUSD * inrRate / 31.1035) * 10;

        setMarketData({
          gold: goldPer10g.toFixed(0),
          silver: silverPer10g.toFixed(0),
          btc: btcPrice.toFixed(0),
          gold_change: '1.2',
          silver_change: '-0.5',
          btc_change: '3.5',
          tcs: '3845',
          infy: '1678',
          reliance: '2856',
          hdfc: '1745',
          wipro: '485'
        });
      } catch (error) {
        console.error('Error fetching market data:', error);
      }
    };

    fetchMarketData();
    const interval = setInterval(fetchMarketData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="App min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/currency" element={<Currency />} />
          <Route path="/stocks" element={<Stocks />} />
        </Routes>
        
        {/* Kuber AI Chat - Available on all pages */}
        <KuberChat marketData={marketData} />
      </BrowserRouter>
    </div>
  );
}

export default App;
