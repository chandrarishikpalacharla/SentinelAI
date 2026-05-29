import redis
import json
import os
from decimal import Decimal
from typing import TypedDict, Optional
from langgraph.graph import StateGraph, END
from sqlalchemy import text
from db.database import SessionLocal
from models.schemas import TransactionEvent

# Redis client for node 1 cache check
redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "redis"),
    port=int(os.getenv("REDIS_PORT", 6379)),
    decode_responses=True
)

# ── State definition ────────────────────────────────────────────────────────

class AgentState(TypedDict):
    transaction: dict
    fraud_score: float
    severity: str
    decision: str
    reason: str
    agent_trace: str
    retry_count: int
    cache_hit: bool
    history_checked: bool
    pattern_checked: bool

# ── Node 1: Redis cache check ────────────────────────────────────────────────

def node_cache_check(state: AgentState) -> AgentState:
    """Check if we have seen this user/merchant/amount pattern recently."""
    txn = state["transaction"]
    amount_bucket = "high" if float(txn["amount"]) > 10000 else "low"
    cache_key = f"fraud_pattern:{txn['userId']}:{txn['merchant']}:{amount_bucket}"

    cached = redis_client.get(cache_key)
    if cached:
        data = json.loads(cached)
        return {
            **state,
            "fraud_score": data["fraud_score"],
            "severity": data["severity"],
            "decision": data["decision"],
            "reason": f"[Cache hit] {data['reason']}",
            "agent_trace": "node_cache_check",
            "cache_hit": True
        }

    return {**state, "cache_hit": False, "agent_trace": "node_cache_check"}

# ── Node 2: Transaction history check ────────────────────────────────────────

def node_history_check(state: AgentState) -> AgentState:
    """Check transaction history for velocity and amount anomalies."""
    txn = state["transaction"]
    amount = float(txn["amount"])

    db = SessionLocal()
    try:
        # count transactions in last 5 minutes for this user
        recent_count = db.execute(text("""
            SELECT COUNT(*) FROM transactions
            WHERE user_id = :uid
            AND created_at >= NOW() - INTERVAL '5 minutes'
        """), {"uid": txn["userId"]}).scalar() or 0

        # get average transaction amount for this user
        avg_result = db.execute(text("""
                                     SELECT AVG(amount), COUNT(*)
                                     FROM (SELECT amount
                                           FROM transactions
                                           WHERE user_id = :uid
                                             AND status = 'ALLOWED'
                                           ORDER BY created_at DESC LIMIT 100) sub
                                     """), {"uid": txn["userId"]}).fetchone()

        avg_amount = float(avg_result[0]) if avg_result[0] else 1000.0
        txn_count = avg_result[1] or 0

        fraud_score = state["fraud_score"]
        reason_parts = []

        # velocity check: more than 3 transactions in 5 minutes is suspicious
        if recent_count > 2:
            fraud_score += 0.4
            reason_parts.append(f"Velocity: {recent_count} transactions in last 5 min")

        # amount anomaly: current amount > 4x user average
        if txn_count >= 5 and avg_amount and amount > float(avg_amount) * 4:
            fraud_score += 0.35
            reason_parts.append(f"Amount {amount:.0f} is {amount / float(avg_amount):.1f}x user average")

        # large raw amount check
        if amount > 50000:
            fraud_score += 0.15
            reason_parts.append("High absolute amount (>50,000)")

        fraud_score = min(fraud_score, 1.0)
        reason = "; ".join(reason_parts) if reason_parts else "Transaction history looks normal"

        return {
            **state,
            "fraud_score": fraud_score,
            "reason": reason,
            "agent_trace": state["agent_trace"] + " -> node_history_check",
            "history_checked": True
        }
    finally:
        db.close()

# ── Node 3: pgvector fraud pattern matching ───────────────────────────────────

def node_pattern_check(state: AgentState) -> AgentState:
    """Run pgvector similarity search against known fraud patterns."""
    txn = state["transaction"]
    amount = float(txn["amount"])
    fraud_score = state["fraud_score"]

    # build a simple feature vector from transaction properties
    # [amount_norm, is_new_device, amount_over_10k, amount_over_50k,
    #  velocity_suspicious, score_so_far, has_ip, merchant_len_norm]
    is_new_device = 1.0 if txn.get("deviceId") == "unknown" else 0.0
    feature_vector = [
        min(amount / 100000.0, 1.0),           # normalized amount
        is_new_device,                          # new device flag
        1.0 if amount > 10000 else 0.0,        # over 10k
        1.0 if amount > 50000 else 0.0,        # over 50k
        1.0 if fraud_score > 0.3 else 0.0,    # already suspicious
        fraud_score,                            # current score
        1.0 if txn.get("ipAddress") else 0.0, # has ip
        min(len(txn.get("merchant", "")) / 20.0, 1.0)  # merchant name length
    ]

    vector_str = "[" + ",".join(f"{v:.4f}" for v in feature_vector) + "]"

    db = SessionLocal()
    try:
        # cosine similarity search — find closest fraud pattern
        result = db.execute(text("""
         SELECT pattern_name,
                description,
                severity,
                1 - (embedding <=> CAST(:vec AS vector)) AS similarity
         FROM fraud_patterns
         ORDER BY embedding <=> CAST(:vec AS vector)
         LIMIT 1
         """), {"vec": vector_str}).fetchone()

        reason = state["reason"]
        severity = state["severity"]

        if result and result.similarity > 0.75:
            # high similarity to a known fraud pattern
            fraud_score = min(fraud_score + 0.3, 1.0)
            reason += f"; Pattern match: '{result.pattern_name}' (similarity {result.similarity:.2f})"
            severity = result.severity

        # determine final decision and severity from fraud score
        if fraud_score >= 0.8:
            decision = "BLOCKED"
            severity = "CRITICAL"
        elif fraud_score >= 0.6:
            decision = "BLOCKED"
            severity = severity if severity in ["HIGH", "CRITICAL"] else "HIGH"
        elif fraud_score >= 0.35:
            decision = "ALLOWED"
            severity = "MEDIUM"
        else:
            decision = "ALLOWED"
            severity = "LOW"
            reason = reason or "No fraud signals detected"

        # cache the result in Redis for 10 minutes
        # only cache BLOCKED results — allowed results re-evaluated fresh each time
        if decision == "BLOCKED":
            amount_bucket = "high" if amount > 10000 else "low"
            cache_key = f"fraud_pattern:{txn['userId']}:{txn['merchant']}:{amount_bucket}"
            redis_client.setex(cache_key, 600, json.dumps({
                "fraud_score": fraud_score,
                "severity": severity,
                "decision": decision,
                "reason": reason
            }))

        return {
            **state,
            "fraud_score": round(fraud_score, 3),
            "severity": severity,
            "decision": decision,
            "reason": reason or "No fraud signals detected",
            "agent_trace": state["agent_trace"] + " -> node_pattern_check",
            "pattern_checked": True
        }
    finally:
        db.close()

# ── Routing logic ─────────────────────────────────────────────────────────────

def route_after_cache(state: AgentState) -> str:
    """If cache hit, skip to end. Otherwise check history."""
    if state["cache_hit"]:
        return END
    return "node_history_check"

MAX_RETRIES = 2

def route_after_history(state: AgentState) -> str:
    """Retry loop: if score is inconclusive and retries remain, loop back to node_history_check."""
    score = state["fraud_score"]
    retries = state["retry_count"]

    if score >= 0.9:
        return "finalize"

    # inconclusive range — retry with broader context
    if 0.3 <= score < 0.6 and retries < MAX_RETRIES:
        return "retry"

    return "node_pattern_check"

def node_retry(state: AgentState) -> AgentState:
    """Increment retry counter and reset history_checked so node_history_check runs again."""
    return {
        **state,
        "retry_count": state["retry_count"] + 1,
        "history_checked": False,
        "agent_trace": state["agent_trace"] + f" -> retry({state['retry_count'] + 1})"
    }

def finalize(state: AgentState) -> AgentState:
    """Finalize decision when we short-circuit after history check."""
    return {
        **state,
        "decision": "BLOCKED",
        "severity": "CRITICAL",
        "agent_trace": state["agent_trace"] + " -> finalize (short-circuit)"
    }

# ── Build the graph ───────────────────────────────────────────────────────────

def build_fraud_agent():
    graph = StateGraph(AgentState)

    graph.add_node("node_cache_check", node_cache_check)
    graph.add_node("node_history_check", node_history_check)
    graph.add_node("node_pattern_check", node_pattern_check)
    graph.add_node("finalize", finalize)
    graph.add_node("retry", node_retry)          # ← new retry node

    graph.set_entry_point("node_cache_check")

    graph.add_conditional_edges("node_cache_check", route_after_cache, {
        END: END,
        "node_history_check": "node_history_check"
    })

    graph.add_conditional_edges("node_history_check", route_after_history, {
        "node_pattern_check": "node_pattern_check",
        "finalize": "finalize",
        "retry": "retry"                         # ← new retry edge
    })

    graph.add_edge("retry", "node_history_check")  # ← loop back
    graph.add_edge("node_pattern_check", END)
    graph.add_edge("finalize", END)

    return graph.compile()

fraud_agent = build_fraud_agent()

def run_fraud_agent(transaction: TransactionEvent) -> dict:
    initial_state: AgentState = {
        "transaction": transaction.model_dump(mode="json"),
        "fraud_score": 0.0,
        "severity": "LOW",
        "decision": "ALLOWED",
        "reason": "",
        "agent_trace": "",
        "retry_count": 0,
        "cache_hit": False,
        "history_checked": False,
        "pattern_checked": False
    }

    result = fraud_agent.invoke(initial_state)
    return result
