from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime
from decimal import Decimal

class TransactionEvent(BaseModel):
    transactionId: str
    userId: str
    amount: Decimal
    merchant: str
    ipAddress: Optional[str] = None
    deviceId: Optional[str] = None
    timestamp: Optional[Any] = None

class FraudResult(BaseModel):
    transactionId: str
    userId: str
    decision: str          # ALLOWED / BLOCKED
    severity: str          # LOW / MEDIUM / HIGH / CRITICAL
    reason: str
    fraudScore: float
    agentTrace: str        # which node made the final call

class AgentState(BaseModel):
    """State passed between LangGraph nodes."""
    transaction: TransactionEvent
    fraud_score: float = 0.0
    severity: str = "LOW"
    decision: str = "ALLOWED"
    reason: str = ""
    agent_trace: str = ""
    retry_count: int = 0
    cache_hit: bool = False
    history_checked: bool = False
    pattern_checked: bool = False
