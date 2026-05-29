import os
import threading
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from db.database import init_db
from api.kafka_consumer import start_kafka_consumer
from agent.fraud_agent import run_fraud_agent
from models.schemas import TransactionEvent, FraudResult
from agent.sql_agent import run_sql_query
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # startup
    logger.info("Initializing database...")
    init_db()

    # start Kafka consumer in background thread
    logger.info("Starting Kafka consumer thread...")
    consumer_thread = threading.Thread(target=start_kafka_consumer, daemon=True)
    consumer_thread.start()

    logger.info("FastAPI agent ready.")
    yield
    # shutdown — nothing special needed (daemon thread dies with process)

app = FastAPI(
    title="SentinelAI — Fraud Agent",
    description="LangGraph-powered fraud detection agent",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://spring-boot:8080","http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/health")
def health():
    return {"status": "ok", "service": "fastapi-fraud-agent"}

@app.post("/agent/analyze", response_model=FraudResult)
def analyze_transaction(txn: TransactionEvent):
    """
    Direct HTTP endpoint — Spring Boot can call this synchronously
    instead of going through Kafka for real-time use cases.
    """
    try:
        result = run_fraud_agent(txn)
        return FraudResult(
            transactionId=txn.transactionId,
            userId=txn.userId,
            decision=result["decision"],
            severity=result["severity"],
            reason=result["reason"],
            fraudScore=result["fraud_score"],
            agentTrace=result["agent_trace"]
        )
    except Exception as e:
        logger.error(f"Agent error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/agent/status")
def agent_status():
    return {
        "agent": "LangGraph fraud detection",
        "nodes": ["node_cache_check", "node_history_check", "node_pattern_check"],
        "kafka_topic_in": "transaction-events",
        "kafka_topic_out": "fraud-results"
    }

class QueryRequest(BaseModel):
    question: str
    userId: str

@app.post("/agent/query")
def query(request: QueryRequest):
    result = run_sql_query(request.question, request.userId)
    return result
