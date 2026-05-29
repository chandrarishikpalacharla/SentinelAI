package com.sentinelai.websocket;

import com.sentinelai.model.FraudAlert;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class FraudAlertPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    // pushes to /topic/fraud-alerts — React subscribes to this
    public void publishAlert(FraudAlert alert) {
        Map<String, Object> payload = Map.of(
                "type", "FRAUD_ALERT",
                "payload", Map.of(
                        "id", alert.getAlertId(),
                        "transactionId", alert.getTransactionId(),
                        "userId", alert.getUserId(),
                        "amount", alert.getAmount(),
                        "merchant", alert.getMerchant(),
                        "severity", alert.getSeverity().name(),
                        "reason", alert.getReason(),
                        "timestamp", alert.getCreatedAt().toString()
                )
        );

        messagingTemplate.convertAndSend("/topic/fraud-alerts", payload);
        log.debug("Pushed alert {} to WebSocket topic", alert.getAlertId());
    }
}
