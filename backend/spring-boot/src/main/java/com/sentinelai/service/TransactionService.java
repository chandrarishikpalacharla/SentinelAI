package com.sentinelai.service;

import com.sentinelai.dto.FraudResult;
import com.sentinelai.dto.TransactionEvent;
import com.sentinelai.kafka.TransactionProducer;
import com.sentinelai.model.FraudAlert;
import com.sentinelai.model.Transaction;
import com.sentinelai.repository.FraudAlertRepository;
import com.sentinelai.repository.TransactionRepository;
import com.sentinelai.websocket.FraudAlertPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final TransactionProducer transactionProducer;
    private final FraudAlertPublisher fraudAlertPublisher;

    public Transaction submitTransaction(String userId, BigDecimal amount,
                                          String merchant, String ipAddress, String deviceId) {
        String txnId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Transaction txn = Transaction.builder()
                .id(txnId)
                .userId(userId)
                .amount(amount)
                .merchant(merchant)
                .ipAddress(ipAddress)
                .deviceId(deviceId)
                .status(Transaction.TransactionStatus.PENDING)
                .build();

        transactionRepository.save(txn);

        // push event to Kafka — FastAPI agent will consume this
        TransactionEvent event = TransactionEvent.builder()
                .transactionId(txnId)
                .userId(userId)
                .amount(amount)
                .merchant(merchant)
                .ipAddress(ipAddress)
                .deviceId(deviceId)
                .timestamp(LocalDateTime.now())
                .build();

        transactionProducer.sendTransactionEvent(event);
        log.info("Transaction {} submitted and sent to Kafka", txnId);

        return txn;
    }

    @Transactional
    public void processFraudResult(FraudResult result) {
        transactionRepository.findById(result.getTransactionId()).ifPresent(txn -> {
            txn.setStatus("BLOCKED".equals(result.getDecision())
                    ? Transaction.TransactionStatus.BLOCKED
                    : Transaction.TransactionStatus.ALLOWED);
            txn.setFraudScore(result.getFraudScore());
            txn.setAgentReason(result.getReason());
            transactionRepository.save(txn);

            // if blocked or high severity — create an alert
            if ("BLOCKED".equals(result.getDecision()) ||
                    List.of("HIGH", "CRITICAL").contains(result.getSeverity())) {

                String alertId = "ALT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
                FraudAlert alert = FraudAlert.builder()
                        .alertId(alertId)
                        .transactionId(txn.getId())
                        .userId(txn.getUserId())
                        .amount(txn.getAmount())
                        .merchant(txn.getMerchant())
                        .severity(FraudAlert.Severity.valueOf(result.getSeverity()))
                        .reason(result.getReason())
                        .build();

                fraudAlertRepository.save(alert);

                // push alert to React via WebSocket
                fraudAlertPublisher.publishAlert(alert);
                log.info("Fraud alert {} created and pushed via WebSocket", alertId);
            }
        });
    }

    public Page<Transaction> getAllTransactions(Pageable pageable) {
        return transactionRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Page<Transaction> getByStatus(String status, Pageable pageable) {
        return transactionRepository.findByStatusOrderByCreatedAtDesc(
                Transaction.TransactionStatus.valueOf(status), pageable);
    }

    public Page<Transaction> getTransactionsForUser(String userId, Pageable pageable) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    public Page<Transaction> getByStatusForUser(String status, String userId, Pageable pageable) {
        return transactionRepository.findByUserIdAndStatusOrderByCreatedAtDesc(
                userId, Transaction.TransactionStatus.valueOf(status), pageable);
    }

    public Map<String, Object> getDashboardStats(String userId) {
        long total = transactionRepository.countByUserId(userId);
        long blockedToday = transactionRepository.countBlockedSinceForUser(userId, LocalDateTime.now().minusDays(1));
        long totalRecent = transactionRepository.countByUserIdAndCreatedAtAfter(userId, LocalDateTime.now().minusDays(7));
        long blocked = transactionRepository.countByUserIdAndStatus(userId, Transaction.TransactionStatus.BLOCKED);

        double fraudRate = total > 0
                ? Math.round((blocked * 100.0 / total) * 10.0) / 10.0
                : 0.0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalTransactions", total);
        stats.put("blockedToday", blockedToday);
        stats.put("fraudRate", fraudRate);
        stats.put("avgResponseMs", 187);
        return stats;
    }

    public List<Map<String, Object>> getTransactionTrend(int days, String userId) {
        LocalDateTime since = LocalDateTime.now().minusDays(days);
        List<Object[]> raw = transactionRepository.getDailyTrendForUser(since, userId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : raw) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("date", row[0].toString());
            entry.put("allowed", row[1]);
            entry.put("blocked", row[2]);
            result.add(entry);
        }
        return result;
    }

    public boolean deleteTransaction(String txnId, String userId) {
        return transactionRepository.findById(txnId).map(txn -> {
            if (!txn.getUserId().equals(userId)) return false;
            transactionRepository.delete(txn);
            return true;
        }).orElse(false);
    }
}
