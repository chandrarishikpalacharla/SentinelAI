from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://sentinel:sentinel123@postgres:5432/sentinelai")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Enable pgvector extension and create fraud pattern table."""
    with engine.connect() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))

        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS fraud_patterns (
                id SERIAL PRIMARY KEY,
                pattern_name VARCHAR(100) NOT NULL,
                description TEXT,
                embedding vector(8),
                severity VARCHAR(20) DEFAULT 'MEDIUM',
                created_at TIMESTAMP DEFAULT NOW()
            )
        """))

        # seed some known fraud patterns if table is empty
        count = conn.execute(text("SELECT COUNT(*) FROM fraud_patterns")).scalar()
        if count == 0:
            patterns = [
                ("high_amount_new_device",   "Large amount on new device fingerprint",          "[0.9,0.1,0.8,0.2,0.7,0.1,0.9,0.3]", "HIGH"),
                ("velocity_burst",           "Multiple transactions in short time window",       "[0.8,0.9,0.1,0.2,0.3,0.8,0.7,0.6]", "HIGH"),
                ("geographic_anomaly",       "Transaction from unusual location for user",       "[0.2,0.3,0.9,0.8,0.1,0.2,0.4,0.7]", "MEDIUM"),
                ("known_fraud_merchant",     "Merchant matches known fraud cluster",             "[0.7,0.6,0.5,0.9,0.8,0.3,0.2,0.1]", "CRITICAL"),
                ("card_not_present_new_ip",  "CNP transaction from previously unseen IP",        "[0.5,0.4,0.6,0.3,0.9,0.8,0.1,0.2]", "HIGH"),
                ("low_amount_probe",         "Small amount likely probing card validity",        "[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8]", "LOW"),
            ]
            for name, desc, emb, sev in patterns:
                conn.execute(text(
                    "INSERT INTO fraud_patterns (pattern_name, description, embedding, severity) VALUES (:n,:d,CAST(:e AS vector),:s)"
                ), {"n": name, "d": desc, "e": emb, "s": sev})

        conn.commit()
    print("DB initialized with pgvector and fraud patterns seeded.")
