-- Seed mock transactions so the dashboard has data on first run
-- Spring Boot runs this via data.sql on startup (spring.sql.init.mode=always)

INSERT INTO transactions (id, user_id, amount, merchant, status, fraud_score, agent_reason, ip_address, device_id, created_at)
VALUES
  ('TXN-A1B2C3D4', 'user_101', 2500.00,  'Amazon',   'ALLOWED',  0.05, 'No fraud signals detected',                         '103.21.0.1',  'dev_x1', NOW() - INTERVAL '6 days'),
  ('TXN-B2C3D4E5', 'user_202', 75000.00, 'IRCTC',    'BLOCKED',  0.88, 'Amount 75000 is 6.2x user average; velocity: 4 txns in 5 min', '45.67.8.9',   'unknown', NOW() - INTERVAL '5 days'),
  ('TXN-C3D4E5F6', 'user_303', 1200.00,  'Swiggy',   'ALLOWED',  0.10, 'No fraud signals detected',                         '202.54.1.10', 'dev_x3', NOW() - INTERVAL '5 days'),
  ('TXN-D4E5F6G7', 'user_101', 48000.00, 'Flipkart', 'BLOCKED',  0.79, 'High absolute amount; pattern match: card_not_present_new_ip', '182.0.0.1',   'unknown', NOW() - INTERVAL '4 days'),
  ('TXN-E5F6G7H8', 'user_404', 600.00,   'Zomato',   'ALLOWED',  0.08, 'No fraud signals detected',                         '103.21.0.5',  'dev_x4', NOW() - INTERVAL '4 days'),
  ('TXN-F6G7H8I9', 'user_505', 3200.00,  'Myntra',   'ALLOWED',  0.15, 'No fraud signals detected',                         '59.90.0.12',  'dev_x5', NOW() - INTERVAL '3 days'),
  ('TXN-G7H8I9J0', 'user_202', 92000.00, 'Unknown',  'BLOCKED',  0.95, 'Velocity burst; pattern match: known_fraud_merchant', '1.2.3.4',     'unknown', NOW() - INTERVAL '3 days'),
  ('TXN-H8I9J0K1', 'user_606', 500.00,   'BigBasket','ALLOWED',  0.06, 'No fraud signals detected',                         '49.36.0.8',   'dev_x6', NOW() - INTERVAL '2 days'),
  ('TXN-I9J0K1L2', 'user_707', 15000.00, 'PhonePe',  'ALLOWED',  0.32, 'Amount slightly above average but within range',   '103.21.0.9',  'dev_x7', NOW() - INTERVAL '2 days'),
  ('TXN-J0K1L2M3', 'user_101', 250.00,   'Nykaa',    'ALLOWED',  0.04, 'No fraud signals detected',                         '202.54.1.20', 'dev_x1', NOW() - INTERVAL '1 day'),
  ('TXN-K1L2M3N4', 'user_808', 68000.00, 'IRCTC',    'BLOCKED',  0.82, 'High amount; geographic anomaly detected',          '78.45.0.3',   'unknown', NOW() - INTERVAL '1 day'),
  ('TXN-L2M3N4O5', 'user_303', 900.00,   'Swiggy',   'ALLOWED',  0.07, 'No fraud signals detected',                         '202.54.1.10', 'dev_x3', NOW() - INTERVAL '12 hours'),
  ('TXN-M3N4O5P6', 'user_909', 5500.00,  'Amazon',   'PENDING',  0.00, NULL,                                                '103.21.0.11', 'dev_x9', NOW() - INTERVAL '2 hours'),
  ('TXN-N4O5P6Q7', 'user_404', 1800.00,  'Flipkart', 'ALLOWED',  0.11, 'No fraud signals detected',                         '182.0.0.5',   'dev_x4', NOW() - INTERVAL '1 hour'),
  ('TXN-O5P6Q7R8', 'user_505', 43000.00, 'Unknown',  'BLOCKED',  0.77, 'Amount anomaly; pattern match: high_amount_new_device', '5.6.7.8',  'unknown', NOW() - INTERVAL '30 minutes')
ON CONFLICT (id) DO NOTHING;

-- Seed fraud alerts for the blocked transactions
INSERT INTO fraud_alerts (alert_id, transaction_id, user_id, amount, merchant, severity, reason, resolved, created_at)
VALUES
  ('ALT-AA001122', 'TXN-B2C3D4E5', 'user_202', 75000.00, 'IRCTC',    'CRITICAL', 'Amount 75000 is 6.2x user average; velocity: 4 txns in 5 min',      false, NOW() - INTERVAL '5 days'),
  ('ALT-BB002233', 'TXN-D4E5F6G7', 'user_101', 48000.00, 'Flipkart', 'HIGH',     'High absolute amount; pattern match: card_not_present_new_ip',       true,  NOW() - INTERVAL '4 days'),
  ('ALT-CC003344', 'TXN-G7H8I9J0', 'user_202', 92000.00, 'Unknown',  'CRITICAL', 'Velocity burst; pattern match: known_fraud_merchant',                false, NOW() - INTERVAL '3 days'),
  ('ALT-DD004455', 'TXN-K1L2M3N4', 'user_808', 68000.00, 'IRCTC',    'HIGH',     'High amount; geographic anomaly detected',                           false, NOW() - INTERVAL '1 day'),
  ('ALT-EE005566', 'TXN-O5P6Q7R8', 'user_505', 43000.00, 'Unknown',  'HIGH',     'Amount anomaly; pattern match: high_amount_new_device',              false, NOW() - INTERVAL '30 minutes')
ON CONFLICT (alert_id) DO NOTHING;
