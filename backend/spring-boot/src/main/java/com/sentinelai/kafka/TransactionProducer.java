package com.sentinelai.kafka;

import com.sentinelai.dto.TransactionEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class TransactionProducer {

    private final KafkaTemplate<String, TransactionEvent> kafkaTemplate;

    @Value("${kafka.topics.transaction-events}")
    private String topic;

    public void sendTransactionEvent(TransactionEvent event) {
        kafkaTemplate.send(topic, event.getTransactionId(), event)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        log.error("Failed to send transaction event {}: {}", event.getTransactionId(), ex.getMessage());
                    } else {
                        log.debug("Transaction event sent: {} to partition {}",
                                event.getTransactionId(),
                                result.getRecordMetadata().partition());
                    }
                });
    }
}
