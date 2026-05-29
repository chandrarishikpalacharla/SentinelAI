package com.sentinelai.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionEvent {
    private String transactionId;
    private String userId;
    private BigDecimal amount;
    private String merchant;
    private String ipAddress;
    private String deviceId;
    private LocalDateTime timestamp;
}
