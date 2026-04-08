import { BrowserRouter, Routes, Route } from 'react-router-dom';
import '@/App.css';
import Navbar from '@/components/Navbar';
import Home from '@/pages/Home';
import Currency from '@/pages/Currency';
import Stocks from '@/pages/Stocks';

function App() {
  return (
    <div className="App min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/currency" element={<Currency />} />
          <Route path="/stocks" element={<Stocks />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
