import os
import re
from sqlalchemy import text
from db.database import SessionLocal
from groq import Groq

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SCHEMA_CONTEXT = """
You are a PostgreSQL expert. Generate SQL queries for a fraud detection system.

Tables:
1. transactions (id VARCHAR, user_id VARCHAR, amount DECIMAL, merchant VARCHAR, status VARCHAR -- 'PENDING'/'ALLOWED'/'BLOCKED', fraud_score FLOAT, agent_reason TEXT, ip_address VARCHAR, device_id VARCHAR, created_at TIMESTAMP)
2. fraud_alerts (alert_id VARCHAR, transaction_id VARCHAR, user_id VARCHAR, amount DECIMAL, merchant VARCHAR, severity VARCHAR -- 'LOW'/'MEDIUM'/'HIGH'/'CRITICAL', reason TEXT, resolved BOOLEAN, created_at TIMESTAMP, resolved_at TIMESTAMP)
3. users (id BIGINT, name VARCHAR, email VARCHAR, role VARCHAR, created_at TIMESTAMP)

Rules:
- Return ONLY the SQL query, no explanation, no markdown, no backticks
- Always use lowercase table and column names
- For current user filter use WHERE user_id = '{user_id}'
- Limit results to 50 rows max unless asked for counts/aggregates
- Only SELECT queries allowed, never INSERT/UPDATE/DELETE
"""

def run_sql_query(question: str, user_id: str) -> dict:
    prompt = SCHEMA_CONTEXT.replace("{user_id}", user_id) + f"\n\nQuestion: {question}\nSQL:"

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
        max_tokens=500
    )

    sql = response.choices[0].message.content.strip()

    # strip any accidental markdown
    sql = re.sub(r"```sql|```", "", sql).strip()

    # safety check — only allow SELECT
    if not sql.upper().startswith("SELECT"):
        return {"error": "Only SELECT queries are allowed.", "sql": sql, "rows": []}

    db = SessionLocal()
    try:
        result = db.execute(text(sql))
        columns = list(result.keys())
        rows = [dict(zip(columns, row)) for row in result.fetchall()]
        return {"sql": sql, "columns": columns, "rows": rows, "error": None}
    except Exception as e:
        return {"error": str(e), "sql": sql, "rows": []}
    finally:
        db.close()