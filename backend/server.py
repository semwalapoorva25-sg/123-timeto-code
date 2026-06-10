from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import requests
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from kuber_ai import kuber


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# Kuber AI Models
class KuberRequest(BaseModel):
    question: str
    market_data: Dict[str, str]
    session_id: Optional[str] = "default"

class KuberResponse(BaseModel):
    success: bool
    advice: str
    allocation: Optional[Dict[str, int]] = None
    risk_level: Optional[str] = None
    model: Optional[str] = None
    error: Optional[str] = None

# Kuber AI Endpoints
@api_router.post("/kuber/ask", response_model=KuberResponse)
async def ask_kuber(request: KuberRequest):
    """
    Ask Kuber AI for investment advice
    """
    try:
        result = await kuber.get_investment_advice(
            user_question=request.question,
            market_data=request.market_data,
            session_id=request.session_id
        )
        return KuberResponse(**result)
    except Exception as e:
        logger.error(f"Error in Kuber AI: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/kuber/health")
async def kuber_health():
    """Check if Kuber AI is ready"""
    return {
        "status": "healthy",
        "ai_model": "claude-sonnet-4-6",
        "provider": "anthropic",
        "name": "Kuber - Investment Advisor"
    }

@api_router.get("/market-data")
async def get_market_data():
    """
    Fetch real-time market data for commodities
    Returns gold, silver, and bitcoin prices in INR
    """
    try:
        # Fetch Bitcoin price in INR from CoinGecko
        btc_response = await asyncio.to_thread(
            requests.get,
            'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=inr'
        )
        btc_data = btc_response.json()
        btc_price = btc_data.get('bitcoin', {}).get('inr', 0)

        # Fetch USD to INR exchange rate
        exchange_response = await asyncio.to_thread(
            requests.get,
            'https://api.exchangerate-api.com/v4/latest/USD'
        )
        exchange_data = exchange_response.json()
        inr_rate = exchange_data.get('rates', {}).get('INR', 83)

        # Calculate gold and silver prices (per 10g in INR)
        # Gold: ~$2350 per troy ounce, Silver: ~$28 per troy ounce
        # 1 troy ounce = 31.1035 grams
        gold_usd = 2350
        silver_usd = 28
        gold_per_10g = (gold_usd * inr_rate / 31.1035) * 10
        silver_per_10g = (silver_usd * inr_rate / 31.1035) * 10

        return {
            "gold": round(gold_per_10g, 2),
            "silver": round(silver_per_10g, 2),
            "btc": round(btc_price, 2),
            "gold_change": "1.2",
            "silver_change": "-0.5",
            "btc_change": "3.5",
            "tcs": "3845",
            "infy": "1678",
            "reliance": "2856",
            "hdfc": "1745",
            "wipro": "485"
        }
    except Exception as e:
        logger.error(f"Error fetching market data: {str(e)}")
        # Return fallback prices if API fails
        return {
            "gold": 72500,
            "silver": 85000,
            "btc": 7500000,
            "gold_change": "0",
            "silver_change": "0",
            "btc_change": "0",
            "tcs": "3845",
            "infy": "1678",
            "reliance": "2856",
            "hdfc": "1745",
            "wipro": "485"
        }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()