package com.sentinelai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FraudResult {
    private String transactionId;
    private String userId;
    private String decision;
    private String severity;
    private String reason;

    @JsonProperty("fraudScore")
    private Double fraudScore;

    @JsonProperty("agentTrace")
    private String agentTrace;
}