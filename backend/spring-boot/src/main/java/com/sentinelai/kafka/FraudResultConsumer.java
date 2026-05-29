package com.sentinelai.kafka;

import com.sentinelai.dto.FraudResult;
import com.sentinelai.service.TransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class FraudResultConsumer {

    private final TransactionService transactionService;

    @KafkaListener(
        topics = "${kafka.topics.fraud-results}",
        groupId = "${spring.kafka.consumer.group-id}"
    )
    public void consume(FraudResult result) {
        log.info("Fraud result received for txn {}: {} (score: {})",
                result.getTransactionId(), result.getDecision(), result.getFraudScore());
        transactionService.processFraudResult(result);
    }
}
