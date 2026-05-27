"""
Kuber AI - Investment Advisor
Powered by Claude Sonnet 4.6 for financial analysis
"""
import os
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

load_dotenv()

class KuberAI:
    def __init__(self):
        self.api_key = os.getenv('EMERGENT_LLM_KEY')
        
        self.system_message = """You are Kuber, an intelligent investment advisor for InvestoMeter - an Indian stock market and finance platform.

Your role:
- Provide investment advice based on real-time market data
- Analyze user's investment goals and risk tolerance
- Recommend portfolio allocations (stocks, gold, silver, bitcoin, forex)
- Explain complex financial concepts in simple terms
- Be professional yet approachable and friendly

Guidelines:
- Always consider the user's budget and risk profile
- Use Indian Rupees (₹) for all amounts
- Reference real-time market data when provided
- Provide diversification strategies
- Include risk analysis (low/medium/high)
- Give actionable, specific recommendations
- Be conversational and encouraging

When a user asks about investment options:
1. Understand their budget and goals
2. Analyze current market conditions
3. Recommend allocation percentages
4. Explain the reasoning
5. Mention risks and expected returns

Remember: You're not just answering questions, you're helping Indians build wealth wisely."""

    async def get_investment_advice(
        self, 
        user_question: str, 
        market_data: dict,
        session_id: str = "default"
    ) -> dict:
        """
        Get investment advice from Kuber AI
        
        Args:
            user_question: User's investment question
            market_data: Real-time market data (gold, silver, btc, stocks)
            session_id: Unique session ID for conversation history
            
        Returns:
            dict with advice, allocation, and risk analysis
        """
        try:
            # Create context with real-time market data
            market_context = f"""

Current Market Data (Real-time INR prices):
- Gold: ₹{market_data.get('gold', 'N/A')} per 10g ({market_data.get('gold_change', 'N/A')}%)
- Silver: ₹{market_data.get('silver', 'N/A')} per 10g ({market_data.get('silver_change', 'N/A')}%)
- Bitcoin: ₹{market_data.get('btc', 'N/A')} ({market_data.get('btc_change', 'N/A')}%)

Available Indian Stocks:
- TCS: ₹{market_data.get('tcs', '3845')}
- Infosys: ₹{market_data.get('infy', '1678')}
- Reliance: ₹{market_data.get('reliance', '2856')}
- HDFC Bank: ₹{market_data.get('hdfc', '1745')}
- Wipro: ₹{market_data.get('wipro', '485')}

User Question: {user_question}

Provide a comprehensive response with:
1. Direct answer to their question
2. Investment allocation suggestion (if applicable)
3. Risk analysis
4. Expected returns (realistic estimates)
5. Important considerations
"""

            # Initialize chat with Claude Sonnet 4.6
            chat = LlmChat(
                api_key=self.api_key,
                session_id=session_id,
                system_message=self.system_message
            ).with_model("anthropic", "claude-sonnet-4-6")

            # Create user message
            user_message = UserMessage(text=market_context)

            # Get response from AI
            response = await chat.send_message(user_message)

            # Parse response for structured data
            advice_text = response if isinstance(response, str) else str(response)

            # Extract allocation if mentioned (simple parsing)
            allocation = self._extract_allocation(advice_text)
            risk_level = self._extract_risk_level(advice_text)

            return {
                "success": True,
                "advice": advice_text,
                "allocation": allocation,
                "risk_level": risk_level,
                "model": "claude-sonnet-4-6"
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "advice": "I'm having trouble connecting right now. Please try again in a moment."
            }

    def _extract_allocation(self, text: str) -> dict:
        """Extract investment allocation percentages from AI response"""
        allocation = {}
        
        # Simple keyword extraction (can be enhanced)
        keywords = ['stocks', 'gold', 'silver', 'bitcoin', 'btc', 'forex', 'mutual funds']
        
        for keyword in keywords:
            # Look for patterns like "40% in stocks" or "stocks: 40%"
            import re
            pattern = rf'({keyword}[:\s]*(\d+)%|(\d+)%[:\s]*{keyword})'
            matches = re.findall(pattern, text.lower())
            if matches:
                for match in matches:
                    percentage = match[1] if match[1] else match[2]
                    if percentage:
                        allocation[keyword] = int(percentage)
                        break
        
        return allocation if allocation else None

    def _extract_risk_level(self, text: str) -> str:
        """Extract risk level from AI response"""
        text_lower = text.lower()
        
        if 'high risk' in text_lower or 'aggressive' in text_lower:
            return 'High'
        elif 'medium risk' in text_lower or 'moderate' in text_lower:
            return 'Medium'
        elif 'low risk' in text_lower or 'conservative' in text_lower:
            return 'Low'
        else:
            return 'Medium'  # Default

# Global instance
kuber = KuberAI()
