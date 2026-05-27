import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, TrendingUp, Loader2, Sparkles } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const KuberChat = ({ marketData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '🙏 Namaste! I am Kuber, your AI investment advisor. I can help you make smart investment decisions based on real-time market data. Try asking me:\n\n• "I have ₹10,000, where should I invest?"\n• "Should I invest in gold or stocks right now?"\n• "What is a good portfolio for beginners?"\n\nHow can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const sessionId = useRef(`session-${Date.now()}`);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/kuber/ask`, {
        question: input,
        market_data: marketData,
        session_id: sessionId.current
      });

      const aiMessage = {
        role: 'assistant',
        content: response.data.advice,
        allocation: response.data.allocation,
        risk_level: response.data.risk_level,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error asking Kuber:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'I apologize, I encountered an error. Please try again in a moment. 🙏',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Chat Bubble Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          data-testid="kuber-chat-btn"
          className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-2xl hover:scale-110 transition-all duration-300 glow-cyan"
          aria-label="Open Kuber AI Chat"
        >
          <div className="relative">
            <MessageCircle className="w-7 h-7" />
            <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] glass rounded-2xl shadow-2xl flex flex-col fade-in" data-testid="kuber-chat-window">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-gradient-to-r from-cyan-500/20 to-purple-600/20 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl">
                  👑
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900"></div>
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">Kuber AI</h3>
                <p className="text-xs text-cyan-400">Investment Advisor</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              data-testid="kuber-close-btn"
              className="p-2 rounded-lg hover:bg-white/10 transition-all"
              aria-label="Close chat"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="kuber-messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                      : 'bg-white/10 text-white border border-white/20'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  
                  {/* Allocation Chart */}
                  {msg.allocation && (
                    <div className="mt-3 p-3 bg-black/20 rounded-lg">
                      <p className="text-xs font-semibold mb-2 text-cyan-400">💼 Suggested Allocation:</p>
                      <div className="space-y-2">
                        {Object.entries(msg.allocation).map(([asset, percentage]) => (
                          <div key={asset}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="capitalize">{asset}</span>
                              <span className="font-bold">{percentage}%</span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Risk Level */}
                  {msg.risk_level && (
                    <div className="mt-2 inline-block">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          msg.risk_level === 'High'
                            ? 'bg-red-500/20 text-red-400'
                            : msg.risk_level === 'Medium'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-green-500/20 text-green-400'
                        }`}
                      >
                        🎯 {msg.risk_level} Risk
                      </span>
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-400 mt-2">
                    {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 p-3 rounded-2xl border border-white/20">
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Kuber is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask Kuber about investments..."
                data-testid="kuber-input"
                disabled={loading}
                rows={2}
                className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition-all resize-none"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                data-testid="kuber-send-btn"
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Powered by Claude Sonnet 4.6 | Real-time market data
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default KuberChat;
