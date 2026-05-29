# SentinelAI — Backend

LangGraph fraud detection system. Spring Boot handles auth, Kafka, Redis, WebSocket, REST API. FastAPI runs the LangGraph agent with pgvector pattern matching.

---

## Stack

| Service     | Tech                                      | Port |
|-------------|-------------------------------------------|------|
| spring-boot | Java 17, Spring Boot 3.2, JWT, Kafka, Redis, WebSocket | 8080 |
| fastapi     | Python 3.11, LangGraph, pgvector, Kafka   | 8000 |
| postgres    | PostgreSQL 16 + pgvector extension        | 5432 |
| redis       | Redis 7                                   | 6379 |
| kafka       | Confluent Kafka 7.6                       | 9092 |
| zookeeper   | Confluent Zookeeper 7.6                   | 2181 |

---

## Run everything

```bash
# from sentinel-ai-backend/
docker-compose up --build
```

First run takes ~3-4 minutes (Maven downloads dependencies, Python installs packages).

**Services are ready when you see:**
- `sentinel-spring  | Started SentinelApplication`
- `sentinel-fastapi | Application startup complete`

---

## Default login credentials

After Spring Boot starts, a default user is seeded automatically:

| Field    | Value                   |
|----------|-------------------------|
| Email    | admin@sentinelai.com    |
| Password | admin123                |

---

## API endpoints (Spring Boot — port 8080)

### Auth
```
POST /auth/login         — { email, password } → { accessToken, refreshToken, user }
POST /auth/refresh       — { refreshToken } → { accessToken, refreshToken, user }
POST /auth/logout        — (authenticated)
GET  /auth/me            — (authenticated) → user info
```

### Transactions
```
GET  /api/transactions            — list all (paginated)
GET  /api/transactions?status=BLOCKED
POST /api/transactions            — submit new transaction
```

### Alerts
```
GET  /api/alerts                  — list all alerts
GET  /api/alerts?unresolvedOnly=true
PUT  /api/alerts/{alertId}/resolve
```

### Dashboard
```
GET  /api/dashboard/stats         — total txns, blocked today, fraud rate
GET  /api/dashboard/trend?days=7  — daily allowed/blocked counts
```

### WebSocket (STOMP)
```
Connect:   ws://localhost:8080/ws  (via SockJS)
Subscribe: /topic/fraud-alerts     — receives FRAUD_ALERT events in real time
```

---

## FastAPI endpoints (port 8000)

```
GET  /health              — { status: ok }
GET  /agent/status        — agent node info
POST /agent/analyze       — run agent directly (bypasses Kafka)
```

### Test the agent directly:
```bash
curl -X POST http://localhost:8000/agent/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "TXN-TEST001",
    "userId": "user_999",
    "amount": 85000,
    "merchant": "Unknown",
    "ipAddress": "1.2.3.4",
    "deviceId": "unknown"
  }'
```

Expected response: `BLOCKED`, severity `CRITICAL`

---

## How a transaction flows

```
React frontend
  → POST /api/transactions (Spring Boot)
     → saved to PostgreSQL with status PENDING
     → published to Kafka topic: transaction-events
        → FastAPI Kafka consumer picks it up
           → LangGraph agent runs 3 nodes:
              Node 1: Redis cache check
              Node 2: Transaction history check (velocity + amount)
              Node 3: pgvector fraud pattern matching
           → decision: ALLOWED or BLOCKED
           → result published to Kafka topic: fraud-results
        → Spring Boot Kafka consumer picks it up
           → Transaction status updated in PostgreSQL
           → If BLOCKED/HIGH: FraudAlert created
           → Alert pushed to React via WebSocket (/topic/fraud-alerts)
React Dashboard live alerts panel updates in real time
```

---

## Useful commands

```bash
# view all running containers
docker-compose ps

# view Spring Boot logs
docker-compose logs -f spring-boot

# view FastAPI / LangGraph agent logs
docker-compose logs -f fastapi

# view Kafka messages on transaction-events topic
docker exec sentinel-kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic transaction-events --from-beginning

# connect to PostgreSQL
docker exec -it sentinel-postgres psql -U sentinel -d sentinelai

# check fraud_patterns table (pgvector)
# inside psql:
SELECT pattern_name, severity FROM fraud_patterns;

# flush Redis
docker exec sentinel-redis redis-cli FLUSHALL

# stop everything
docker-compose down

# stop and wipe all data (fresh start)
docker-compose down -v
```

---

## Frontend connection

In `sentinel-ai-frontend/`:
```bash
npm install
npm run dev
```

Frontend runs on `http://localhost:3000` and connects to Spring Boot on `http://localhost:8080`.
