import json
import os
import asyncio
from kafka import KafkaConsumer, KafkaProducer
from models.schemas import TransactionEvent, FraudResult
from agent.fraud_agent import run_fraud_agent
import logging

logger = logging.getLogger(__name__)

KAFKA_BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
TRANSACTION_TOPIC = "transaction-events"
RESULT_TOPIC = "fraud-results"

def publish_fraud_result(result: FraudResult):
    producer = KafkaProducer(
        bootstrap_servers=KAFKA_BOOTSTRAP,
        value_serializer=lambda v: json.dumps(v).encode("utf-8"),
        key_serializer=lambda k: k.encode("utf-8") if k else None
    )
    producer.send(
        RESULT_TOPIC,
        key=result.transactionId,
        value=result.model_dump(mode="json")
    )
    producer.flush()
    producer.close()
    logger.info(f"Published fraud result for {result.transactionId}: {result.decision}")

def start_kafka_consumer():
    """Runs in a background thread — consumes transaction events and runs the agent."""
    consumer = KafkaConsumer(
        TRANSACTION_TOPIC,
        bootstrap_servers=KAFKA_BOOTSTRAP,
        group_id="fastapi-fraud-agent",
        auto_offset_reset="earliest",
        value_deserializer=lambda m: json.loads(m.decode("utf-8")),
        enable_auto_commit=True
    )

    logger.info(f"Kafka consumer started on topic: {TRANSACTION_TOPIC}")

    for message in consumer:
        try:
            data = message.value
            txn = TransactionEvent(**data)
            logger.info(f"Processing transaction: {txn.transactionId}")

            # run LangGraph agent
            agent_result = run_fraud_agent(txn)

            result = FraudResult(
                transactionId=txn.transactionId,
                userId=txn.userId,
                decision=agent_result["decision"],
                severity=agent_result["severity"],
                reason=agent_result["reason"],
                fraudScore=agent_result["fraud_score"],
                agentTrace=agent_result["agent_trace"]
            )

            publish_fraud_result(result)

        except Exception as e:
            logger.error(f"Error processing message: {e}", exc_info=True)
